import type { IssueCategory, IssuePriority } from "@/types/issue";
import type { ReportAnalysis } from "@/lib/ai/report-analysis";
import type { DuplicateDetectionResult } from "@/lib/issues/duplicate-detection";

const categoryWeight: Record<IssueCategory, number> = {
  "Open Manhole": 22,
  "Water Leakage": 18,
  Pothole: 16,
  "Road Damage": 14,
  "Broken Streetlight": 10,
  Garbage: 8
};

export interface PriorityResult {
  score: number;
  priority: IssuePriority;
  factors: {
    severity: number;
    urgency: number;
    categoryWeight: number;
    duplicateBoost: number;
    communityBoost: number;
    ageBoost: number;
  };
}

function priorityFromScore(score: number): IssuePriority {
  if (score >= 85) {
    return "critical";
  }

  if (score >= 68) {
    return "high";
  }

  if (score >= 42) {
    return "medium";
  }

  return "low";
}

export function calculatePriority({
  category,
  analysis,
  duplicates,
  confirmations = 0,
  ageHours = 0
}: {
  category: IssueCategory;
  analysis: ReportAnalysis | null;
  duplicates: DuplicateDetectionResult | null;
  confirmations?: number;
  ageHours?: number;
}): PriorityResult {
  const severity = analysis?.severity ?? 35;
  const urgency = analysis?.urgency ?? 30;
  const duplicateBoost = Math.min((duplicates?.duplicateCount ?? 0) * 6, 18);
  const communityBoost = Math.min(confirmations * 2, 20);
  const ageBoost = Math.min(Math.floor(ageHours / 24) * 4, 16);
  const categoryScore = categoryWeight[category];

  const score = Math.min(
    100,
    Math.round(severity * 0.42 + urgency * 0.28 + categoryScore + duplicateBoost + communityBoost + ageBoost)
  );

  return {
    score,
    priority: priorityFromScore(score),
    factors: {
      severity,
      urgency,
      categoryWeight: categoryScore,
      duplicateBoost,
      communityBoost,
      ageBoost
    }
  };
}
