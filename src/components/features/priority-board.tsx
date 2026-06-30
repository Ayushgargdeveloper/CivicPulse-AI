import { AlertTriangle, Clock3, MapPinned, UsersRound } from "lucide-react";
import { mockIssues } from "@/data/mock-issues";
import { StatusChip } from "@/components/ui/status-chip";
import { cn } from "@/lib/utils";
import type { CivicIssue } from "@/types/issue";

interface PriorityBoardProps {
  issues?: CivicIssue[];
  selectedIssueId?: string;
  onSelectIssue?: (issueId: string) => void;
}

export function PriorityBoard({ issues = mockIssues, selectedIssueId, onSelectIssue }: PriorityBoardProps) {
  return (
    <div className="space-y-3">
      {issues.map((issue) => (
        <button
          key={issue.id}
          type="button"
          onClick={() => onSelectIssue?.(issue.id)}
          className={cn(
            "w-full rounded-lg border border-border bg-card p-4 text-left transition hover:border-primary/50",
            selectedIssueId === issue.id && "border-primary shadow-panel"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">{issue.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{issue.department}</p>
            </div>
            <StatusChip value={issue.priority} type="priority" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-muted-foreground sm:grid-cols-4">
            <span className="flex items-center gap-1.5">
              <AlertTriangle className="size-3.5" aria-hidden="true" />
              {issue.severity}% severity
            </span>
            <span className="flex items-center gap-1.5">
              <UsersRound className="size-3.5" aria-hidden="true" />
              {issue.confirmations}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock3 className="size-3.5" aria-hidden="true" />
              {issue.ageHours}h
            </span>
            <span className="flex items-center gap-1.5">
              <MapPinned className="size-3.5" aria-hidden="true" />
              {issue.ward}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}
