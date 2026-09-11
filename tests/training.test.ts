import { describe, it, expect } from "vitest";
import {
  demoTeamMembers,
  demoPromptTemplates,
  demoTrainingModules,
  demoUsageLogs,
  demoCapabilityChecks,
  demoAdoptionMetrics,
  demoPrePostBenchmarks,
  demoShadowAiSignals,
  demoAiLiteracyReadiness,
  demoTrainingRecordArtifacts
} from "@/lib/demo-data";

describe("Team AI Training Hub — demo data integrity", () => {
  it("has exactly 6 team members", () => {
    expect(demoTeamMembers.length).toBe(6);
  });

  it("has exactly 8 prompt templates", () => {
    expect(demoPromptTemplates.length).toBe(8);
  });

  it("has exactly 5 training modules", () => {
    expect(demoTrainingModules.length).toBe(5);
  });

  it("every prompt template references a valid creator", () => {
    const memberIds = new Set(demoTeamMembers.map(m => m.id));
    for (const pt of demoPromptTemplates) {
      expect(memberIds.has(pt.createdBy), `Template ${pt.id} has unknown creator ${pt.createdBy}`).toBe(true);
    }
  });

  it("every usage log references a valid team member", () => {
    const memberIds = new Set(demoTeamMembers.map(m => m.id));
    for (const log of demoUsageLogs) {
      expect(memberIds.has(log.memberId), `Usage log ${log.id} references unknown member ${log.memberId}`).toBe(true);
    }
  });

  it("usage logs with template references point to valid templates", () => {
    const templateIds = new Set(demoPromptTemplates.map(pt => pt.id));
    for (const log of demoUsageLogs) {
      if (log.promptTemplateId) {
        expect(templateIds.has(log.promptTemplateId), `Usage log ${log.id} references unknown template ${log.promptTemplateId}`).toBe(true);
      }
    }
  });

  it("tracks realistic time saved estimates against manual baselines", () => {
    let totalManualMinutes = 0;
    let totalSavedMinutes = 0;

    for (const log of demoUsageLogs) {
      expect(log.manualTimeEstimateMinutes, `${log.id} manual baseline missing`).toBeGreaterThan(0);
      expect(log.estimatedTimeSavedMinutes, `${log.id} saved estimate missing`).toBeGreaterThan(0);
      expect(
        log.estimatedTimeSavedMinutes,
        `${log.id} saves more time than the manual baseline`
      ).toBeLessThan(log.manualTimeEstimateMinutes);

      totalManualMinutes += log.manualTimeEstimateMinutes;
      totalSavedMinutes += log.estimatedTimeSavedMinutes;
    }

    expect(totalSavedMinutes).toBeGreaterThan(300);
    expect(totalSavedMinutes).toBeLessThan(totalManualMinutes);
  });

  it("keeps governance-review usage out of ROI credit", () => {
    const reviewRequired = demoUsageLogs.filter(log => log.governanceStatus === "needs_review");
    const eligibleSavedMinutes = demoUsageLogs
      .filter(log => log.roiEligible)
      .reduce((sum, log) => sum + log.estimatedTimeSavedMinutes, 0);
    const allSavedMinutes = demoUsageLogs.reduce((sum, log) => sum + log.estimatedTimeSavedMinutes, 0);

    expect(reviewRequired.length).toBeGreaterThan(0);
    expect(eligibleSavedMinutes).toBeLessThan(allSavedMinutes);

    for (const log of demoUsageLogs) {
      if (log.governanceStatus === "needs_review") {
        expect(log.roiEligible, `${log.id} should not count toward ROI before governance review`).toBe(false);
        expect(log.governanceReviewReason?.trim().length ?? 0, `${log.id} needs a review reason`).toBeGreaterThan(50);
      } else {
        expect(log.roiEligible, `${log.id} should count only after approval`).toBe(true);
        expect(log.governanceReviewReason, `${log.id} should not carry a review reason`).toBeNull();
      }
    }

    const boardSummary = demoUsageLogs.find(log => log.id === "ul_008");
    expect(boardSummary?.governanceStatus).toBe("needs_review");
    expect(boardSummary?.roiEligible).toBe(false);
  });

  it("tracks pre/post business benchmarks with defensible improvement deltas", () => {
    const memberIds = new Set(demoTeamMembers.map(member => member.id));
    const moduleIds = new Set(demoTrainingModules.map(module => module.id));

    expect(demoPrePostBenchmarks.length).toBeGreaterThanOrEqual(3);
    expect(demoPrePostBenchmarks.some(benchmark => benchmark.direction === "higher_is_better")).toBe(true);
    expect(demoPrePostBenchmarks.some(benchmark => benchmark.direction === "lower_is_better")).toBe(true);

    for (const benchmark of demoPrePostBenchmarks) {
      expect(memberIds.has(benchmark.ownerMemberId), `${benchmark.id} has unknown owner`).toBe(true);
      expect(benchmark.relatedModuleIds.length, `${benchmark.id} needs a training-module link`).toBeGreaterThan(0);
      for (const moduleId of benchmark.relatedModuleIds) {
        expect(moduleIds.has(moduleId), `${benchmark.id} references unknown module ${moduleId}`).toBe(true);
      }

      expect(benchmark.baselineValue, `${benchmark.id} missing baseline value`).toBeGreaterThan(0);
      expect(benchmark.postTrainingValue, `${benchmark.id} missing post-training value`).toBeGreaterThan(0);
      expect(new Date(benchmark.measuredAfter).getTime(), `${benchmark.id} measuredAfter must follow measuredBefore`).toBeGreaterThan(new Date(benchmark.measuredBefore).getTime());

      const improvementRate = benchmark.direction === "lower_is_better"
        ? (benchmark.baselineValue - benchmark.postTrainingValue) / benchmark.baselineValue
        : (benchmark.postTrainingValue - benchmark.baselineValue) / benchmark.baselineValue;

      expect(improvementRate, `${benchmark.id} should improve after training`).toBeGreaterThan(0.10);
      expect(improvementRate, `${benchmark.id} improvement is too aggressive for demo data`).toBeLessThan(0.60);
    }
  });

  it("adoption scores are between 0 and 100", () => {
    for (const member of demoTeamMembers) {
      expect(member.adoptionScore).toBeGreaterThanOrEqual(0);
      expect(member.adoptionScore).toBeLessThanOrEqual(100);
    }
  });

  it("tracks role-based adoption gaps against benchmarks", () => {
    const gaps = demoTeamMembers.map(member => ({
      id: member.id,
      gap: member.adoptionScore - member.roleBenchmark,
    }));

    for (const member of demoTeamMembers) {
      expect(member.roleBenchmark, `${member.fullName} has an unrealistic benchmark`).toBeGreaterThanOrEqual(60);
      expect(member.roleBenchmark, `${member.fullName} has an unrealistic benchmark`).toBeLessThanOrEqual(95);
    }

    expect(gaps.some(({ gap }) => gap < 0)).toBe(true);
    expect(gaps.some(({ gap }) => gap >= 0)).toBe(true);
    expect(gaps.find(({ id }) => id === "mem_006")?.gap).toBeLessThan(0);
  });

  it("assigns accountable peer coaching to every member below their role benchmark", () => {
    const memberById = new Map(demoTeamMembers.map(member => [member.id, member]));
    const belowBenchmark = demoTeamMembers.filter(member => member.adoptionScore < member.roleBenchmark);

    expect(belowBenchmark.length).toBeGreaterThan(0);

    for (const member of belowBenchmark) {
      const coach = member.adoptionCoachMemberId
        ? memberById.get(member.adoptionCoachMemberId)
        : undefined;

      expect(coach, `${member.fullName} needs a valid peer coach`).toBeDefined();
      expect(coach?.id, `${member.fullName} cannot coach themself`).not.toBe(member.id);
      expect(coach?.adoptionScore, `${member.fullName}'s coach should model target-level adoption`).toBeGreaterThanOrEqual(coach?.roleBenchmark ?? 101);
      expect(member.nextCoachingAt, `${member.fullName} needs a scheduled coaching session`).toBeTruthy();
      expect(Number.isNaN(new Date(member.nextCoachingAt ?? "").getTime()), `${member.fullName} has an invalid coaching date`).toBe(false);
      expect(member.coachingFocus?.trim().length ?? 0, `${member.fullName} needs a concrete coaching focus`).toBeGreaterThan(80);
    }

    for (const member of demoTeamMembers.filter(member => member.adoptionScore >= member.roleBenchmark)) {
      expect(member.adoptionCoachMemberId, `${member.fullName} should not be in the coaching queue`).toBeNull();
      expect(member.nextCoachingAt, `${member.fullName} should not have a coaching deadline`).toBeNull();
      expect(member.coachingFocus, `${member.fullName} should not have a coaching intervention`).toBeNull();
    }
  });

  it("pairs below-benchmark coaching with concrete manager support", () => {
    const belowBenchmark = demoTeamMembers.filter(member => member.adoptionScore < member.roleBenchmark);

    for (const member of belowBenchmark) {
      expect(member.managerSupportOwner?.trim().length ?? 0, `${member.fullName} needs a named manager sponsor`).toBeGreaterThan(5);
      expect(member.managerCheckInAt, `${member.fullName} needs a manager follow-up`).toBeTruthy();
      expect(member.managerSupportAction?.trim().length ?? 0, `${member.fullName} needs a concrete manager action`).toBeGreaterThan(80);
      expect(member.managerSupportAction?.toLowerCase() ?? "", `${member.fullName} support must connect to daily work`).toMatch(/workflow|practice|review|sandbox/);

      const coachingTime = new Date(member.nextCoachingAt ?? "").getTime();
      const checkInTime = new Date(member.managerCheckInAt ?? "").getTime();
      expect(checkInTime, `${member.fullName} manager follow-up should happen after peer coaching`).toBeGreaterThan(coachingTime);
    }

    for (const member of demoTeamMembers.filter(member => member.adoptionScore >= member.roleBenchmark)) {
      expect(member.managerSupportOwner, `${member.fullName} should not need a manager intervention`).toBeNull();
      expect(member.managerCheckInAt, `${member.fullName} should not have a manager follow-up`).toBeNull();
      expect(member.managerSupportAction, `${member.fullName} should not have a manager support action`).toBeNull();
    }
  });

  it("schedules evidence-based workflow transfer validation after manager support", () => {
    const belowBenchmark = demoTeamMembers.filter(member => member.adoptionScore < member.roleBenchmark);

    for (const member of belowBenchmark) {
      expect(member.workflowTransferReviewer?.trim().length ?? 0, `${member.fullName} needs a named transfer reviewer`).toBeGreaterThan(5);
      expect(member.workflowTransferReviewAt, `${member.fullName} needs a workflow transfer review`).toBeTruthy();
      expect(member.workflowTransferSuccessCriteria?.trim().length ?? 0, `${member.fullName} needs observable transfer criteria`).toBeGreaterThan(100);
      expect(member.workflowTransferSuccessCriteria?.toLowerCase() ?? "", `${member.fullName} transfer criteria must test work, not attendance`).toMatch(/workflow/);

      const managerCheckInTime = new Date(member.managerCheckInAt ?? "").getTime();
      const transferReviewTime = new Date(member.workflowTransferReviewAt ?? "").getTime();
      expect(transferReviewTime, `${member.fullName} transfer review should follow manager support`).toBeGreaterThan(managerCheckInTime);
    }

    for (const member of demoTeamMembers.filter(member => member.adoptionScore >= member.roleBenchmark)) {
      expect(member.workflowTransferReviewer, `${member.fullName} should not need transfer review`).toBeNull();
      expect(member.workflowTransferReviewAt, `${member.fullName} should not have a transfer-review deadline`).toBeNull();
      expect(member.workflowTransferSuccessCriteria, `${member.fullName} should not have transfer-review criteria`).toBeNull();
    }
  });

  it("training completion counts do not exceed total modules", () => {
    for (const member of demoTeamMembers) {
      expect(member.trainingCompleted).toBeLessThanOrEqual(member.totalModules);
    }
  });

  it("prompt template ratings are between 1 and 5", () => {
    for (const pt of demoPromptTemplates) {
      expect(pt.averageRating).toBeGreaterThanOrEqual(1);
      expect(pt.averageRating).toBeLessThanOrEqual(5);
    }
  });

  it("adoption metrics summary values are sensible", () => {
    expect(demoAdoptionMetrics.totalTeamMembers).toBe(6);
    expect(demoAdoptionMetrics.averageAdoptionScore).toBeGreaterThan(0);
    expect(demoAdoptionMetrics.averageAdoptionScore).toBeLessThanOrEqual(100);
    expect(demoAdoptionMetrics.overallTrainingCompletion).toBeGreaterThan(0);
    expect(demoAdoptionMetrics.overallTrainingCompletion).toBeLessThanOrEqual(100);
    expect(demoAdoptionMetrics.totalPromptsUsed).toBeGreaterThan(0);
    expect(demoAdoptionMetrics.totalPromptTemplates).toBe(8);
    expect(demoAdoptionMetrics.totalCapabilityChecks).toBe(15);
    expect(demoAdoptionMetrics.totalCapabilityChecksPassed).toBe(8);
    expect(demoAdoptionMetrics.totalCapabilityChecksPassed).toBeLessThanOrEqual(demoAdoptionMetrics.totalCapabilityChecks);
  });

  it("training module completion rates are between 0 and 100", () => {
    for (const tm of demoTrainingModules) {
      expect(tm.completionRate).toBeGreaterThanOrEqual(0);
      expect(tm.completionRate).toBeLessThanOrEqual(100);
    }
  });

  it('keeps stale training modules out of the current learning path until revalidated', () => {
    const memberIds = new Set(demoTeamMembers.map(member => member.id));
    const reviewDue = demoTrainingModules.filter(trainingModule => trainingModule.contentCurrency === 'review_due');
    const current = demoTrainingModules.filter(trainingModule => trainingModule.contentCurrency === 'current');

    expect(reviewDue.length, 'fixture must include stale modules so the refresh queue is not vacuous').toBeGreaterThan(0);
    expect(current.length, 'fixture must include current modules').toBeGreaterThan(0);

    for (const trainingModule of demoTrainingModules) {
      const reviewedAt = new Date(trainingModule.lastReviewedAt).getTime();
      expect(memberIds.has(trainingModule.maintenanceOwnerMemberId), `${trainingModule.id} has an unknown maintenance owner`).toBe(true);
      expect(Number.isNaN(reviewedAt), `${trainingModule.id} has an invalid lastReviewedAt`).toBe(false);

      if (trainingModule.contentCurrency === 'review_due') {
        expect(trainingModule.reviewDueReason?.trim().length ?? 0, `${trainingModule.id} needs a substantial review-due reason`).toBeGreaterThan(50);
        expect(trainingModule.reviewDueReason?.toLowerCase() ?? '', `${trainingModule.id} reason must name the change that triggered review`).toMatch(/model|update|drift|policy/);
      } else {
        expect(trainingModule.reviewDueReason, `${trainingModule.id} is current and should not carry a review-due reason`).toBeNull();
      }
    }

    const latestCurrentReview = Math.max(...current.map(trainingModule => new Date(trainingModule.lastReviewedAt).getTime()));
    for (const trainingModule of reviewDue) {
      expect(new Date(trainingModule.lastReviewedAt).getTime(), `${trainingModule.id} marked review_due should predate current modules`).toBeLessThan(latestCurrentReview);
    }
  });

  it("training modules include hands-on practice and capability checks", () => {
    for (const tm of demoTrainingModules) {
      expect(tm.practiceScenario.trim().length, `${tm.id} is missing a practice lab`).toBeGreaterThan(40);
      expect(tm.capabilityOutcome.trim().length, `${tm.id} is missing a capability outcome`).toBeGreaterThan(40);
      expect(`${tm.practiceScenario} ${tm.capabilityOutcome}`.toLowerCase()).toMatch(/workflow|role|review|safe|judgment|decision|approval|compliance/);
    }
  });

  it("schedules concrete reinforcement so training is not a one-time event", () => {
    for (const tm of demoTrainingModules) {
      expect(tm.reinforcementCadenceDays, `${tm.id} reinforcement is too frequent`).toBeGreaterThanOrEqual(14);
      expect(tm.reinforcementCadenceDays, `${tm.id} reinforcement is too infrequent`).toBeLessThanOrEqual(30);
      expect(tm.reinforcementActivity.trim().length, `${tm.id} needs a concrete reinforcement activity`).toBeGreaterThan(80);
      expect(tm.reinforcementActivity.toLowerCase(), `${tm.id} reinforcement is not applied practice`).toMatch(/repeat|re-run|audit|retake|review/);
    }
  });

  it("builds critical-thinking checkpoints into every training module", () => {
    for (const tm of demoTrainingModules) {
      expect(tm.criticalThinkingCheckpoint.trim().length, `${tm.id} needs a substantial reliance check`).toBeGreaterThan(100);
      expect(tm.criticalThinkingCheckpoint.toLowerCase(), `${tm.id} must require verification or challenge`).toMatch(/verify|challenge|evidence/);
      expect(tm.criticalThinkingCheckpoint.toLowerCase(), `${tm.id} must define when not to trust the output`).toMatch(/reject|not be trusted|unsupported|escalate|approval/);
    }
  });

  it("requires an independent judgment before learners see AI advice", () => {
    for (const tm of demoTrainingModules) {
      const drill = tm.independentJudgmentDrill.toLowerCase();

      expect(tm.independentJudgmentDrill.trim().length, `${tm.id} needs a substantial human-first drill`).toBeGreaterThan(130);
      expect(drill, `${tm.id} must capture a decision before AI advice`).toMatch(/before (viewing|opening|seeing)|without ai/);
      expect(drill, `${tm.id} must compare human and AI judgments`).toMatch(/compare/);
      expect(drill, `${tm.id} must require an evidence-based final decision`).toMatch(/revise|reject|kept|unchanged|escalate/);
    }
  });

  it("makes learners reflect on confidence and ownership after AI-assisted work", () => {
    for (const tm of demoTrainingModules) {
      const reflection = tm.reasoningOwnershipReflection.toLowerCase();

      expect(tm.reasoningOwnershipReflection.trim().length, `${tm.id} needs a substantial ownership reflection`).toBeGreaterThan(130);
      expect(reflection, `${tm.id} must preserve accountable human reasoning`).toMatch(/reasoning remains yours|analysis you still own|judgments remain yours|claims you personally own|judgment remains yours/);
      expect(reflection, `${tm.id} must make confidence observable`).toMatch(/rate (your )?confidence/);
      expect(reflection, `${tm.id} must expose speed-versus-depth trade-offs`).toMatch(/speed|faster generation|saved time/);
      expect(reflection, `${tm.id} must protect depth of thought or review`).toMatch(/depth|deeper source review/);
    }
  });

  it("makes active oversight observable before module evidence is trusted", () => {
    for (const tm of demoTrainingModules) {
      const oversight = tm.activeOversightPractice;

      expect(oversight.trim().length, `${tm.id} needs a substantial active-oversight practice`).toBeGreaterThan(100);
      expect(oversight.toLowerCase(), `${tm.id} must name a peer or accountable reviewer`).toMatch(/peer|reviewer|compliance|data-safety/);
      expect(oversight.toLowerCase(), `${tm.id} must allow intervention before trust`).toMatch(/challenge|pause|stop|block|intervene/);
      expect(oversight.toLowerCase(), `${tm.id} must anchor the intervention in evidence`).toMatch(/evidence|source|policy/);
    }
  });

  it("adoption velocity shows positive week-over-week and month-over-month growth", () => {
    expect(demoAdoptionMetrics.previousWeekPrompts).toBeGreaterThan(0);
    expect(demoAdoptionMetrics.previousMonthPrompts).toBeGreaterThan(0);
    expect(demoAdoptionMetrics.promptsThisWeek).toBeGreaterThan(demoAdoptionMetrics.previousWeekPrompts);
    expect(demoAdoptionMetrics.promptsThisMonth).toBeGreaterThan(demoAdoptionMetrics.previousMonthPrompts);
    // Week-over-week growth should be between 5% and 50% for a healthy adoption trajectory
    const wowGrowth = (demoAdoptionMetrics.promptsThisWeek - demoAdoptionMetrics.previousWeekPrompts) / demoAdoptionMetrics.previousWeekPrompts;
    expect(wowGrowth).toBeGreaterThan(0.05);
    expect(wowGrowth).toBeLessThan(0.50);
    // Month-over-month growth should also be positive and in a realistic range
    const momGrowth = (demoAdoptionMetrics.promptsThisMonth - demoAdoptionMetrics.previousMonthPrompts) / demoAdoptionMetrics.previousMonthPrompts;
    expect(momGrowth).toBeGreaterThan(0.05);
    expect(momGrowth).toBeLessThan(0.50);
  });

  it("reports defensible cost-efficiency so training ROI is measurable", () => {
    const { trainingProgramCostEstimate, costPerHourSaved } = demoAdoptionMetrics;
    expect(trainingProgramCostEstimate, "training program cost must be positive").toBeGreaterThan(0);
    expect(costPerHourSaved, "cost per hour saved must be positive").toBeGreaterThan(0);

    // Enterprise AI training cost-per-hour-saved benchmarks fall in the $15–$25 range
    // (Exceeds AI 2025 research: $15–25 cost per hour saved for mature programs)
    expect(costPerHourSaved, "cost per hour saved within industry benchmark range").toBeGreaterThanOrEqual(15);
    expect(costPerHourSaved, "cost per hour saved within industry benchmark range").toBeLessThanOrEqual(25);

    // Verify internal consistency: costPerHourSaved ≈ cost / eligibleHoursSaved
    const eligibleMinutesSaved = demoUsageLogs
      .filter(log => log.roiEligible)
      .reduce((sum, log) => sum + log.estimatedTimeSavedMinutes, 0);
    const eligibleHoursSaved = eligibleMinutesSaved / 60;
    const impliedCostPerHour = trainingProgramCostEstimate / eligibleHoursSaved;
    expect(costPerHourSaved, "cost per hour must be consistent with training cost and eligible time saved").toBe(Math.round(impliedCostPerHour));
  });

  it("assigns every prompt template a named maintenance owner", () => {
    const memberIds = new Set(demoTeamMembers.map(m => m.id));
    for (const pt of demoPromptTemplates) {
      expect(memberIds.has(pt.maintenanceOwnerMemberId), `Template ${pt.id} has unknown maintenance owner ${pt.maintenanceOwnerMemberId}`).toBe(true);
    }
  });

  it("records a valid last-review date for every prompt template", () => {
    for (const pt of demoPromptTemplates) {
      const reviewed = new Date(pt.lastReviewedAt).getTime();
      const created = new Date(pt.createdAt).getTime();
      expect(Number.isNaN(reviewed), `Template ${pt.id} has an invalid lastReviewedAt`).toBe(false);
      expect(reviewed, `Template ${pt.id} was reviewed before it was created`).toBeGreaterThanOrEqual(created);
    }
  });

  it("keeps review-due templates out of the trusted set until content is revalidated", () => {
    const reviewDue = demoPromptTemplates.filter(pt => pt.contentCurrency === "review_due");
    const current = demoPromptTemplates.filter(pt => pt.contentCurrency === "current");

    expect(reviewDue.length, "fixture must include stale templates so the review queue is not vacuous").toBeGreaterThan(0);
    expect(current.length, "fixture must include recently reviewed templates").toBeGreaterThan(0);

    for (const pt of reviewDue) {
      expect(pt.reviewDueReason?.trim().length ?? 0, `Template ${pt.id} needs a substantial review-due reason`).toBeGreaterThan(50);
      expect(pt.reviewDueReason?.toLowerCase() ?? "", `Template ${pt.id} reason must name what changed`).toMatch(/update|drift|changed|pre-update/);
    }

    for (const pt of current) {
      expect(pt.reviewDueReason, `Template ${pt.id} is current and should not carry a review-due reason`).toBeNull();
    }

    // Every review-due template must be older than the most recent current template.
    const latestCurrentReview = Math.max(...current.map(pt => new Date(pt.lastReviewedAt).getTime()));
    for (const pt of reviewDue) {
      expect(
        new Date(pt.lastReviewedAt).getTime(),
        `Template ${pt.id} marked review_due should predate recently reviewed templates`
      ).toBeLessThan(latestCurrentReview);
    }
  });

  it('reports manager-support coverage for the adoption gap', () => {
    const supportedMembers = demoTeamMembers.filter(member =>
      Boolean(member.managerSupportOwner && member.managerCheckInAt && member.managerSupportAction)
    );

    expect(supportedMembers.length, 'fixture must include manager-backed interventions').toBeGreaterThan(0);
    expect(supportedMembers.length, 'coverage should leave an observable support gap').toBeLessThan(demoTeamMembers.length);
    expect(demoAdoptionMetrics.managerSupportCoveragePercent).toBe(
      Math.round((supportedMembers.length / demoTeamMembers.length) * 100)
    );
  });

  it('targets manager support at members below their role benchmark', () => {
    const supportedMembers = demoTeamMembers.filter(member =>
      Boolean(member.managerSupportOwner && member.managerCheckInAt && member.managerSupportAction)
    );

    for (const member of supportedMembers) {
      expect(member.adoptionScore, `${member.id} has support but is not below the role benchmark`).toBeLessThan(member.roleBenchmark);
      expect(member.managerSupportAction?.toLowerCase(), `${member.id} support action should name applied practice`).toMatch(/workflow|practice|review|sandbox|workspace/);
    }
  });

  it('schedules workflow transfer review after manager support', () => {
    const supportedMembers = demoTeamMembers.filter(member =>
      Boolean(member.managerSupportOwner && member.managerCheckInAt && member.managerSupportAction)
    );

    for (const member of supportedMembers) {
      const checkIn = new Date(member.managerCheckInAt ?? '').getTime();
      const transferReview = new Date(member.workflowTransferReviewAt ?? '').getTime();

      expect(Number.isNaN(checkIn), `${member.id} has an invalid manager check-in date`).toBe(false);
      expect(Number.isNaN(transferReview), `${member.id} has an invalid workflow transfer review date`).toBe(false);
      expect(transferReview, `${member.id} workflow review must follow manager support`).toBeGreaterThan(checkIn);
      expect(member.workflowTransferSuccessCriteria?.trim().length ?? 0, `${member.id} needs measurable transfer criteria`).toBeGreaterThan(80);
    }
  });
});

