"use client";

import Link from "next/link";
import { ArrowLeft, Building2, Clock3, MapPin, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";
import { AgentTimeline } from "@/components/features/agent-timeline";
import { CommunityConfirmButton } from "@/components/features/community-confirm-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricCard } from "@/components/ui/metric-card";
import { StatusChip } from "@/components/ui/status-chip";
import { useAuth } from "@/components/auth/auth-provider";
import { mockIssues } from "@/data/mock-issues";
import { getCommunityIssue } from "@/lib/firebase/issues";
import type { CivicIssue } from "@/types/issue";

export function IssueDetailsClient({ issueId }: { issueId: string }) {
  const { user, loading: authLoading, configured } = useAuth();
  const [issue, setIssue] = useState<CivicIssue | null>(() => mockIssues.find((item) => item.id === issueId) ?? null);
  const [loading, setLoading] = useState(!issue);

  useEffect(() => {
    let cancelled = false;

    async function loadIssue() {
      if (authLoading) {
        return;
      }

      if (!configured || !user) {
        setLoading(false);
        return;
      }

      try {
        const liveIssue = await getCommunityIssue(issueId);
        if (!cancelled) {
          setIssue(liveIssue ?? mockIssues.find((item) => item.id === issueId) ?? null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadIssue();

    return () => {
      cancelled = true;
    };
  }, [authLoading, configured, issueId, user]);

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">Loading issue...</div>
      </main>
    );
  }

  if (!issue) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Button asChild variant="ghost" className="mb-6 px-0">
          <Link href="/issues">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Issues
          </Link>
        </Button>
        <Card>
          <CardHeader>
            <CardTitle>Issue not found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">This issue is not available in the current community feed.</p>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" className="mb-6 px-0">
        <Link href="/issues">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Issues
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <section className="space-y-6">
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip value={issue.priority} type="priority" />
              <StatusChip value={issue.status} />
              <span className="text-xs font-semibold text-muted-foreground">{issue.id}</span>
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-normal">{issue.title}</h1>
            <p className="mt-4 max-w-3xl text-sm leading-6 text-muted-foreground">{issue.summary}</p>
            <div className="mt-6 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
              <span className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" aria-hidden="true" />
                {issue.location}
              </span>
              <span className="flex items-center gap-2">
                <Building2 className="size-4 text-primary" aria-hidden="true" />
                {issue.department}
              </span>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <MetricCard label="Severity" value={`${issue.severity}%`} helper="AI risk score" icon={Clock3} tone="urgent" />
            <MetricCard label="Community" value={`${issue.confirmations}`} helper="Confirmations" icon={UsersRound} />
            <MetricCard label="Duplicates" value={`${issue.duplicateCount}`} helper="Merged nearby reports" icon={MapPin} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recommended next action</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-muted-foreground">{issue.nextAction}</p>
            </CardContent>
          </Card>
        </section>

        <aside className="space-y-6">
          <CommunityConfirmButton issueId={issue.id} initialConfirmations={issue.confirmations} />
          <Card>
            <CardHeader>
              <CardTitle>Agent workflow</CardTitle>
            </CardHeader>
            <CardContent>
              <AgentTimeline insights={issue.agentInsights} />
            </CardContent>
          </Card>
        </aside>
      </div>
    </main>
  );
}
