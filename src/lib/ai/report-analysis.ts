import type { IssueCategory, IssuePriority } from "@/types/issue";

export interface ReportAnalysis {
  category: IssueCategory;
  severity: number;
  urgency: number;
  confidence: number;
  priority: IssuePriority;
  suggestedDepartment: string;
  nextAction: string;
  summary: string;
  validation: {
    matchesDescription: boolean;
    note: string;
  };
  duplicateSearchHint: string;
}

export const fallbackReportAnalysis: ReportAnalysis = {
  category: "Road Damage",
  severity: 40,
  urgency: 35,
  confidence: 0,
  priority: "low",
  suggestedDepartment: "Civic Operations Intake",
  nextAction: "Review the report details and run AI analysis when Gemini is configured.",
  summary: "Report received for civic intake. AI analysis is pending.",
  validation: {
    matchesDescription: true,
    note: "Gemini analysis has not run yet."
  },
  duplicateSearchHint: "Search nearby reports after location indexing is available."
};

export function clampScore(value: unknown) {
  const numberValue = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(numberValue)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(numberValue)));
}

export function normalizePriority(value: unknown): IssuePriority {
  if (value === "medium" || value === "high" || value === "critical") {
    return value;
  }

  return "low";
}

export function normalizeCategory(value: unknown): IssueCategory {
  const categories: IssueCategory[] = [
    "Pothole",
    "Garbage",
    "Water Leakage",
    "Broken Streetlight",
    "Road Damage",
    "Open Manhole"
  ];

  return categories.find((category) => category === value) ?? "Road Damage";
}

export function normalizeReportAnalysis(raw: Partial<ReportAnalysis>): ReportAnalysis {
  return {
    category: normalizeCategory(raw.category),
    severity: clampScore(raw.severity),
    urgency: clampScore(raw.urgency),
    confidence: clampScore(raw.confidence),
    priority: normalizePriority(raw.priority),
    suggestedDepartment: String(raw.suggestedDepartment || "Civic Operations Intake"),
    nextAction: String(raw.nextAction || "Review and assign this report to the right civic team."),
    summary: String(raw.summary || "AI summary unavailable."),
    validation: {
      matchesDescription: Boolean(raw.validation?.matchesDescription ?? true),
      note: String(raw.validation?.note || "No validation note provided.")
    },
    duplicateSearchHint: String(raw.duplicateSearchHint || "Search nearby reports for possible duplicates.")
  };
}