describe("Team AI Training Hub — post-training capability checks", () => {
  const memberIds = new Set(demoTeamMembers.map(m => m.id));
  const moduleIds = new Set(demoTrainingModules.map(m => m.id));

  it("every capability check references a valid member and module", () => {
    for (const cc of demoCapabilityChecks) {
      expect(memberIds.has(cc.memberId), `${cc.id} has unknown member ${cc.memberId}`).toBe(true);
      expect(moduleIds.has(cc.moduleId), `${cc.id} has unknown module ${cc.moduleId}`).toBe(true);
    }
  });

  it("passed checks carry non-null attemptedAt and assessorNotes, and independentApplication is true", () => {
    for (const cc of demoCapabilityChecks) {
      if (cc.status === "passed") {
        expect(cc.attemptedAt, `${cc.id} passed but has null attemptedAt`).toBeTruthy();
        expect(cc.assessorNotes, `${cc.id} passed but has null assessorNotes`).toBeTruthy();
        expect(cc.independentApplication, `${cc.id} passed but independentApplication is false`).toBe(true);
      }
    }
  });

  it("pending checks have null attemptedAt and assessorNotes", () => {
    for (const cc of demoCapabilityChecks) {
      if (cc.status === "pending") {
        expect(cc.attemptedAt, `${cc.id} is pending but has non-null attemptedAt`).toBeNull();
        expect(cc.assessorNotes, `${cc.id} is pending but has non-null assessorNotes`).toBeNull();
      }
    }
  });

  it("needs_review checks have non-null attemptedAt and assessorNotes", () => {
    for (const cc of demoCapabilityChecks) {
      if (cc.status === "needs_review") {
        expect(cc.attemptedAt, `${cc.id} needs_review but has null attemptedAt`).toBeTruthy();
        expect(cc.assessorNotes, `${cc.id} needs_review but has null assessorNotes`).toBeTruthy();
        expect(cc.independentApplication, `${cc.id} needs_review but independentApplication is true`).toBe(false);
      }
    }
  });

  it("needs-review capability checks have accountable remediation plans", () => {
    const needsReview = demoCapabilityChecks.filter(cc => cc.status === "needs_review");
    expect(needsReview.length).toBeGreaterThan(0);

    for (const cc of needsReview) {
      const ownerId = cc.reviewOwnerMemberId ?? "";
      const dueAt = cc.reviewDueAt ?? "";
      const attemptedAt = cc.attemptedAt ?? "";

      expect(memberIds.has(ownerId), `${cc.id} has no valid remediation owner`).toBe(true);
      expect(dueAt, `${cc.id} has no remediation due date`).toBeTruthy();
      expect(cc.remediationPlan?.trim().length ?? 0, `${cc.id} remediation plan is too thin`).toBeGreaterThan(80);

      const dueTime = new Date(dueAt).getTime();
      const attemptedTime = new Date(attemptedAt).getTime();
      const daysToReview = (dueTime - attemptedTime) / (1000 * 60 * 60 * 24);

      expect(dueTime, `${cc.id} remediation due date must follow the failed check`).toBeGreaterThan(attemptedTime);
      expect(daysToReview, `${cc.id} remediation due date is not near-term`).toBeLessThanOrEqual(14);
    }
  });

  it("high-adoption members have at least one passed capability check", () => {
    const highAdopters = demoTeamMembers.filter(m => m.adoptionScore >= 85);
    expect(highAdopters.length).toBeGreaterThan(0);
    for (const member of highAdopters) {
      const passed = demoCapabilityChecks.filter(cc => cc.memberId === member.id && cc.status === "passed");
      expect(passed.length, `${member.fullName} has adoption score ${member.adoptionScore} but zero passed capability checks`).toBeGreaterThan(0);
    }
  });

  it("every training module has at least one capability check", () => {
    for (const tm of demoTrainingModules) {
      const checks = demoCapabilityChecks.filter(cc => cc.moduleId === tm.id);
      expect(checks.length, `${tm.id} has no capability checks`).toBeGreaterThan(0);
    }
  });

  it("capability check pass rate is below training completion rate, showing the skills-transfer gap", () => {
    // Training completion says 67% of modules done, but only 53% of capability checks passed
    const passRate = demoAdoptionMetrics.totalCapabilityChecksPassed / demoAdoptionMetrics.totalCapabilityChecks;
    const trainingRate = demoAdoptionMetrics.overallTrainingCompletion / 100;
    expect(passRate).toBeLessThan(trainingRate);
  });

  it("every capability check scenario describes a task the learner performed independently", () => {
    for (const cc of demoCapabilityChecks) {
      expect(cc.scenario.trim().length, `${cc.id} scenario is too short`).toBeGreaterThan(60);
    }
  });

  it("does not treat a passed capability check as permanent evidence once the underlying model changes", () => {
    const memberIdsLocal = new Set(demoTeamMembers.map(m => m.id));
    const recertRequired = demoCapabilityChecks.filter(cc => Boolean(cc.recertificationDueAt));

    expect(recertRequired.length, "fixture must include at least one check flagged for recertification").toBeGreaterThan(0);

    for (const cc of recertRequired) {
      expect(cc.status, `${cc.id} must have originally passed before recertification applies`).toBe("passed");
      expect(memberIdsLocal.has(cc.memberId), `${cc.id} recertification references unknown member ${cc.memberId}`).toBe(true);

      const reason = cc.recertificationReason ?? "";
      expect(reason.trim().length, `${cc.id} needs a substantial recertification reason`).toBeGreaterThan(80);
      expect(reason.toLowerCase(), `${cc.id} reason must name what changed`).toMatch(/model|update|behavior|output/);

      const attemptedTime = new Date(cc.attemptedAt ?? "").getTime();
      const dueTime = new Date(cc.recertificationDueAt ?? "").getTime();
      expect(Number.isNaN(dueTime), `${cc.id} has an invalid recertification due date`).toBe(false);
      expect(dueTime, `${cc.id} recertification deadline must follow the original passed attempt`).toBeGreaterThan(attemptedTime);
    }

    // Checks with no recertification flag must not carry a dangling recertification reason.
    for (const cc of demoCapabilityChecks) {
      if (!cc.recertificationDueAt) {
        expect(cc.recertificationReason, `${cc.id} has a recertification reason but no due date`).toBeUndefined();
      }
    }
  });
});

