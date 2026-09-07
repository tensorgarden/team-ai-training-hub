import { demoTeamMembers, demoPromptTemplates, demoTrainingModules, demoUsageLogs, demoAdoptionMetrics, demoPrePostBenchmarks, demoCapabilityChecks, demoShadowAiSignals, demoAiLiteracyReadiness } from "@/lib/demo-data";
import type { AILiteracyReadiness, TeamMember, PromptTemplate, TrainingModule, UsageLog, PrePostTrainingBenchmark, CapabilityCheck, ShadowAiToolSignal } from "@/lib/types";

// --- Reusable components ---

function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "green" | "red" | "amber" | "blue" | "purple" | "indigo" }) {
  const tones: Record<string, string> = {
    slate: "border-slate-200 bg-white text-slate-700",
    green: "border-emerald-200 bg-emerald-50 text-emerald-700",
    red: "border-red-200 bg-red-50 text-red-700",
    amber: "border-amber-200 bg-amber-50 text-amber-800",
    blue: "border-blue-200 bg-blue-50 text-blue-700",
    purple: "border-purple-200 bg-purple-50 text-purple-700",
    indigo: "border-indigo-200 bg-indigo-50 text-indigo-700",
  };
  return <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${tones[tone] || tones.slate}`}>{children}</span>;
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-3xl border border-white/70 bg-white/85 p-6 shadow-sm backdrop-blur ${className}`}>{children}</section>;
}

function ProgressBar({ value, color = "indigo" }: { value: number; color?: string }) {
  const colors: Record<string, string> = { indigo: "bg-indigo-600", emerald: "bg-emerald-600", amber: "bg-amber-500", red: "bg-red-500", blue: "bg-blue-600" };
  return <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className={`h-full rounded-full ${colors[color] || colors.indigo}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>;
}

function StatusDot({ status }: { status: string }) {
  const map: Record<string, string> = { completed: "bg-emerald-400", in_progress: "bg-amber-400", not_started: "bg-slate-300", positive: "bg-emerald-400", neutral: "bg-slate-400", negative: "bg-red-400" };
  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${map[status] || "bg-slate-400"}`} />;
}

function StatCard({ label, value, tone = "slate" }: { label: string; value: string; tone?: string }) {
  const borders: Record<string, string> = { slate: "border-l-slate-300", green: "border-l-emerald-300", amber: "border-l-amber-300", red: "border-l-red-300", blue: "border-l-blue-300", indigo: "border-l-indigo-300", purple: "border-l-purple-300" };
  return (
    <div className={`rounded-2xl bg-white/90 p-5 shadow-sm border-l-4 ${borders[tone] || borders.slate}`}>
      <div className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-bold text-slate-900">{value}</div>
    </div>
  );
}

function findMember(id: string): TeamMember | undefined { return demoTeamMembers.find(m => m.id === id); }

// --- Hero stat row ---

function HeroStats() {
  const m = demoAdoptionMetrics;
  const minutesSaved = demoUsageLogs
    .filter(log => log.roiEligible)
    .reduce((sum, log) => sum + log.estimatedTimeSavedMinutes, 0);
  const hoursSaved = Math.round((minutesSaved / 60) * 10) / 10;
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
      <StatCard label="Team Size" value={String(m.totalTeamMembers)} tone="indigo" />
      <StatCard label="Prompts Used" value={String(m.totalPromptsUsed)} tone="blue" />
      <StatCard label="Adoption Rate" value={`${m.averageAdoptionScore}%`} tone="green" />
      <StatCard label="Training Done" value={`${m.overallTrainingCompletion}%`} tone="amber" />
      <StatCard label="Time Saved" value={`${hoursSaved}h`} tone="purple" />
      <StatCard label="Cost / Hour Saved" value={`$${m.costPerHourSaved}`} tone="slate" />
    </div>
  );
}

// --- Prompt template library ---

