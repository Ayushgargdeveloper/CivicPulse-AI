"use client";

import { CircleCheckBig, Filter, Search, ShieldCheck, UsersRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { IssueCard } from "@/components/features/issue-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { IssueSkeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/auth/auth-provider";
import { mockIssues } from "@/data/mock-issues";
import { listCommunityIssues } from "@/lib/firebase/issues";
import type { CivicIssue } from "@/types/issue";

export function IssuesFeed() {
  const { user, loading: authLoading, configured } = useAuth();
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadIssues() {
      if (authLoading) {
        return;
      }

      if (!configured || !user) {
        setIssues(mockIssues);
        setLoading(false);
        return;
      }

      try {
        const liveIssues = await listCommunityIssues();
        if (!cancelled) {
          setIssues(liveIssues.length ? liveIssues : mockIssues);
        }
      } catch (issueError) {
        if (!cancelled) {
          setError(issueError instanceof Error ? issueError.message : "Unable to load issues.");
          setIssues(mockIssues);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadIssues();

    return () => {
      cancelled = true;
    };
  }, [authLoading, configured, user]);

  const filteredIssues = useMemo(() => {
    const search = query.trim().toLowerCase();

    if (!search) {
      return issues;
    }

    return issues.filter((issue) =>
      [issue.title, issue.location, issue.ward, issue.category, issue.status, issue.priority]
        .join(" ")
        .toLowerCase()
        .includes(search)
    );
  }, [issues, query]);

  const validatedCount = issues.filter((issue) => issue.status !== "new").length;
  const supportCount = issues.reduce((sum, issue) => sum + issue.confirmations, 0);
  const criticalCount = issues.filter((issue) => issue.priority === "critical").length;

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-border/80 bg-card/80 shadow-panel backdrop-blur">
        <div className="relative p-5 sm:p-6 lg:p-7">
          <div className="absolute inset-0 surface-grid opacity-20" aria-hidden="true" />
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="inline-flex min-h-8 items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 text-sm font-semibold text-primary">
                <UsersRound className="size-4" aria-hidden="true" />
                Community validation
              </p>
              <h1 className="mt-4 text-4xl font-bold tracking-normal">Issues feed</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                Track classified reports, merged duplicates, priority scoring, and resident confirmations in one live civic queue.
              </p>
            </div>
            <div className="flex gap-2">
              <div className="relative w-full sm:w-80">
                <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" aria-hidden="true" />
                <Input className="pl-9" placeholder="Search reports, wards, status" value={query} onChange={(event) => setQuery(event.target.value)} />
              </div>
              <Button variant="outline" size="icon" aria-label="Filter issues">
                <Filter className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="relative mt-6 grid gap-3 md:grid-cols-3">
            <div className="rounded-md border border-border/80 bg-background/45 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Validated</p>
                <CircleCheckBig className="size-4 text-emerald-200" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold">{validatedCount}</p>
            </div>
            <div className="rounded-md border border-border/80 bg-background/45 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Community supports</p>
                <UsersRound className="size-4 text-primary" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold">{supportCount}</p>
            </div>
            <div className="rounded-md border border-border/80 bg-background/45 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Critical cases</p>
                <ShieldCheck className="size-4 text-secondary" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-bold">{criticalCount}</p>
            </div>
          </div>
        </div>
      </div>

      {error ? (
        <div className="mt-6 rounded-lg border border-amber-300/30 bg-amber-400/10 p-4 text-sm text-amber-100">
          Live issues could not load, so demo reports are shown. {error}
        </div>
      ) : null}

      {loading ? (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <IssueSkeleton />
          <IssueSkeleton />
        </div>
      ) : (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {filteredIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      )}

      {!loading && filteredIssues.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No matching issues" description="Try a different title, ward, category, or priority search." />
        </div>
      ) : null}
    </>
  );
}
