# CI/CD security

How this repository builds, tests and checks changes, and the controls that
protect the pipeline itself. Deployment stays with Netlify: no workflow here
deploys anything.

## What runs

| Workflow | Trigger | Jobs |
|---|---|---|
| `.github/workflows/ci.yml` | Pull requests, pushes to `master` | **Typecheck, lint, test and build** · **Dependency audit** · **Dependency review** (pull requests only) |
| `.github/workflows/codeql.yml` | Pull requests, pushes to `master`, weekly | **CodeQL** for `javascript-typescript` and `actions` |
| `.github/dependabot.yml` | Weekly | Update pull requests for GitHub Actions and npm |

Netlify runs separately. It builds each pull request into a deploy preview and
builds `master` for production.

## Controls

| Priority | Control | Where |
|---|---|---|
| Least privilege | `permissions: {}` at the top of every workflow; each job asks for `contents: read`. The only write permission is `security-events: write`, which CodeQL needs to upload results. | Both workflows |
| Least privilege | `actions/checkout` runs with `persist-credentials: false`, so later steps cannot reuse the token. | Every checkout |
| Untrusted input | No `pull_request_target` or `workflow_run`. Fork pull requests run with a read-only token and no secrets. No `${{ }}` expression appears inside a `run:` script. | Both workflows |
| Supply chain | Every action is pinned to a full commit SHA, with the release noted in a comment. Dependabot proposes updates as reviewed pull requests. | Both workflows, `dependabot.yml` |
| Supply chain | `pnpm install --frozen-lockfile`: CI fails if `package.json` and `pnpm-lock.yaml` disagree, and never resolves new versions. | `ci.yml` |
| Dependency security | `pnpm audit --prod --audit-level high` fails on high or critical advisories in production dependencies. It reads the lockfile and installs nothing. | `ci.yml` |
| Dependency security | `actions/dependency-review-action` fails a pull request that adds a dependency with a known high or critical vulnerability. | `ci.yml` |
| Static analysis | CodeQL `security-extended` queries on the TypeScript source and on the workflows. The `actions` language catches workflow injection and permission problems. | `codeql.yml` |
| Secret scanning | GitHub secret scanning and push protection are enabled on the repository. GitGuardian also checks every pull request. | Repository settings |
| Build and test gates | Typecheck, lint, 250+ tests and a production build on every pull request. | `ci.yml` |
| Reliability | A timeout on every job, and concurrency groups that cancel superseded pull request runs. | Both workflows |
| Regression guard | `tests/ci.test.ts` fails if a workflow loses any of the rules above, for example an unpinned action, a write permission, a persisted token, `pull_request_target` or a skipped lockfile check. | `tests/` |

## Deliberately not included

- **Deployment from Actions and protected environments.** Netlify builds and
  deploys. A deploy job would need a Netlify token stored in GitHub, which adds
  a secret without adding protection. If deployment ever moves into Actions,
  use a `production` environment with required reviewers, restricted to
  `master`, and short-lived credentials (OIDC) where the provider supports it.
- **Build provenance (artifact attestations).** Netlify builds the deployed
  site from source on its own infrastructure. An attestation for an artifact
  built in Actions would describe different bytes from those served, which
  would be misleading. Revisit if Actions ever produces the deployed artifact.
- **Extra scanners** (gitleaks, Semgrep, Trivy and similar). They would
  duplicate GitHub secret scanning, GitGuardian, CodeQL and the audit for a
  small static site, and each adds a dependency to maintain.

## Repository settings

These live in GitHub and Netlify settings, not in workflow files, so this
pipeline cannot change them. The owner changes them by hand.

### Configured

Checked against the GitHub API on 5 December 2026.

| Control | State |
|---|---|
| Dependency graph | Enabled. The **Dependency review** job depends on it. |
| Dependabot alerts | Enabled. |
| Dependabot security updates | Enabled. Dependabot opens pull requests for vulnerable dependencies. |
| Secret scanning and push protection | Enabled. |
| CodeQL | Advanced setup through `codeql.yml`. Default setup is off and should stay off, so the two do not conflict. |
| `master` ruleset ("master protection") | Active, with no bypass actors. The rules are listed below. |

The `master` ruleset:

- **Pull request required.** Every change reaches `master` through a pull
  request. No approving review is required: this is a single-maintainer
  repository, and the status checks are the gate.
- **Required status checks, strict.** The branch must be up to date with
  `master`, and these checks must pass:
  - `Typecheck, lint, test and build`
  - `Dependency audit`
  - `Dependency review`
  - `CodeQL (javascript-typescript)`
  - `CodeQL (actions)`
- **Code scanning results.** A pull request is blocked by a CodeQL security
  alert of high severity or above, or by any CodeQL error.
- **Force pushes blocked.**
- **Deletion of `master` blocked.**

Netlify builds on Node 22, pinned with `NODE_VERSION` in `netlify.toml`. This
is the same major version that `ci.yml` uses.

### Dependency remediation

- `pnpm.overrides` in `package.json` raise vulnerable transitive dependencies
  to patched releases. Each override is scoped to the vulnerable range, for
  example `zod@<4.6.6`, so it stops applying once the parent package ships the
  fix itself.
- Dependabot regenerates `pnpm-lock.yaml` without these overrides, so its
  pull requests can fail `pnpm install --frozen-lockfile`. Before merging one,
  regenerate the lockfile with pnpm 9 on the branch and check that the
  overrides are still there.
- Version ranges stay tight where a minor release changed behaviour. For
  example, `mermaid` is held at `~11.16.1` because 11.17 changed diagram
  layout.

### Planned or optional, not configured

- **Private vulnerability reporting.** Off. Turning it on would let people
  report issues privately.
- **Secret scanning for non-provider patterns, and validity checks.** Off.
- **Required approving reviews.** Not required while the repository has one
  maintainer.
- **Netlify.** Keep production deploys limited to `master`, and leave deploy
  previews on. Check this in the Netlify UI; GitHub cannot see it.

## Updating a pinned action

Let Dependabot open the pull request. To pin by hand, resolve the release tag
to its commit (dereference annotated tags), and keep the version comment:

```sh
gh api repos/OWNER/ACTION/git/ref/tags/vX.Y.Z --jq '.object.type + " " + .object.sha'
# if the type is "tag", dereference it:
gh api repos/OWNER/ACTION/git/tags/SHA --jq .object.sha
```

Use the same SHA everywhere the action appears; `tests/ci.test.ts` checks
this.