describe("Team AI Training Hub — shadow AI signal governance", () => {
  const memberIds = new Set(demoTeamMembers.map(m => m.id));

  it("routes every detected unsanctioned tool to a named independent reviewer with a near-term deadline", () => {
    expect(demoShadowAiSignals.length).toBeGreaterThanOrEqual(3);

    for (const signal of demoShadowAiSignals) {
      expect(memberIds.has(signal.memberId), `${signal.id} references unknown member ${signal.memberId}`).toBe(true);
      expect(memberIds.has(signal.reviewerMemberId), `${signal.id} has unknown reviewer ${signal.reviewerMemberId}`).toBe(true);
      expect(signal.reviewerMemberId, `${signal.id} reviewer must be independent of the reporter`).not.toBe(signal.memberId);
      expect(signal.toolName.trim().length, `${signal.id} needs a tool name`).toBeGreaterThan(3);
      expect(signal.observedUse.trim().length, `${signal.id} needs a concrete observed-use description`).toBeGreaterThan(60);

      const detectedTime = new Date(signal.detectedAt).getTime();
      const dueTime = new Date(signal.reviewDueAt).getTime();
      const daysToReview = (dueTime - detectedTime) / (1000 * 60 * 60 * 24);

      expect(Number.isNaN(detectedTime), `${signal.id} has an invalid detection date`).toBe(false);
      expect(dueTime, `${signal.id} review deadline must follow detection`).toBeGreaterThan(detectedTime);
      expect(daysToReview, `${signal.id} review deadline is not near-term`).toBeLessThanOrEqual(14);
    }
  });

  it("never treats an unassessed tool as approved or routes it without review", () => {
    const unassessed = demoShadowAiSignals.filter(signal => signal.assessmentStatus === "unassessed");
    expect(unassessed.length, "fixture must include a pending assessment so the review queue is not vacuous").toBeGreaterThan(0);

    for (const signal of unassessed) {
      expect(signal.approvedAlternativeTool, `${signal.id} cannot name an approved alternative before assessment`).toBeNull();
      expect(signal.reviewDueAt, `${signal.id} must stay visibly routed to review`).toBeTruthy();
    }
  });

  it("names an approved alternative before redirecting staff away from an unsanctioned tool", () => {
    const redirected = demoShadowAiSignals.filter(
      signal => signal.assessmentStatus === "approved_alternative_offered" || signal.assessmentStatus === "approved"
    );
    expect(redirected.length, "fixture must include a redirected signal so the alternative path is not vacuous").toBeGreaterThan(0);

    for (const signal of redirected) {
      expect(signal.approvedAlternativeTool?.trim().length ?? 0, `${signal.id} needs a named approved alternative`).toBeGreaterThan(20);
      expect(signal.approvedAlternativeTool?.toLowerCase() ?? "", `${signal.id} alternative must be an approved workspace, not a ban`).toContain("approved");
    }
  });

  it("briefs the halt procedure before acting on high-sensitivity shadow AI signals", () => {
    const highSensitivityActedOn = demoShadowAiSignals.filter(
      signal => signal.dataSensitivity === "high" && signal.assessmentStatus !== "unassessed"
    );
    expect(highSensitivityActedOn.length, "fixture must include an acted-on high-sensitivity signal").toBeGreaterThan(0);

    for (const signal of highSensitivityActedOn) {
      expect(signal.haltProcedureBriefed, `${signal.id} cannot be acted on until staff know how to halt the tool mid-incident`).toBe(true);
    }
  });

  it("tracks adoption velocity (week-over-week) to measure capability liquidity", () => {
    expect(demoAdoptionMetrics.adoptionVelocityWoW, "adoption velocity must be a measurable percentage change").toBeGreaterThan(0);
    expect(demoAdoptionMetrics.adoptionVelocityWoW, "adoption velocity should be realistic (not exceeding 50% WoW)").toBeLessThan(50);
    expect(["accelerating", "stable", "declining"]).toContain(demoAdoptionMetrics.adoptionVelocityDirection);
  });

  it("measures members meeting or exceeding role benchmarks to assess capability alignment", () => {
    expect(demoAdoptionMetrics.memberCountAboveRoleBenchmark, "at least some members should meet role benchmarks").toBeGreaterThan(0);
    expect(demoAdoptionMetrics.memberCountAboveRoleBenchmark, "member count must not exceed total team size").toBeLessThanOrEqual(demoAdoptionMetrics.totalTeamMembers);

    const actualCountAboveBenchmark = demoTeamMembers.filter(member => member.adoptionScore >= member.roleBenchmark).length;
    expect(demoAdoptionMetrics.memberCountAboveRoleBenchmark, "metric count must match actual data").toBe(actualCountAboveBenchmark);
  });
});