function PromptCard({ template }: { template: PromptTemplate }) {
  const categoryTones = {
    sales: "green", marketing: "purple", support: "blue", engineering: "indigo",
    hr: "amber", productivity: "slate", data_analysis: "red", creative: "purple"
  } as const;
  const creator = findMember(template.createdBy);
  const maintenanceOwner = findMember(template.maintenanceOwnerMemberId);
  const reviewedLabel = new Date(template.lastReviewedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return (
    <div className="rounded-2xl bg-white/90 p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <Badge tone={categoryTones[template.category] || "slate"}>{template.category}</Badge>
          <span className="text-xs text-slate-400">{template.usageCount} uses</span>
          {template.contentCurrency === "review_due" && <Badge tone="amber">review due</Badge>}
        </div>
        <span className="text-amber-500 text-sm font-semibold">{"★".repeat(Math.round(template.averageRating))}{"☆".repeat(5 - Math.round(template.averageRating))}</span>
      </div>
      <h3 className="font-bold text-slate-900 mb-1">{template.title}</h3>
      <p className="text-sm text-slate-500 mb-3 line-clamp-2">{template.description}</p>
      <p className="text-xs text-slate-600 bg-slate-50 rounded-lg p-2 mb-3 line-clamp-2 font-mono">{template.promptText}</p>
      <div className="flex items-center justify-between">
        <div className="flex gap-1 flex-wrap">
          {template.tags.map(t => <span key={t} className="text-xs text-slate-400 bg-slate-100 rounded-md px-2 py-0.5">{t}</span>)}
        </div>
        <span className="text-xs text-slate-400">by {creator?.fullName || template.createdBy}</span>
      </div>
      <div className="mt-2 text-xs text-slate-500">
        Maintained by {maintenanceOwner?.fullName || template.maintenanceOwnerMemberId} · reviewed {reviewedLabel}
      </div>
      {template.contentCurrency === "review_due" && template.reviewDueReason && (
        <p className="mt-2 rounded-xl bg-amber-50 p-2 text-xs leading-5 text-amber-800">
          {template.reviewDueReason}
        </p>
      )}
    </div>
  );
}

function PromptLibrary() {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-900">Prompt Template Library</h2>
        <Badge tone="indigo">{demoPromptTemplates.length} templates</Badge>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {demoPromptTemplates.map(pt => <PromptCard key={pt.id} template={pt} />)}
      </div>
    </Card>
  );
}

// --- Team adoption progress ---

