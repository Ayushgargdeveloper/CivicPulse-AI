"use client";

import { BarChart3, CircleCheckBig, Handshake, TimerReset } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/auth-provider";
import { IssueMixChart, ResolutionChart } from "@/components/features/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricCard } from "@/components/ui/metric-card";
import { StatusChip } from "@/components/ui/status-chip";
import { mockIssues } from "@/data/mock-issues";
import { listCommunityIssues } from "@/lib/firebase/issues";
import type { CivicIssue, IssueCategory, IssueStatus } from "@/types/issue";

const statusOrder: IssueStatus[] = ["new", "validated", "assigned", "in-progress", "resolved"];

function buildCategoryData(issues: CivicIssue[]) {
  const counts = new Map<IssueCategory, number>();

  issues.forEach((issue) => {
    counts.set(issue.category, (counts.get(issue.category) ?? 0) + 1);
  });

  return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
}

function buildStatusData(issues: CivicIssue[]) {
  return statusOrder.map((status) => ({
    name: status,
    value: issues.filter((issue) => issue.status === status).length
  }));
}

function buildResolutionTrend(issues: CivicIssue[]) {
  const buckets = [
    { day: "New", reported: 0, resolved: 0 },
    { day: "Validated", reported: 0, resolved: 0 },
    { day: "Assigned", reported: 0, resolved: 0 },
    { day: "Working", reported: 0, resolved: 0 },
    { day: "Resolved", reported: 0, resolved: 0 }
  ];

  issues.forEach((issue) => {
    const statusIndex = statusOrder.indexOf(issue.status);
    const bucketIndex = Math.max(statusIndex, 0);
    buckets[bucketIndex].reported += 1;

    if (issue.status === "resolved") {
      buckets[bucketIndex].resolved += 1;
    }
  });

  return buckets;
}

function statusCoverage(issues: CivicIssue[]) {
  if (!issues.length) {
    return 0;
  }

  const visible = issues.filter((issue) => issue.status !== "new" || issue.confirmations > 0).length;
  return Math.round((visible / issues.length) * 100);
}

export function ImpactDashboard() {
  const { user, loading: authLoading, configured } = useAuth();
  const [issues, setIssues] = useState<CivicIssue[]>(mockIssues);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadImpact() {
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
          setMessage(liveIssues.length ? null : "Live Firestore is connected, but no reports exist yet, so demo impact data is shown.");
        }
      } catch (impactError) {
        if (!cancelled) {
          setIssues(mockIssues);
          setMessage(impactError instanceof Error ? `Live impact data unavailable: ${impactError.message}` : "Live impact data unavailable.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadImpact();

    return () => {
      cancelled = true;
    };
  }, [authLoading, configured, user]);

  const metrics = useMemo(() => {
    const validated = issues.filter((issue) => issue.status !== "new").length;
    const confirmations = issues.reduce((sum, issue) => sum + issue.confirmations, 0);
    const resolvedIssues = issues.filter((issue) => issue.status === "resolved");
    const medianResolution = resolvedIssues.length
      ? Math.round(resolvedIssues.reduce((sum, issue) => sum + issue.ageHours, 0) / resolvedIssues.length)
      : Math.round(issues.reduce((sum, issue) => sum + issue.ageHours, 0) / Math.max(issues.length, 1));

    return {
      validated,
      confirmations,
      medianResolution,
      transparency: statusCoverage(issues)
    };
  }, [issues]);

  const categoryData = useMemo(() => buildCategoryData(issues), [issues]);
  const statusData = useMemo(() => buildStatusData(issues), [issues]);
  const trendData = useMemo(() => buildResolutionTrend(issues), [issues]);
  const slaRisks = useMemo(
    () =>
      [...issues]
        .filter((issue) => issue.status !== "resolved")
        .sort((a, b) => b.ageHours + b.severity - (a.ageHours + a.severity))
        .slice(0, 4),
    [issues]
  );

  return (
    <>
      <div>
        <p className="text-sm font-semibold text-primary">Public transparency</p>
        <h1 className="mt-2 text-3xl font-bold tracking-normal">Impact dashboard</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Live civic outcomes for accountability, response visibility, and community trust.
        </p>
      </div>

      {message ? (
        <div className="mt-6 rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">{message}</div>
      ) : null}

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Reports validated" value={`${metrics.validated}`} helper="Beyond initial intake" icon={CircleCheckBig} />
        <MetricCard label="Median resolution" value={`${metrics.medianResolution}h`} helper="Resolved or queue age" icon={TimerReset} />
        <MetricCard label="Citizen supports" value={`${metrics.confirmations}`} helper="Confirmations and merges" icon={Handshake} />
        <MetricCard label="Transparency" value={`${metrics.transparency}%`} helper="Status coverage" icon={BarChart3} tone="success" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_420px]">
        <Card>
          <CardHeader>
            <CardTitle>Queue movement</CardTitle>
          </CardHeader>
          <CardContent>
            <ResolutionChart data={trendData} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Issue category mix</CardTitle>
          </CardHeader>
          <CardContent>
            <IssueMixChart data={categoryData.length ? categoryData : [{ name: "No data", value: 1 }]} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_420px]">
        <Card>
          <CardHeader>
            <CardTitle>SLA attention queue</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading impact data...</p>
            ) : (
              <div className="space-y-3">
                {slaRisks.map((issue) => (
                  <Link
                    key={issue.id}
                    href={`/issues/${issue.id}`}
                    className="focus-ring block rounded-lg border border-border bg-background p-4 transition hover:border-primary/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{issue.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {issue.ward} - {issue.ageHours}h open - {issue.confirmations} support(s)
                        </p>
                      </div>
                      <StatusChip value={issue.priority} type="priority" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status coverage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {statusData.map((entry) => (
                <div key={entry.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium capitalize">{entry.name}</span>
                    <span className="text-muted-foreground">{entry.value}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${issues.length ? Math.max((entry.value / issues.length) * 100, entry.value ? 8 : 0) : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