describe('Team AI Training Hub — role-specific AI literacy readiness', () => {
  const memberIds = new Set(demoTeamMembers.map(member => member.id));
  const artifactIds = new Set(demoTrainingRecordArtifacts.map(artifact => artifact.id));

  it('keeps literacy coverage role-specific, dated, bounded, and evidence-backed', () => {
    expect(demoAiLiteracyReadiness.length).toBeGreaterThanOrEqual(3);
    expect(new Set(demoAiLiteracyReadiness.flatMap(record => record.coveredAudiences))).toEqual(
      new Set(['employees', 'contractors', 'service_providers'])
    );

    for (const artifact of demoTrainingRecordArtifacts) {
      expect(artifact.artifactType).toBe('training_record');
      expect(Number.isNaN(new Date(artifact.recordedAt).getTime()), `${artifact.id} has an invalid recordedAt`).toBe(false);
    }

    for (const record of demoAiLiteracyReadiness) {
      expect(memberIds.has(record.ownerMemberId), `${record.id} has an unknown accountable owner`).toBe(true);
      expect(record.coveredAudiences.length, `${record.id} needs covered audiences`).toBeGreaterThan(0);
      expect(record.targetRoles.length, `${record.id} needs target roles`).toBeGreaterThan(0);
      expect(record.requiredTopics.length, `${record.id} needs role-relevant topics`).toBeGreaterThanOrEqual(2);
      expect(record.completionPercent, `${record.id} completion must be bounded`).toBeGreaterThanOrEqual(0);
      expect(record.completionPercent, `${record.id} completion must be bounded`).toBeLessThanOrEqual(100);

      const deliveredAt = new Date(record.lastDeliveredAt).getTime();
      const refreshAt = new Date(record.nextRefreshAt).getTime();
      expect(Number.isNaN(deliveredAt), `${record.id} has an invalid delivery date`).toBe(false);
      expect(Number.isNaN(refreshAt), `${record.id} has an invalid refresh date`).toBe(false);
      expect(refreshAt, `${record.id} refresh must follow delivery`).toBeGreaterThan(deliveredAt);

      expect(record.evidenceArtifactIds.length, `${record.id} needs training-record evidence`).toBeGreaterThan(0);
      for (const artifactId of record.evidenceArtifactIds) {
        expect(artifactIds.has(artifactId), `${record.id} references unknown evidence ${artifactId}`).toBe(true);
      }
    }
  });

  it('includes human-oversight guidance for high-risk literacy coverage', () => {
    const highRisk = demoAiLiteracyReadiness.filter(record => record.riskContext === 'high');
    expect(highRisk.length, 'fixture must include high-risk literacy coverage').toBeGreaterThan(0);

    for (const record of highRisk) {
      expect(record.requiredTopics.join(' ').toLowerCase(), `${record.id} needs oversight or override guidance`).toMatch(/human oversight|override|escalation/);
    }
  });

  it('routes non-current literacy coverage into an active remediation or assessment workflow', () => {
    const current = demoAiLiteracyReadiness.filter(record => record.status === 'current');
    const needsRefresh = demoAiLiteracyReadiness.filter(record => record.status === 'needs_refresh');

    expect(current.length, 'fixture must include current literacy coverage').toBeGreaterThan(0);
    expect(needsRefresh.length, 'fixture must include a refresh gap').toBeGreaterThan(0);

    for (const record of current) {
      expect(record.openFinding, `${record.id} is current and should not have an open finding`).toBeNull();
      expect(record.workflowState, `${record.id} is current and should not be in active remediation`).toBe('none');
    }

    for (const record of needsRefresh) {
      expect(record.openFinding?.trim().length ?? 0, `${record.id} needs a visible open finding`).toBeGreaterThan(50);
      expect(['risk_assessment', 'remediation']).toContain(record.workflowState);
    }
  });
});
