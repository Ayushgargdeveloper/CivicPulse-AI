import type { IssuePriority, IssueStatus } from "@/types/issue";
import { cn, titleCaseStatus } from "@/lib/utils";

const statusStyles: Record<IssueStatus, string> = {
  new: "bg-sky-400/15 text-sky-200 border-sky-300/30",
  validated: "bg-emerald-400/15 text-emerald-200 border-emerald-300/30",
  assigned: "bg-amber-400/15 text-amber-200 border-amber-300/30",
  "in-progress": "bg-indigo-400/15 text-indigo-200 border-indigo-300/30",
  resolved: "bg-slate-400/15 text-slate-200 border-slate-300/30"
};

const priorityStyles: Record<IssuePriority, string> = {
  low: "bg-slate-400/15 text-slate-200 border-slate-300/30",
  medium: "bg-blue-400/15 text-blue-200 border-blue-300/30",
  high: "bg-orange-400/15 text-orange-200 border-orange-300/30",
  critical: "bg-red-400/15 text-red-200 border-red-300/30"
};

export function StatusChip({
  value,
  type = "status",
  className
}: {
  value: IssueStatus | IssuePriority;
  type?: "status" | "priority";
  className?: string;
}) {
  const styles = type === "status" ? statusStyles[value as IssueStatus] : priorityStyles[value as IssuePriority];

  return (
    <span
      className={cn(
        "inline-flex min-h-7 items-center rounded-full border px-2.5 text-xs font-semibold",
        styles,
        className
      )}
    >
      {titleCaseStatus(value)}
    </span>
  );
}
