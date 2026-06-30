import Link from "next/link";
import { MapPin, UsersRound } from "lucide-react";
import { StatusChip } from "@/components/ui/status-chip";
import type { CivicIssue } from "@/types/issue";

export function IssueCard({ issue }: { issue: CivicIssue }) {
  return (
    <Link
      href={`/issues/${issue.id}`}
      className="focus-ring group block rounded-lg border border-border/80 bg-card/95 p-5 shadow-sm backdrop-blur transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-panel"
    >
      <div className="flex flex-wrap items-center gap-2">
        <StatusChip value={issue.priority} type="priority" />
        <StatusChip value={issue.status} />
        <span className="text-xs font-semibold text-muted-foreground">{issue.id}</span>
      </div>
      <h3 className="mt-4 text-lg font-semibold leading-6 transition group-hover:text-primary">{issue.title}</h3>
      <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">{issue.summary}</p>
      <div className="mt-5 grid gap-3 rounded-md border border-border/70 bg-muted/40 p-3 text-sm text-muted-foreground sm:grid-cols-2">
        <span className="flex items-center gap-2">
          <MapPin className="size-4 text-primary" aria-hidden="true" />
          {issue.location}
        </span>
        <span className="flex items-center gap-2">
          <UsersRound className="size-4 text-primary" aria-hidden="true" />
          {issue.confirmations} confirmations
        </span>
      </div>
    </Link>
  );
}
