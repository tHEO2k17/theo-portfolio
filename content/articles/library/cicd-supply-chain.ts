import {
  AUTHOR,
  type ArticleSource,
  code,
  diagram,
  note,
  p,
  ref,
  section,
  ul,
} from "../authoring";

export const cicdSupplyChain: ArticleSource = {
  slug: "securing-ci-cd-pipelines-and-the-software-supply-chain",
  title: "Securing CI/CD Pipelines and the Software Supply Chain",
  subtitle:
    "A pipeline that can deploy to production is production. Least-privilege tokens, pinned actions, short-lived cloud credentials and verified dependencies shrink what an attacker can reach through it.",
  excerpt:
    "A practical guide to CI/CD security: least-privilege tokens, pinned actions, safe pull request triggers, OIDC instead of stored keys, dependency checks, SBOMs.",
  publishedAt: "2026-12-04",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Security Notes",
  noteType: "Security Notes",
  tags: ["DevSecOps", "CI/CD", "Supply Chain", "GitHub Actions", "OIDC"],
  related: [
    "how-to-set-up-a-practical-ci-pipeline-that-catches-regressions-early",
    "kubernetes-deployments-with-helm-and-argo-cd",
    "threat-modelling-a-web-application-before-it-ships",
  ],
  readMore: [
    ref("OWASP Top 10 CI/CD Security Risks", "https://owasp.org/projects/top-10-cicd-security-risks"),
    ref("GitHub Docs: Secure use reference", "https://docs.github.com/en/actions/reference/security/secure-use"),
    ref("GitHub Docs: OpenID Connect", "https://docs.github.com/en/actions/concepts/security/openid-connect"),
    ref("GitHub Docs: Using secrets in GitHub Actions", "https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets"),
    ref("GitHub Docs: Secure your supply chain", "https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain"),
    ref("NIST SP 800-218: Secure Software Development Framework", "https://csrc.nist.gov/pubs/sp/800/218/final"),
    ref("SLSA: Supply-chain Levels for Software Artifacts", "https://slsa.dev/"),
    ref("OpenSSF Scorecard", "https://github.com/ossf/scorecard"),
    ref("CISA: Software Bill of Materials", "https://www.cisa.gov/topics/information-communications-technology-supply-chain-security/sbom"),
  ],
  sections: [
    section(
      "pipeline-is-production",
      "A pipeline that can deploy is part of production",
      p(
        "Most of my delivery work has involved building CI/CD: GitHub Actions at [Juduh](/work/mirrored-defense) and Code Raccoon, and Azure DevOps with Docker, Kubernetes, Helm and Argo CD at [Grundfos](/work/grundfos-flow). My focus now is application security and DevSecOps, and the shift in perspective is simple to state. A pipeline holds credentials that can change production, runs code from many sources, and is triggered by events that outsiders can sometimes influence. That makes it one of the most valuable targets in a system, and it is often defended less carefully than the application it ships.",
      ),
      p(
        "OWASP's Top 10 CI/CD Security Risks catalogues the ways this goes wrong, including insufficient flow control, inadequate identity and access management, dependency chain abuse, poisoned pipeline execution and insufficient credential hygiene. This article turns those categories into concrete controls for a GitHub Actions pipeline. The principles apply equally to other CI systems. Examples are illustrative, and this is engineering practice rather than a formal audit methodology.",
      ),
    ),
    section(
      "trust-boundaries",
      "Map what can reach what",
      p(
        "Start by drawing the trust boundaries. Who can trigger a workflow? What code does it run? Which secrets and permissions does it hold? Where can its output go? Each arrow that crosses a boundary is somewhere to apply a control.",
      ),
      diagram({
        label: "Trust boundaries in a CI/CD pipeline",
        description:
          "Maintainers, pull requests from forks, and third-party actions and packages all feed a workflow running on a CI runner, which holds a token and secrets. The workflow pushes an artifact to a registry in production, and the cloud deploys it. Fork pull requests and third-party code are untrusted; the token, secrets and artifact are what an attacker wants.",
        mermaid: `
flowchart TB
    subgraph Untrusted["Untrusted"]
        F["Fork PRs"]
        TP["Actions, packages"]
    end
    subgraph CI["CI runner"]
        W["Workflow"] --- TK["Token + secrets"]
    end
    subgraph Prod["Production"]
        REG["Registry"]
        CL["Cloud"]
    end
    DEV["Maintainers"] --> W
    F --> W
    TP --> W
    W --> REG
    REG --> CL`,
        nodes: [
          "Untrusted inputs: pull requests from forks, and third-party actions and packages.",
          "Maintainers and those untrusted inputs all feed the workflow running on a CI runner.",
          "The runner holds the GITHUB_TOKEN and any secrets.",
          "The workflow publishes an artifact to the registry, which is deployed to the cloud environment.",
        ],
      }),
      p(
        "Reading the diagram as an attacker suggests the questions: can a fork's pull request run code with my secrets? Can a compromised third-party action read my token? Can someone push an artifact to the registry without going through the pipeline? The controls below answer each one.",
      ),
    ),
    section(
      "least-privilege-token",
      "Give the workflow token the least privilege it needs",
      p(
        "Every GitHub Actions job receives a `GITHUB_TOKEN`. Depending on repository and organisation settings, its default permissions can be broad. Set the default to read-only at the top of each workflow, and grant write permissions per job only where a job genuinely needs them.",
      ),
      code(
        "yaml",
        "Illustrative example: read-only by default, write only where needed",
        `
permissions:
  contents: read          # default for every job in this workflow

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@08c6903cd8c0fde910a37f88322edcfb5dd907a8 # v5.0.0
      - run: npm ci && npm test

  release-notes:
    needs: test
    if: github.ref == 'refs/heads/main'
    permissions:
      contents: write     # only this job may create a release
    runs-on: ubuntu-latest
    steps:
      - run: gh release create "v\${{ github.run_number }}" --generate-notes
        env:
          GH_TOKEN: \${{ github.token }}
          GH_REPO: \${{ github.repository }}`,
      ),
      p(
        "Set the organisation or repository default to read-only as well, so a new workflow that forgets the `permissions` block does not silently get write access.",
      ),
    ),
    section(
      "pin-actions",
      "Pin third-party actions to a commit SHA",
      p(
        "A line such as `uses: some-org/some-action@v3` runs whatever code the tag `v3` points to at the moment the job starts. Tags can be moved. If the action's repository is compromised, every workflow using that tag runs the attacker's code with that workflow's token and secrets. GitHub's own security guidance recommends pinning to a full-length commit SHA, which is immutable.",
      ),
      ul(
        "Pin every third-party action to a full commit SHA, with the version in a comment for readability.",
        "Let Dependabot or a similar tool propose updates to the pinned SHAs, so pinning does not mean never updating.",
        "Prefer actions from well-maintained sources, and review what an action does before adopting it.",
        "Consider restricting which actions are allowed at the organisation level.",
      ),
      code(
        "yaml",
        "Illustrative example: Dependabot keeps pinned actions current",
        `
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
    open-pull-requests-limit: 10`,
      ),
      note(
        "Note",
        "The SHAs in this article were resolved from the actions' own repositories when it was written, for `actions/checkout` v5.0.0 and `azure/login` v3.1.0. Do not copy them blindly: resolve the release you have reviewed yourself, as below, and let Dependabot propose updates.",
      ),
      code(
        "bash",
        "Resolving a release tag to the commit SHA to pin",
        `
# The commit a tag points to, from GitHub's API
gh api repos/actions/checkout/commits/v5.0.0 --jq .sha

# Or with git. For an annotated tag, use the line ending in ^{}:
# that is the commit; the other line is the tag object.
git ls-remote --tags https://github.com/Azure/login 'v3.1.0*'`,
      ),
    ),
    section(
      "untrusted-triggers",
      "Never run untrusted code with secrets",
      p(
        "Poisoned pipeline execution is when an attacker gets their code to run inside your pipeline. The most common route on GitHub is the `pull_request_target` trigger. Unlike `pull_request`, it runs in the context of the base repository, with access to secrets and a token that can have write permissions. That is safe only as long as the workflow never checks out and runs the code from the pull request. Combining `pull_request_target` with a checkout of the pull request's head and a build step gives a stranger's code your secrets.",
      ),
      ul(
        "Use `pull_request` for building and testing contributions. Workflows from forks then run without secrets and with a read-only token.",
        "Use `pull_request_target` only for tasks that do not execute the contributed code, such as labelling.",
        "Treat event data such as pull request titles, branch names and issue bodies as untrusted input. Never interpolate it directly into a `run` script; pass it through an environment variable instead.",
        "Require approval before workflows run for first-time contributors.",
      ),
      code(
        "yaml",
        "Illustrative example: untrusted event data goes through an environment variable",
        `
# Unsafe: the title is pasted into the script and can inject shell commands
- run: echo "Checking \${{ github.event.pull_request.title }}"

# Safer: the title is passed as data, not as script text
- run: echo "Checking $PR_TITLE"
  env:
    PR_TITLE: \${{ github.event.pull_request.title }}`,
      ),
    ),
    section(
      "oidc",
      "Replace stored cloud keys with short-lived OIDC credentials",
      p(
        "The traditional way to let a pipeline deploy is to create a cloud service account, generate a long-lived key and store it as a CI secret. That key works from anywhere, often for years, and leaks through logs, forks or compromised dependencies. OpenID Connect removes it. The workflow asks GitHub for a signed token describing exactly which repository, branch and environment it is running in. The cloud provider is configured to trust GitHub's issuer and to exchange tokens with matching claims for short-lived credentials.",
      ),
      diagram({
        label: "Deploying with OIDC instead of a stored key",
        description:
          "The workflow requests an OIDC token from GitHub. It presents that token to the cloud identity provider, which checks the issuer and the claims, such as repository and environment, against a configured trust policy. If they match, it issues short-lived credentials that the workflow uses to deploy. No long-lived secret is stored in CI.",
        mermaid: `
sequenceDiagram
    participant WF as Workflow
    participant GH as GitHub OIDC
    participant IdP as Cloud identity
    participant Cloud
    WF->>GH: Request ID token
    GH-->>WF: Signed token (repo, ref, env)
    WF->>IdP: Exchange token
    IdP->>IdP: Check issuer and claims
    IdP-->>WF: Short-lived credentials
    WF->>Cloud: Deploy
    Note over WF,Cloud: Credentials expire soon after`,
        nodes: [
          "The workflow requests an ID token from GitHub's OIDC provider.",
          "GitHub returns a signed token whose claims include the repository, ref and environment.",
          "The workflow exchanges the token with the cloud identity provider.",
          "The identity provider checks the issuer and claims against its trust policy.",
          "If they match, it returns short-lived credentials.",
          "The workflow deploys, and the credentials expire shortly afterwards.",
        ],
      }),
      code(
        "yaml",
        "Illustrative example: deploying to Azure with OIDC from a protected environment",
        `
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production     # required reviewers and branch rules apply
    permissions:
      id-token: write           # allow the job to request an OIDC token
      contents: read
    steps:
      - uses: azure/login@a641126d1b8aa4d1fa005f4f92df94a3a4c4c906 # v3.1.0
        with:
          client-id: \${{ vars.AZURE_CLIENT_ID }}
          tenant-id: \${{ vars.AZURE_TENANT_ID }}
          subscription-id: \${{ vars.AZURE_SUBSCRIPTION_ID }}
      - run: ./scripts/deploy.sh`,
      ),
      p(
        "The security of this setup lives in the trust policy on the cloud side. Scope it as narrowly as possible: a specific repository and a specific environment or branch, never any repository in an organisation. Combined with a protected GitHub environment that requires approval, only reviewed code on the right branch can obtain production credentials. Azure, Google Cloud and AWS all support this pattern; Microsoft's documentation calls it workload identity federation.",
      ),
    ),
    section(
      "dependencies",
      "Know and check what you depend on",
      p(
        "Dependency chain abuse covers malicious packages, typosquatting, dependency confusion and compromised maintainers. No single control stops all of them, but several together reduce the risk substantially.",
      ),
      ul(
        "Commit lockfiles and install with lockfile-respecting commands such as `npm ci`, so builds use exactly the reviewed versions.",
        "Run dependency vulnerability scanning on every pull request, for example with Dependabot alerts, `npm audit` or OWASP Dependency-Check, and decide in advance which severities block a merge.",
        "Review new dependencies like new code: is it maintained, widely used and necessary? OpenSSF Scorecard gives a quick read on a project's security practices.",
        "Enable secret scanning and push protection, so credentials are caught before they reach the repository.",
        "Configure private package scopes explicitly, so internal package names cannot be resolved from the public registry.",
      ),
    ),
    section(
      "artifacts",
      "Make artifacts traceable: SBOMs and provenance",
      p(
        "When a new vulnerability is announced in a widely used library, the first question is: which of our deployed artifacts include it? A software bill of materials, or SBOM, answers that. It is a machine-readable list of the components in an artifact, in a standard format such as SPDX or CycloneDX, generated at build time and stored with the artifact. CISA maintains guidance on SBOM practice.",
      ),
      p(
        "Provenance answers a different question: was this artifact really built by our pipeline, from this commit, without tampering? The SLSA framework describes increasing levels of build integrity, from documented provenance to hardened, isolated builders. Signed provenance attestations let a deployment step verify an artifact's origin before running it. A practical starting point is to generate an SBOM and a provenance attestation in the build job, and to verify the attestation before deploying.",
      ),
    ),
    section(
      "flow-control",
      "Protect the path to production",
      ul(
        "Protect the main branch: required reviews, required status checks and no direct pushes, including for administrators.",
        "Use deployment environments with required reviewers for production, so a merged change still needs an explicit release decision.",
        "Separate build from deploy. The deploy job should consume a built, scanned artifact, not rebuild from source with different inputs.",
        "Limit who can change workflow files. A change to `.github/workflows` is a change to production access and deserves a code owner.",
        "Keep pipeline logs free of secrets. GitHub masks registered secrets, but derived values and debug output can still leak them.",
      ),
    ),
    section(
      "frameworks",
      "How this maps to recognised frameworks",
      p(
        "NIST's Secure Software Development Framework, SP 800-218, organises secure development into practices for preparing the organisation, protecting the software, producing well-secured software and responding to vulnerabilities. Much of this article falls under protecting the software: controlling access to code and build systems, verifying third-party components and protecting the integrity of releases. Using the framework's vocabulary helps when explaining pipeline security to people outside engineering.",
      ),
      note(
        "Trade-off",
        "Every control here adds friction: pinned SHAs need update tooling, protected environments add an approval step, and blocking on scan results occasionally stops a harmless change. Introduce them in order of risk reduced per unit of friction. Read-only default tokens, avoiding untrusted triggers with secrets, and OIDC instead of stored keys are usually the best first three.",
      ),
    ),
    section(
      "checklist",
      "A starting checklist",
      ul(
        "Default `GITHUB_TOKEN` permissions are read-only, with write granted per job.",
        "Third-party actions are pinned to full commit SHAs and updated by Dependabot.",
        "No workflow runs contributed code with access to secrets.",
        "Untrusted event data is passed through environment variables, never interpolated into scripts.",
        "Cloud deployments use OIDC with narrowly scoped trust policies; no long-lived cloud keys in CI.",
        "Production deploys go through a protected environment with required reviewers.",
        "Dependencies are locked, scanned on every pull request and reviewed when added.",
        "Secret scanning and push protection are enabled.",
        "Builds produce an SBOM and provenance, and deploys verify what they ship.",
      ),
      p(
        "For the delivery side of the same pipeline, see [a CI pipeline that catches regressions early](/articles/how-to-set-up-a-practical-ci-pipeline-that-catches-regressions-early), and for what happens after the artifact leaves CI, [Kubernetes deployments with Helm and Argo CD](/articles/kubernetes-deployments-with-helm-and-argo-cd).",
      ),
    ),
  ],
};