function AdoptionRow({ member }: { member: TeamMember }) {
  const color = member.adoptionScore >= 85 ? "emerald" : member.adoptionScore >= 65 ? "blue" : member.adoptionScore >= 40 ? "amber" : "red";
  const benchmarkGap = member.adoptionScore - member.roleBenchmark;
  const benchmarkLabel = benchmarkGap >= 0 ? `+${benchmarkGap} above role target` : `${Math.abs(benchmarkGap)} below role target`;
  const benchmarkTone = benchmarkGap >= 0 ? "text-emerald-600" : "text-amber-600";
  const adoptionCoach = member.adoptionCoachMemberId ? findMember(member.adoptionCoachMemberId) : undefined;
  const coachingDate = member.nextCoachingAt
    ? new Date(member.nextCoachingAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : null;
  const managerCheckInDate = member.managerCheckInAt
    ? new Date(member.managerCheckInAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : null;
  const workflowTransferReviewDate = member.workflowTransferReviewAt
    ? new Date(member.workflowTransferReviewAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : null;
  return (
    <div className="flex items-center gap-4 py-3 border-b border-slate-100 last:border-b-0">
      <div className="flex items-center justify-center h-10 w-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex-shrink-0">
        {member.avatarInitials}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between mb-1">
          <span className="font-semibold text-sm text-slate-900 truncate">{member.fullName}</span>
          <span className="text-xs text-slate-500">{member.department}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1"><ProgressBar value={member.adoptionScore} color={color} /></div>
          <span className="text-xs font-semibold text-slate-700 w-8 text-right">{member.adoptionScore}%</span>
        </div>
        <div className="flex justify-between mt-1 text-xs text-slate-400">
          <span>{member.promptsUsed} prompts</span>
          <span>{member.trainingCompleted}/{member.totalModules} modules</span>
        </div>
        <div className="mt-1 text-xs text-slate-500">
          Role target {member.roleBenchmark}% · <span className={`font-semibold ${benchmarkTone}`}>{benchmarkLabel}</span>
        </div>
        {adoptionCoach && coachingDate && member.coachingFocus && (
          <div className="mt-2 rounded-lg bg-amber-50 px-2.5 py-2 text-xs leading-5 text-amber-900">
            <span className="font-semibold">Peer coaching:</span> {adoptionCoach.fullName} · {coachingDate}<br />
            <span className="text-amber-800">{member.coachingFocus}</span>
          </div>
        )}
        {member.managerSupportOwner && managerCheckInDate && member.managerSupportAction && (
          <div className="mt-2 rounded-lg bg-indigo-50 px-2.5 py-2 text-xs leading-5 text-indigo-900">
            <span className="font-semibold">Manager follow-through:</span> {member.managerSupportOwner} · {managerCheckInDate}<br />
            <span className="text-indigo-800">{member.managerSupportAction}</span>
          </div>
        )}
        {member.workflowTransferReviewer && workflowTransferReviewDate && member.workflowTransferSuccessCriteria && (
          <div className="mt-2 rounded-lg bg-emerald-50 px-2.5 py-2 text-xs leading-5 text-emerald-900">
            <span className="font-semibold">Workflow transfer check:</span> {member.workflowTransferReviewer} · {workflowTransferReviewDate}<br />
            <span className="text-emerald-800">{member.workflowTransferSuccessCriteria}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function TeamAdoption() {
  const managerSupportedMembers = demoTeamMembers.filter(member =>
    Boolean(member.managerSupportOwner && member.managerCheckInAt && member.managerSupportAction)
  ).length;

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">Team Adoption</h2>
        <Badge tone="indigo">{demoAdoptionMetrics.managerSupportCoveragePercent}% manager-backed</Badge>
      </div>
      <p className="mb-4 text-sm text-slate-500">
        {managerSupportedMembers} of {demoTeamMembers.length} members have a named manager, check-in, and workflow support action.
      </p>
      <div>
        {[...demoTeamMembers].sort((a, b) => b.adoptionScore - a.adoptionScore).map(m => <AdoptionRow key={m.id} member={m} />)}
      </div>
    </Card>
  );
}


function BenchmarkImpactRow({ benchmark }: { benchmark: PrePostTrainingBenchmark }) {
  const member = findMember(benchmark.ownerMemberId);
  const improvementRate = benchmark.direction === "lower_is_better"
    ? (benchmark.baselineValue - benchmark.postTrainingValue) / benchmark.baselineValue
    : (benchmark.postTrainingValue - benchmark.baselineValue) / benchmark.baselineValue;
  const improvementLabel = `${Math.round(improvementRate * 100)}% improvement`;
  const directionLabel = benchmark.direction === "lower_is_better" ? "lower is better" : "higher is better";

  return (
    <div className="rounded-2xl border border-slate-100 bg-white/90 p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">{benchmark.metricName}</h3>
          <p className="mt-0.5 text-xs text-slate-500">{benchmark.department} · owner: {member?.fullName || benchmark.ownerMemberId}</p>
        </div>
        <Badge tone="green">{improvementLabel}</Badge>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-xl bg-slate-50 p-3">
          <div className="font-semibold uppercase tracking-wide text-slate-400">Before</div>
          <div className="mt-1 text-lg font-bold text-slate-800">{benchmark.baselineValue}</div>
          <div className="text-slate-400">{benchmark.unit}</div>
        </div>
        <div className="rounded-xl bg-emerald-50 p-3">
          <div className="font-semibold uppercase tracking-wide text-emerald-600">After training</div>
          <div className="mt-1 text-lg font-bold text-emerald-700">{benchmark.postTrainingValue}</div>
          <div className="text-emerald-600">{directionLabel}</div>
        </div>
      </div>
    </div>
  );
}

function BusinessImpactBenchmarks() {
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Pre/Post Business Impact</h2>
        <Badge tone="green">ROI evidence</Badge>
      </div>
      <p className="mb-4 text-sm text-slate-500">
        Benchmarks pair AI training with operational KPIs so leaders can see behavior change beyond completion rates.
      </p>
      <div className="space-y-3">
        {demoPrePostBenchmarks.map(benchmark => <BenchmarkImpactRow key={benchmark.id} benchmark={benchmark} />)}
      </div>
    </Card>
  );
}

function ReadinessReviewRow({ check }: { check: CapabilityCheck }) {
  const member = findMember(check.memberId);
  const owner = check.reviewOwnerMemberId ? findMember(check.reviewOwnerMemberId) : undefined;
  const dueLabel = check.reviewDueAt
    ? new Date(check.reviewDueAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : "Unscheduled";

  return (
    <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4 text-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900">{member?.fullName || check.memberId}</h3>
          <p className="mt-0.5 text-xs text-amber-700">Owner: {owner?.fullName || check.reviewOwnerMemberId || "unassigned"} · due {dueLabel}</p>
        </div>
        <Badge tone="amber">needs review</Badge>
      </div>
      <p className="mt-2 text-xs leading-5 text-slate-600">{check.remediationPlan || "No remediation plan recorded."}</p>
    </div>
  );
}

function ReadinessReviewQueue() {
  const reviewChecks = demoCapabilityChecks.filter(check => check.status === "needs_review");

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Readiness Review Queue</h2>
        <Badge tone="amber">{reviewChecks.length} action items</Badge>
      </div>
      <p className="mb-4 text-sm text-slate-500">
        Training completion is not treated as readiness until failed transfer checks have an owner, due date, and remediation plan.
      </p>
      <div className="space-y-3">
        {reviewChecks.map(check => <ReadinessReviewRow key={check.id} check={check} />)}
      </div>
    </Card>
  );
}

function RecertificationRow({ check }: { check: CapabilityCheck }) {
  const member = findMember(check.memberId);
  const trainingModule = demoTrainingModules.find(tm => tm.id === check.moduleId);
  const dueLabel = check.recertificationDueAt
    ? new Date(check.recertificationDueAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "Unscheduled";
  const overdue = check.recertificationDueAt ? new Date(check.recertificationDueAt).getTime() < Date.now() : false;

  return (
    <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 text-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900">{member?.fullName || check.memberId}</h3>
          <p className="mt-0.5 text-xs text-blue-700">{trainingModule?.title || check.moduleId} · re-verify by {dueLabel}</p>
        </div>
        <Badge tone={overdue ? "red" : "blue"}>{overdue ? "overdue" : "revalidate"}</Badge>
      </div>
      <p className="mt-2 text-xs leading-5 text-slate-600">{check.recertificationReason || "No recertification reason recorded."}</p>
    </div>
  );
}

function RecertificationQueue() {
  const dueForRecert = demoCapabilityChecks.filter(check => Boolean(check.recertificationDueAt));

  if (dueForRecert.length === 0) return null;

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Capability Recertification</h2>
        <Badge tone="blue">{dueForRecert.length} due for re-verification</Badge>
      </div>
      <p className="mb-4 text-sm text-slate-500">
        A passed capability check is not permanent evidence of readiness. When the underlying model behavior changes, the prior pass gets a re-verification deadline instead of staying trusted indefinitely.
      </p>
      <div className="space-y-3">
        {dueForRecert.map(check => <RecertificationRow key={check.id} check={check} />)}
      </div>
    </Card>
  );
}

function ShadowAiSignalRow({ signal }: { signal: ShadowAiToolSignal }) {
  const member = findMember(signal.memberId);
  const reviewer = findMember(signal.reviewerMemberId);
  const dueLabel = new Date(signal.reviewDueAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const statusTone = signal.assessmentStatus === "approved" ? "green"
    : signal.assessmentStatus === "blocked" ? "red"
    : signal.assessmentStatus === "approved_alternative_offered" ? "blue"
    : "amber";
  const statusLabel = signal.assessmentStatus === "approved_alternative_offered" ? "alternative offered" : signal.assessmentStatus.replace("_", " ");
  const sensitivityTone = signal.dataSensitivity === "high" ? "text-red-600" : signal.dataSensitivity === "moderate" ? "text-amber-600" : "text-slate-500";

  return (
    <div className="rounded-2xl border border-slate-100 bg-white/90 p-4 text-sm shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900">{signal.toolName}</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {member?.fullName || signal.memberId} · <span className={`font-semibold ${sensitivityTone}`}>{signal.dataSensitivity} sensitivity</span> · review by {reviewer?.fullName || signal.reviewerMemberId} · due {dueLabel}
          </p>
        </div>
        <Badge tone={statusTone}>{statusLabel}</Badge>
      </div>
      <p className="mt-2 text-xs leading-5 text-slate-600">{signal.observedUse}</p>
      {signal.approvedAlternativeTool ? (
        <p className="mt-2 rounded-xl bg-blue-50 p-2 text-xs leading-5 text-blue-800">
          <span className="font-semibold">Approved alternative:</span> {signal.approvedAlternativeTool}
        </p>
      ) : (
        <p className="mt-2 rounded-xl bg-amber-50 p-2 text-xs leading-5 text-amber-800">
          Pending assessment — not approved for continued use and not yet redirected to an approved workspace.
        </p>
      )}
      {signal.dataSensitivity === "high" && (
        <p className={`mt-2 text-xs font-semibold ${signal.haltProcedureBriefed ? "text-emerald-600" : "text-red-600"}`}>
          {signal.haltProcedureBriefed ? "Halt procedure briefed" : "Halt procedure briefing required before action"}
        </p>
      )}
    </div>
  );
}

function ShadowAiSignals() {
  const pendingCount = demoShadowAiSignals.filter(signal => signal.assessmentStatus === "unassessed").length;

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Shadow AI Signals</h2>
        <Badge tone="amber">{pendingCount} pending</Badge>
      </div>
      <p className="mb-4 text-sm text-slate-500">
        Detected unsanctioned tools are routed to a named reviewer with a near-term deadline, then redirected to an approved alternative instead of silently banned or ignored.
      </p>
      <div className="space-y-3">
        {demoShadowAiSignals.map(signal => <ShadowAiSignalRow key={signal.id} signal={signal} />)}
      </div>
    </Card>
  );
}

function AILiteracyReadinessRow({ record }: { record: AILiteracyReadiness }) {
  const owner = findMember(record.ownerMemberId);
  const statusTone = record.status === "current" ? "green" : "amber";
  const statusLabel = record.status === "current" ? "current" : "needs refresh";
  const audienceLabel = record.coveredAudiences.join(" · ").replace("_", " ");
  const refreshLabel = new Date(record.nextRefreshAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const progressColor = record.status === "current" ? "emerald" : "amber";

  return (
    <div className="rounded-2xl border border-slate-100 bg-white/90 p-4 text-sm shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900">{record.targetRoles.join(", ")} coverage</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {audienceLabel} · {record.targetRoles.length} role groups · owner {owner?.fullName || record.ownerMemberId}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {record.riskContext === "high" && <Badge tone="red">high-risk context</Badge>}
          <Badge tone={statusTone}>{statusLabel}</Badge>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex-1"><ProgressBar value={record.completionPercent} color={progressColor} /></div>
        <span className="text-xs font-semibold text-slate-700">{record.completionPercent}%</span>
      </div>
      <p className="mt-1 text-xs text-slate-400">
        Programme coverage · {record.requiredTopics.length} required topics · refresh {refreshLabel} · {record.evidenceArtifactIds.length} evidence record{record.evidenceArtifactIds.length === 1 ? "" : "s"}
      </p>
      {record.openFinding && (
        <p className="mt-2 rounded-xl bg-amber-50 p-2 text-xs leading-5 text-amber-800">
          <span className="font-semibold">Open finding · {record.workflowState.replace("_", " ")}:</span> {record.openFinding}
        </p>
      )}
    </div>
  );
}

function AILiteracyReadinessPanel() {
  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">AI Literacy Readiness</h2>
        <Badge tone="purple">{demoAiLiteracyReadiness.length} coverage records</Badge>
      </div>
      <p className="mb-4 text-sm text-slate-500">
        Role-specific AI guidance is tracked with delivery evidence and refresh ownership. Completion reflects programme coverage, not a competence score.
      </p>
      <div className="space-y-3">
        {demoAiLiteracyReadiness.map(record => <AILiteracyReadinessRow key={record.id} record={record} />)}
      </div>
    </Card>
  );
}

// --- Training modules ---

function TrainingModuleCard({ module }: { module: TrainingModule }) {
  const statusColor = module.completionRate >= 80 ? "emerald" : module.completionRate >= 50 ? "amber" : "red";
  const diffTones = { beginner: "green", intermediate: "blue", advanced: "purple" } as const;
  const owner = findMember(module.maintenanceOwnerMemberId);
  const reviewedLabel = new Date(module.lastReviewedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return (
    <div className="rounded-2xl bg-white/90 p-5 shadow-sm border border-slate-100">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <Badge tone={diffTones[module.difficulty] || "slate"}>{module.difficulty}</Badge>
          {module.contentCurrency === "review_due" && <Badge tone="amber">review due</Badge>}
        </div>
        <span className="text-xs text-slate-400">{module.durationMinutes} min</span>
      </div>
      <h3 className="font-bold text-slate-900 mb-1">{module.title}</h3>
      <p className="text-sm text-slate-500 mb-3">{module.description}</p>
      <p className="mb-3 text-xs text-slate-500">Maintained by {owner?.fullName || module.maintenanceOwnerMemberId} · reviewed {reviewedLabel}</p>
      {module.contentCurrency === "review_due" && module.reviewDueReason && (
        <p className="mb-3 rounded-xl bg-amber-50 p-2 text-xs leading-5 text-amber-800">{module.reviewDueReason}</p>
      )}
      <div className="mb-3 space-y-2 rounded-xl bg-indigo-50/70 p-3 text-xs text-slate-600">
        <p><span className="font-semibold text-indigo-700">Practice lab:</span> {module.practiceScenario}</p>
        <p><span className="font-semibold text-indigo-700">Capability check:</span> {module.capabilityOutcome}</p>
        <p><span className="font-semibold text-indigo-700">Reinforce every {module.reinforcementCadenceDays} days:</span> {module.reinforcementActivity}</p>
        <p><span className="font-semibold text-indigo-700">Critical-thinking checkpoint:</span> {module.criticalThinkingCheckpoint}</p>
        <p><span className="font-semibold text-indigo-700">Independent-judgment drill:</span> {module.independentJudgmentDrill}</p>
        <p><span className="font-semibold text-indigo-700">Reasoning ownership reflection:</span> {module.reasoningOwnershipReflection}</p>
        <p><span className="font-semibold text-indigo-700">Active oversight practice:</span> {module.activeOversightPractice}</p>
      </div>
      <ProgressBar value={module.completionRate} color={statusColor} />
      <div className="flex justify-between mt-2 text-xs text-slate-400">
        <span>{module.completedCount}/{module.enrolledCount} completed</span>
        <span>{module.lessons} lessons</span>
      </div>
    </div>
  );
}

function TrainingModules() {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-900">Training Modules</h2>
        <Badge tone="amber">{demoTrainingModules.length} modules</Badge>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {demoTrainingModules.map(tm => <TrainingModuleCard key={tm.id} module={tm} />)}
      </div>
    </Card>
  );
}

// --- Usage log ---

function UsageLogRow({ log }: { log: UsageLog }) {
  const member = findMember(log.memberId);
  const template = log.promptTemplateId ? demoPromptTemplates.find(pt => pt.id === log.promptTemplateId) : null;
  const channelIcon: Record<string, string> = { chatgpt: "🤖", claude: "🧠", api: "⚡", copilot: "💻" };
  const governanceTone = log.governanceStatus === "approved" ? "green" : "amber";
  const governanceLabel = log.governanceStatus === "approved" ? "ROI eligible" : "Review before ROI";
  return (
    <div className="flex gap-3 items-start py-3 border-b border-slate-100 last:border-b-0">
      <span className="mt-1.5"><StatusDot status={log.feedback} /></span>
      <div className="flex-1">
        <div className="flex justify-between">
          <span className="font-semibold text-sm text-slate-900">{member?.fullName || log.memberId}</span>
          <span className="text-xs text-slate-400">{new Date(log.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
        </div>
        <p className="text-sm text-slate-600 mt-0.5">{log.promptSummary}</p>
        <div className="flex flex-wrap gap-2 mt-1">
          <span className="text-xs text-slate-400">{channelIcon[log.channel] || "?"} {log.channel}</span>
          {template && <Badge tone="slate">{template.title}</Badge>}
          <span className="text-xs text-slate-400">{log.tokensUsed.toLocaleString()} tokens</span>
          <span className="text-xs text-slate-400">{log.estimatedTimeSavedMinutes} min saved</span>
          <Badge tone={governanceTone}>{governanceLabel}</Badge>
        </div>
        {log.governanceReviewReason && (
          <p className="mt-2 rounded-xl bg-amber-50 p-2 text-xs leading-5 text-amber-800">{log.governanceReviewReason}</p>
        )}
      </div>
    </div>
  );
}

function UsageFeed() {
  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-900">Recent Prompt Usage</h2>
        <Badge tone="blue">{demoUsageLogs.length} entries</Badge>
      </div>
      <p className="mb-3 text-sm text-slate-500">
        Review-required usage is visible but excluded from ROI totals until governance clears the workflow.
      </p>
      <div>{demoUsageLogs.map(ul => <UsageLogRow key={ul.id} log={ul} />)}</div>
    </Card>
  );
}

// --- Leaderboard ---

function LeaderboardCard({ member, rank }: { member: TeamMember; rank: number }) {
  const medals = ["🥇", "🥈", "🥉"];
  return (
    <div className="flex items-center gap-4 py-3 border-b border-slate-100 last:border-b-0">
      <div className="w-8 text-center text-lg font-bold text-slate-400">{rank <= 3 ? medals[rank - 1] : `#${rank}`}</div>
      <div className="flex items-center justify-center h-10 w-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex-shrink-0">
        {member.avatarInitials}
      </div>
      <div className="flex-1">
        <div className="font-semibold text-sm text-slate-900">{member.fullName}</div>
        <div className="text-xs text-slate-500">{member.department}</div>
      </div>
      <div className="text-right">
        <div className="font-bold text-slate-800">{member.promptsUsed.toLocaleString()}</div>
        <div className="text-xs text-slate-400">prompts</div>
      </div>
      <div className="text-right">
        <div className="font-bold text-slate-800">{member.adoptionScore}%</div>
        <div className="text-xs text-slate-400">adoption</div>
      </div>
    </div>
  );
}

function TeamLeaderboard() {
  const ranked = [...demoTeamMembers].sort((a, b) => b.promptsUsed - a.promptsUsed);
  return (
    <Card>
      <h2 className="text-lg font-bold text-slate-900 mb-4">Team Leaderboard</h2>
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex">
        <div className="w-8 text-center">#</div>
        <div className="w-10" />
        <div className="flex-1">Member</div>
        <div className="w-20 text-right">Prompts</div>
        <div className="w-20 text-right">Score</div>
      </div>
      <div>{ranked.map((m, i) => <LeaderboardCard key={m.id} member={m} rank={i + 1} />)}</div>
    </Card>
  );
}

// --- Main page ---

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20 px-6 py-8 font-sans text-slate-900 antialiased">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Team AI Training Hub</h1>
        <p className="mt-1 text-sm text-slate-500">Prompt library · adoption tracking · training modules · usage analytics</p>
      </header>

      {/* Stat row */}
      <HeroStats />

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <PromptLibrary />
          <TrainingModules />
          <UsageFeed />
        </div>
        <div className="space-y-6">
          <TeamAdoption />
          <ReadinessReviewQueue />
          <AILiteracyReadinessPanel />
          <RecertificationQueue />
          <ShadowAiSignals />
          <BusinessImpactBenchmarks />
          <TeamLeaderboard />
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-12 text-center text-xs text-slate-400">
        Team AI Training Hub · Portfolio demonstration · All data is fictional · No production keys or network calls
      </footer>
    </div>
  );
}
