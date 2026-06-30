export type IssueStatus = "new" | "validated" | "assigned" | "in-progress" | "resolved";
export type IssuePriority = "low" | "medium" | "high" | "critical";
export type IssueCategory =
  | "Pothole"
  | "Garbage"
  | "Water Leakage"
  | "Broken Streetlight"
  | "Road Damage"
  | "Open Manhole";

export interface AgentInsight {
  label: string;
  value: string;
  confidence?: number;
}

export interface CivicIssue {
  id: string;
  title: string;
  category: IssueCategory;
  status: IssueStatus;
  priority: IssuePriority;
  location: string;
  ward: string;
  reportedAt: string;
  ageHours: number;
  confirmations: number;
  duplicateCount: number;
  severity: number;
  urgency: number;
  confidence: number;
  department: string;
  nextAction: string;
  summary: string;
  image: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  agentInsights: AgentInsight[];
}

export interface CreateIssueReportInput {
  title: string;
  category: IssueCategory;
  location: string;
  ward: string;
  description: string;
  imageFile?: File | null;
}

export interface IssueAiAnalysis {
  analyzed: boolean;
  severity: number | null;
  urgency: number | null;
  confidence: number | null;
  suggestedDepartment: string | null;
  nextAction: string | null;
  summary: string | null;
  validationNote: string | null;
  duplicateSearchHint: string | null;
}

export interface IssueDuplicateSummary {
  duplicateFound: boolean;
  duplicateCount: number;
  recommendedAction: "support_existing" | "create_new";
  candidates: Array<{
    id: string;
    title: string;
    location: string;
    score: number;
  }>;
}

export interface IssuePrioritySummary {
  score: number;
  factors: {
    severity: number;
    urgency: number;
    categoryWeight: number;
    duplicateBoost: number;
    communityBoost: number;
    ageBoost: number;
  };
}

export interface CreatedIssueReport {
  id: string;
  title: string;
  category: IssueCategory;
  location: string;
  ward: string;
  description: string;
  imageUrl: string | null;
  imagePath: string | null;
  status: IssueStatus;
  priority: IssuePriority;
  reporterId: string;
  reporterEmail: string | null;
  ai: IssueAiAnalysis;
  duplicates: IssueDuplicateSummary;
  priorityScore: IssuePrioritySummary;
}
