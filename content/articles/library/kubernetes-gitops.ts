import {
  AUTHOR,
  type ArticleSource,
  code,
  diagram,
  h,
  note,
  p,
  ref,
  section,
  ul,
} from "../authoring";

export const kubernetesGitops: ArticleSource = {
  slug: "kubernetes-deployments-with-helm-and-argo-cd",
  title: "Kubernetes Deployments With Helm and Argo CD",
  subtitle:
    "GitOps makes the repository the record of what runs. Pair it with honest health probes, safe rollouts, graceful shutdown and disruption budgets, and a release becomes a reviewed commit.",
  excerpt:
    "How to deploy to Kubernetes with Helm and Argo CD: a GitOps flow, honest health probes, zero-downtime rollouts, graceful shutdown, secrets and rollback by Git.",
  publishedAt: "2026-12-04",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Architecture Notes",
  noteType: "Architecture Notes",
  tags: ["Kubernetes", "Helm", "Argo CD", "GitOps", "DevOps"],
  related: [
    "securing-ci-cd-pipelines-and-the-software-supply-chain",
    "how-to-set-up-a-practical-ci-pipeline-that-catches-regressions-early",
    "how-to-build-a-feature-team-feedback-loop-with-logging-metrics-and-alerts",
  ],
  readMore: [
    ref("OpenGitOps principles", "https://opengitops.dev/"),
    ref("Argo CD documentation", "https://argo-cd.readthedocs.io/en/stable/"),
    ref("Helm documentation", "https://helm.sh/docs/"),
    ref("Kubernetes: Liveness, readiness and startup probes", "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"),
    ref("Kubernetes: Deployments", "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/"),
    ref("Kubernetes: Disruptions", "https://kubernetes.io/docs/concepts/workloads/pods/disruptions/"),
    ref("Kubernetes: Resource management for pods and containers", "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/"),
    ref("Kubernetes: Good practices for Secrets", "https://kubernetes.io/docs/concepts/security/secrets-good-practices/"),
    ref("Microsoft Learn: AKS best practices", "https://learn.microsoft.com/en-us/azure/aks/best-practices"),
    ref("CNCF projects", "https://www.cncf.io/projects/"),
  ],
  sections: [
    section(
      "why-gitops",
      "Why the repository should decide what runs",
      p(
        "As a consultant on [Grundfos's Flow platform](/work/grundfos-flow), I built the CI/CD pipeline with Azure DevOps, Docker and Kubernetes, which cut release cycle time by about 40% and removed inconsistencies between environments, and designed delivery pipelines that used Argo CD, Helm and GitHub Actions. That system's design is not mine to publish. This article describes the general approach, with illustrative configuration, and the details I would insist on in any similar setup.",
      ),
      p(
        "The traditional pipeline ends with a step that pushes to the cluster: `kubectl apply` or `helm upgrade` run from CI with cluster credentials. It works, but the cluster's real state drifts from anything written down, the CI system holds powerful credentials, and answering \"what exactly is running in production, and since when?\" means reading pipeline logs.",
      ),
      p(
        "GitOps inverts this. The OpenGitOps principles describe a system whose desired state is declarative, versioned and immutable, pulled automatically by an agent, and continuously reconciled. In practice, a Git repository holds the configuration for each environment, and an agent inside the cluster, such as Argo CD, makes the cluster match it. Argo CD and Helm are both CNCF projects.",
      ),
    ),
    section(
      "flow",
      "The flow from commit to cluster",
      diagram({
        label: "GitOps delivery with Helm and Argo CD",
        description:
          "CI builds and tests the application, then pushes an image to the registry. It opens a change to the configuration repository that sets the new image tag. Once that change is merged, Argo CD, running in the cluster, detects it, renders the Helm chart and syncs the cluster to match. Rolling back is reverting the configuration commit.",
        mermaid: `
flowchart TB
    A["App repo commit"] --> CI["CI: test, build, scan"]
    CI --> REG[("Image registry")]
    CI --> PR["PR to config repo: new tag"]
    PR --> M["Reviewed and merged"]
    M --> CFG[("Config repo")]
    subgraph Cluster
        ARGO["Argo CD"] --> K["Deployments, Services"]
    end
    CFG -. "watched" .-> ARGO
    REG -. "image pulled" .-> K`,
        nodes: [
          "A commit to the application repository triggers CI, which tests, builds and scans it.",
          "CI pushes the image to the registry and opens a pull request to the configuration repository with the new image tag.",
          "The pull request is reviewed and merged into the configuration repository.",
          "Argo CD, running inside the cluster, watches the configuration repository and syncs Deployments and Services to match.",
          "The cluster pulls the new image from the registry.",
        ],
      }),
      ul(
        "Keep application code and environment configuration in separate repositories, or at least separate paths, so a configuration change has its own review and history.",
        "Use immutable image tags, such as the commit SHA, never `latest`. The configuration then names exactly what runs.",
        "Promote between environments by changing configuration, for example copying a tested tag from staging values to production values in a reviewed pull request.",
        "CI no longer needs cluster credentials. It needs permission to push images and open pull requests.",
      ),
    ),
    section(
      "helm",
      "Helm charts: one template, values per environment",
      p(
        "Helm packages Kubernetes manifests as a chart: templates plus a set of default values. Each environment supplies its own values file with the differences, such as replica counts, resource sizes, hostnames and the image tag. Keep templates generic and push every environment-specific detail into values.",
      ),
      code(
        "text",
        "Illustrative example: a configuration repository layout",
        `
deploy-config/
  charts/orders-api/
    Chart.yaml
    templates/      deployment.yaml, service.yaml, pdb.yaml, ...
    values.yaml             defaults
    values-staging.yaml     replicas: 2, image.tag: 3f9c2a1
    values-production.yaml  replicas: 3, image.tag: 1d7e0b4
  apps/
    orders-api-staging.yaml       Argo CD Application
    orders-api-production.yaml    Argo CD Application`,
      ),
      code(
        "yaml",
        "Illustrative example: an Argo CD Application for one environment",
        `
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: orders-api-staging
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://git.example.com/platform/deploy-config.git
    targetRevision: main
    path: charts/orders-api
    helm:
      valueFiles:
        - values-staging.yaml
  destination:
    server: https://kubernetes.default.svc
    namespace: orders
  syncPolicy:
    automated:
      prune: true      # delete resources removed from Git
      selfHeal: true   # revert manual changes made in the cluster
    syncOptions:
      - CreateNamespace=true`,
      ),
      p(
        "`selfHeal` is what makes Git authoritative: a manual edit in the cluster is reverted on the next reconciliation. Some teams enable automated sync for staging but require a manual sync for production, so a merged change is applied at a chosen moment.",
      ),
    ),
    section(
      "probes",
      "Probes that tell Kubernetes the truth",
      p(
        "Kubernetes decides whether to send traffic to a pod and whether to restart it based on probes. Misconfigured probes cause many self-inflicted outages, so it is worth being precise about what each one means.",
      ),
      ul(
        "Startup probe: has the application finished starting? Until it passes, the other probes are not run. Use it for slow-starting apps instead of a long initial delay.",
        "Readiness probe: can this pod serve traffic right now? A failing pod is removed from the Service's endpoints but not restarted. It may check critical dependencies such as the database.",
        "Liveness probe: is the process stuck beyond recovery? A failing pod is restarted. It should check only the process itself. If it checks the database, a database outage restarts every pod at once and makes things worse.",
      ),
      code(
        "yaml",
        "Illustrative example: deployment template with probes, resources and safe rollout",
        `
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
spec:
  replicas: {{ .Values.replicas }}
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1          # add one new pod at a time
      maxUnavailable: 0    # never drop below the desired count
  selector:
    matchLabels: { app: orders-api }
  template:
    metadata:
      labels: { app: orders-api }
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          ports: [{ containerPort: 3000 }]
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 512Mi }
          startupProbe:
            httpGet: { path: /health/live, port: 3000 }
            periodSeconds: 2
            failureThreshold: 30
          readinessProbe:
            httpGet: { path: /health/ready, port: 3000 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /health/live, port: 3000 }
            periodSeconds: 10
          lifecycle:
            preStop:
              exec: { command: ["sleep", "5"] }
          securityContext:
            runAsNonRoot: true
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true`,
      ),
      h("Resources"),
      p(
        "Resource requests tell the scheduler how much CPU and memory a pod needs, and limits cap what it can use. Requests that are too low pack too many pods onto a node; a missing memory limit lets one leaking pod starve its neighbours. Base the numbers on observed usage, not guesses, and revisit them after load changes.",
      ),
    ),
    section(
      "rollout",
      "Zero-downtime rollouts need graceful shutdown",
      p(
        "A rolling update replaces pods gradually, but \"gradually\" is only safe if new pods are genuinely ready before they get traffic, and old pods finish their in-flight requests before they exit.",
      ),
      diagram({
        label: "One step of a rolling update",
        description:
          "The Deployment starts a new pod. Once its startup and readiness probes pass, the Service begins routing traffic to it. The Deployment then terminates an old pod: it is removed from the Service's endpoints, its preStop hook gives load balancers time to stop sending requests, it receives SIGTERM, finishes in-flight requests and exits.",
        mermaid: `
sequenceDiagram
    participant D as Deployment
    participant N as New pod
    participant S as Service
    participant O as Old pod
    D->>N: Start
    N-->>S: Readiness passes
    S->>N: Route traffic
    D->>O: Terminate
    S--xO: Drop endpoint
    O->>O: preStop pause
    O->>O: SIGTERM, drain
    O-->>D: Exit`,
        nodes: [
          "The Deployment starts a new pod.",
          "When its readiness probe passes, the Service starts routing traffic to it.",
          "The Deployment terminates an old pod, and the Service removes it from its endpoints.",
          "The old pod's preStop hook pauses briefly so load balancers stop sending it requests.",
          "The pod receives SIGTERM, stops accepting new work, finishes in-flight requests and exits.",
        ],
      }),
      ul(
        "Handle SIGTERM in the application: stop accepting new connections, finish in-flight requests and close database connections, then exit.",
        "Keep the grace period longer than your slowest normal request plus the preStop pause.",
        "An `exec` preStop hook needs a `sleep` binary in the image, which minimal and distroless images lack. Recent Kubernetes versions also offer a built-in `sleep` lifecycle action; check that your cluster supports it before relying on it.",
        "With `maxUnavailable: 0`, capacity never drops during a rollout, at the cost of needing room for one extra pod.",
        "Watch error rates during the rollout. Argo CD shows sync and health status; your metrics should show whether users noticed.",
      ),
    ),
    section(
      "disruptions",
      "Pod disruption budgets for node maintenance",
      p(
        "Rollouts are not the only time pods are removed. Node upgrades, scaling down and maintenance drain nodes, which evicts their pods. A PodDisruptionBudget tells Kubernetes how many replicas must stay available during these voluntary disruptions, so a node drain cannot take down every replica at once.",
      ),
      code(
        "yaml",
        "Illustrative example: keep at least two replicas through voluntary disruptions",
        `
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: orders-api
spec:
  minAvailable: 2
  selector:
    matchLabels: { app: orders-api }`,
      ),
      p(
        "Spread replicas across nodes and, where available, zones, so a single failure does not remove them all. Topology spread constraints or pod anti-affinity rules do this.",
      ),
    ),
    section(
      "secrets",
      "Secrets do not belong in the config repository",
      p(
        "GitOps puts configuration in Git, which makes secrets the obvious exception. Kubernetes Secrets are base64-encoded, not encrypted, and the Kubernetes documentation's good-practice guide recommends enabling encryption at rest, restricting access with RBAC and considering external secret stores. Never commit plain Secret manifests to the configuration repository.",
      ),
      ul(
        "Store secrets in a dedicated secret manager, such as Azure Key Vault, and sync them into the cluster with a controller such as the External Secrets Operator or the Secrets Store CSI driver.",
        "Alternatively, commit only encrypted secrets, using a tool such as Sealed Secrets or SOPS, that only the cluster can decrypt.",
        "Give each workload its own service account and only the secrets it needs.",
        "Rotate secrets on a schedule and after any suspected exposure.",
      ),
    ),
    section(
      "rollback",
      "Rollback is a Git revert",
      p(
        "Because the configuration repository describes what runs, rolling back means reverting the commit that changed the image tag. Argo CD syncs the previous version, and the history shows who rolled back, when and why. That is a much better audit trail than a manual command run during an incident. Argo CD can also roll back to a previous sync from its interface, but if automated sync is on, Git must be reverted too or the next reconciliation will reapply the bad version.",
      ),
      p(
        "Rollbacks are only safe if database migrations are backward compatible. Use an expand-and-contract approach: add new columns and tables first, deploy code that works with both shapes, and remove old structures in a later release.",
      ),
      note(
        "Trade-off",
        "Kubernetes, Helm and Argo CD are a lot of machinery. For a single small service, a managed platform that deploys containers directly is simpler and cheaper to run. This setup pays off with several services and environments, a need for audit trails, and a team able to operate a cluster. If you adopt it, invest in the probes, budgets and shutdown handling; they are where most production problems come from.",
      ),
    ),
    section(
      "security",
      "Security considerations",
      ul(
        "Run containers as non-root, without privilege escalation and with a read-only root filesystem where possible.",
        "Restrict who can merge to the configuration repository; it is now the production change path.",
        "Restrict Argo CD's own permissions with projects that limit which repositories, clusters and namespaces each application may use.",
        "Use network policies so pods can only talk to what they need.",
        "Verify images before they run, using signatures or provenance from the build, as described in [securing CI/CD pipelines](/articles/securing-ci-cd-pipelines-and-the-software-supply-chain).",
      ),
    ),
    section(
      "takeaways",
      "Takeaways",
      ul(
        "Let Git hold the desired state for each environment, and let Argo CD reconcile the cluster to it.",
        "Use immutable image tags and promote between environments by reviewed configuration changes.",
        "Make readiness check what traffic needs, and liveness check only the process.",
        "Handle SIGTERM, set a preStop pause and use `maxUnavailable: 0` for zero-downtime rollouts.",
        "Protect availability during maintenance with PodDisruptionBudgets.",
        "Keep secrets out of Git, and roll back by reverting configuration.",
      ),
    ),
  ],
};
