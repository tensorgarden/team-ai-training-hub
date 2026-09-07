export type TrainingStatus = "not_started" | "in_progress" | "completed";
export type PromptCategory = "sales" | "marketing" | "support" | "engineering" | "hr" | "productivity" | "data_analysis" | "creative";
export type TeamRole = "sales" | "marketing" | "engineering" | "support" | "hr" | "executive";
export type UsageChannel = "chatgpt" | "claude" | "api" | "copilot";
export type UsageGovernanceStatus = "approved" | "needs_review";

export interface TeamMember {
  id: string;
  fullName: string;
  email: string;
  role: TeamRole;
  roleBenchmark: number;
  department: string;
  avatarInitials: string;
  promptsUsed: number;
  adoptionScore: number;
  trainingCompleted: number;
  totalModules: number;
  adoptionCoachMemberId: string | null;
  nextCoachingAt: string | null;
  coachingFocus: string | null;
  managerSupportOwner: string | null;
  managerCheckInAt: string | null;
  managerSupportAction: string | null;
  workflowTransferReviewer: string | null;
  workflowTransferReviewAt: string | null;
  workflowTransferSuccessCriteria: string | null;
  joinedAt: string;
}

export type AILiteracyReadinessStatus = "current" | "needs_refresh";
export type AILiteracyAudience = "employees" | "contractors" | "service_providers";
export type AILiteracyRiskContext = "standard" | "high";
export type AILiteracyWorkflowState = "none" | "risk_assessment" | "remediation";

export interface TrainingRecordArtifact {
  id: string;
  artifactType: "training_record";
  title: string;
  recordedAt: string;
}

export interface AILiteracyReadiness {
  id: string;
  status: AILiteracyReadinessStatus;
  ownerMemberId: string;
  coveredAudiences: AILiteracyAudience[];
  targetRoles: TeamRole[];
  riskContext: AILiteracyRiskContext;
  requiredTopics: string[];
  lastDeliveredAt: string;
  nextRefreshAt: string;
  completionPercent: number;
  evidenceArtifactIds: string[];
  openFinding: string | null;
  workflowState: AILiteracyWorkflowState;
}

export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  category: PromptCategory;
  promptText: string;
  usageCount: number;
  averageRating: number;
  createdBy: string;
  createdAt: string;
  tags: string[];
  lastReviewedAt: string;
  maintenanceOwnerMemberId: string;
  contentCurrency: "current" | "review_due";
  reviewDueReason: string | null;
}

export interface TrainingModule {
  id: string;
  title: string;
  description: string;
  category: PromptCategory;
  durationMinutes: number;
  difficulty: "beginner" | "intermediate" | "advanced";
  completionRate: number;
  enrolledCount: number;
  completedCount: number;
  lessons: number;
  practiceScenario: string;
  capabilityOutcome: string;
  reinforcementCadenceDays: number;
  reinforcementActivity: string;
  lastReviewedAt: string;
  maintenanceOwnerMemberId: string;
  contentCurrency: "current" | "review_due";
  reviewDueReason: string | null;
  criticalThinkingCheckpoint: string;
  independentJudgmentDrill: string;
  reasoningOwnershipReflection: string;
  activeOversightPractice: string;
}

export type CapabilityCheckStatus = "pending" | "passed" | "needs_review";

export interface CapabilityCheck {
  id: string;
  memberId: string;
  moduleId: string;
  status: CapabilityCheckStatus;
  scenario: string;
  attemptedAt: string | null;
  assessorNotes: string | null;
  independentApplication: boolean;
  reviewOwnerMemberId?: string;
  reviewDueAt?: string;
  remediationPlan?: string;
  recertificationDueAt?: string;
  recertificationReason?: string;
}

export interface UsageLog {
  id: string;
  memberId: string;
  promptTemplateId: string | null;
  channel: UsageChannel;
  timestamp: string;
  promptSummary: string;
  tokensUsed: number;
  manualTimeEstimateMinutes: number;
  estimatedTimeSavedMinutes: number;
  governanceStatus: UsageGovernanceStatus;
  governanceReviewReason: string | null;
  roiEligible: boolean;
  feedback: "positive" | "neutral" | "negative";
}

export type BenchmarkDirection = "lower_is_better" | "higher_is_better";

export interface PrePostTrainingBenchmark {
  id: string;
  department: string;
  metricName: string;
  unit: string;
  baselineValue: number;
  postTrainingValue: number;
  direction: BenchmarkDirection;
  measuredBefore: string;
  measuredAfter: string;
  ownerMemberId: string;
  relatedModuleIds: string[];
}

export type ShadowAiAssessmentStatus = "unassessed" | "approved_alternative_offered" | "approved" | "blocked";
export type ShadowAiDataSensitivity = "low" | "moderate" | "high";

export interface ShadowAiToolSignal {
  id: string;
  memberId: string;
  toolName: string;
  detectedAt: string;
  observedUse: string;
  dataSensitivity: ShadowAiDataSensitivity;
  assessmentStatus: ShadowAiAssessmentStatus;
  reviewerMemberId: string;
  reviewDueAt: string;
  approvedAlternativeTool: string | null;
  haltProcedureBriefed: boolean;
}

export interface AdoptionMetrics {
  totalTeamMembers: number;
  activeUsers: number;
  totalPromptsUsed: number;
  averageAdoptionScore: number;
  overallTrainingCompletion: number;
  promptsThisWeek: number;
  promptsThisMonth: number;
  previousWeekPrompts: number;
  previousMonthPrompts: number;
  trendingUp: boolean;
  topCategory: PromptCategory;
  totalPromptTemplates: number;
  averageRating: number;
  totalCapabilityChecksPassed: number;
  totalCapabilityChecks: number;
  adoptionVelocityWoW: number;
  adoptionVelocityDirection: "accelerating" | "stable" | "declining";
  memberCountAboveRoleBenchmark: number;
  managerSupportCoveragePercent: number;
  trainingProgramCostEstimate: number;
  costPerHourSaved: number;
}
