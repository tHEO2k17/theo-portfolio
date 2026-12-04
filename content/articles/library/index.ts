import type { Article } from "@/types/article";
import { aiWorkflow } from "./ai-workflow";
import { apiAuthorisation } from "./api-authorisation";
import { apiEndpoints } from "./api-endpoints";
import { architectureWorkshop } from "./architecture-workshop";
import { ciPipeline } from "./ci-pipeline";
import { cicdSupplyChain } from "./cicd-supply-chain";
import { debuggingProduction } from "./debugging-production";
import { decisionRecords } from "./decision-records";
import { flutterArchitecture } from "./flutter-architecture";
import { juniorDeveloper } from "./junior-developer";
import { kubernetesGitops } from "./kubernetes-gitops";
import { monolithModules } from "./monolith-modules";
import { nextjsNestjs } from "./nextjs-nestjs";
import { observabilityLoop } from "./observability-loop";
import { offlineFirst } from "./offline-first";
import { paymentsGhana } from "./payments-ghana";
import { reactState } from "./react-state";
import { technicalLeadership } from "./technical-leadership";
import { tenantIsolation } from "./tenant-isolation";
import { threatModelling } from "./threat-modelling";

export const library: Article[] = [
  cicdSupplyChain,
  threatModelling,
  apiAuthorisation,
  kubernetesGitops,
  tenantIsolation,
  juniorDeveloper,
  paymentsGhana,
  flutterArchitecture,
  nextjsNestjs,
  technicalLeadership,
  apiEndpoints,
  reactState,
  debuggingProduction,
  offlineFirst,
  monolithModules,
  ciPipeline,
  observabilityLoop,
  decisionRecords,
  aiWorkflow,
  architectureWorkshop,
];
