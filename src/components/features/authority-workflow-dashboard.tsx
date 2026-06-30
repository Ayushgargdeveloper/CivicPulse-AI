"use client";

import { AlertTriangle, CheckCircle2, Clock3, ListTodo, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthStatusCard } from "@/components/auth/auth-status-card";
import { useAuth } from "@/components/auth/auth-provider";
import { PriorityBoard } from "@/components/features/priority-board";
import { DepartmentChart } from "@/components/features/charts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricCard } from "@/components/ui/metric-card";
import { StatusChip } from "@/components/ui/status-chip";
import { mockIssues } from "@/data/mock-issues";
import { listCommunityIssues, updateAuthorityIssue } from "@/lib/firebase/issues";
import type { CivicIssue, IssueStatus } from "@/types/issue";

const departmentOptions = [
  "Roads & Public Works",
  "Sanitation",
  "Water Supply Board",
  "Electricity & Street Lighting",
  "Civic Operations"
];

const statusActions: Array<{ label: string; status: IssueStatus }> = [
  { label: "Validate", status: "validated" },
  { label: "Assign", status: "assigned" },
  { label: "Start Work", status: "in-progress" },
  { label: "Resolve", status: "resolved" }
];

function nextActionFor(status: IssueStatus, department: string) {
  const actions: Record<IssueStatus, string> = {
    new: "Review citizen report and AI analysis.",
    validated: `Validated for ${department}. Prepare department assignment.`,
    assigned: `Assigned to ${department}. Schedule field response.`,
    "in-progress": `${department} crew is working on the issue.`,
    resolved: `${department} marked this issue resolved. Await final audit if required.`
  };

  return actions[status];
}

export function AuthorityWorkflowDashboard() {
  const { user, loading: authLoading, configured } = useAuth();
  const [issues, setIssues] = useState<CivicIssue[]>(mockIssues);
  const [selectedIssueId, setSelectedIssueId] = useState(mockIssues[0]?.id ?? "");
  const [department, setDepartment] = useState(departmentOptions[0]);
  const [loading, setLoading] = useState(true);
  const [savingStatus, setSavingStatus] = useState<IssueStatus | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadIssues = useCallback(async () => {
    if (authLoading) {
      return;
    }

    if (!configured || !user) {
      setIssues(mockIssues);
      setLoading(false);
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const liveIssues = await listCommunityIssues();
      const nextIssues = liveIssues.length ? liveIssues : mockIssues;
      setIssues(nextIssues);
      setSelectedIssueId((current) => (nextIssues.some((issue) => issue.id === current) ? current : nextIssues[0]?.id ?? ""));
    } catch (issueError) {
      setIssues(mockIssues);
      setMessage(issueError instanceof Error ? `Live authority queue unavailable: ${issueError.message}` : "Live authority queue unavailable.");
    } finally {
      setLoading(false);
    }
  }, [authLoading, configured, user]);

  useEffect(() => {
    loadIssues();
  }, [loadIssues]);

  const selectedIssue = useMemo(
    () => issues.find((issue) => issue.id === selectedIssueId) ?? issues[0],
    [issues, selectedIssueId]
  );

  useEffect(() => {
    if (selectedIssue?.department) {
      setDepartment(selectedIssue.department);
    }
  }, [selectedIssue]);

  const metrics = useMemo(() => {
    const critical = issues.filter((issue) => issue.priority === "critical").length;
    const resolved = issues.filter((issue) => issue.status === "resolved").length;
    const avgAge = issues.length ? Math.round(issues.reduce((sum, issue) => sum + issue.ageHours, 0) / issues.length) : 0;

    return {
      open: issues.filter((issue) => issue.status !== "resolved").length,
      critical,
      avgAge,
      resolvedRate: issues.length ? Math.round((resolved / issues.length) * 100) : 0
    };
  }, [issues]);

  async function handleStatusUpdate(status: IssueStatus) {
    if (!selectedIssue) {
      return;
    }

    if (!user) {
      setMessage("Sign in as an authority user to update issues.");
      return;
    }

    setSavingStatus(status);
    setMessage(null);

    try {
      await updateAuthorityIssue({
        issueId: selectedIssue.id,
        status,
        department,
        nextAction: nextActionFor(status, department),
        actor: {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName
        }
      });

      setIssues((current) =>
        current.map((issue) =>
          issue.id === selectedIssue.id
            ? { ...issue, status, department, nextAction: nextActionFor(status, department) }
            : issue
        )
      );
      setMessage(`Updated ${selectedIssue.id} to ${status}.`);
    } catch (issueError) {
      setMessage(issueError instanceof Error ? issueError.message : "Could not update this issue.");
    } finally {
      setSavingStatus(null);
    }
  }

  return (
    <>
      <div>
        <p className="text-sm font-semibold text-primary">Authority command</p>
        <h1 className="mt-2 text-3xl font-bold tracking-normal">Authority dashboard</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Triage AI-prioritized civic issues, assign departments, and move work through resolution.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Open issues" value={`${metrics.open}`} helper="Live queue" icon={ListTodo} />
        <MetricCard label="Critical" value={`${metrics.critical}`} helper="Needs action today" icon={AlertTriangle} tone="urgent" />
        <MetricCard label="Avg age" value={`${metrics.avgAge}h`} helper="Current queue" icon={Clock3} />
        <MetricCard label="Resolved" value={`${metrics.resolvedRate}%`} helper="Current dataset" icon={CheckCircle2} tone="success" />
      </div>

      {message ? (
        <div className="mt-6 rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">{message}</div>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_420px]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <CardTitle>AI priority queue</CardTitle>
            <Button variant="outline" size="sm" onClick={loadIssues} disabled={loading}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Refresh
            </Button>
          </CardHeader>
          <CardContent>
            <PriorityBoard issues={issues} selectedIssueId={selectedIssue?.id} onSelectIssue={setSelectedIssueId} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Department workload</CardTitle>
          </CardHeader>
          <CardContent>
            <DepartmentChart />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_420px]">
        <Card>
          <CardHeader>
            <CardTitle>Authority workflow</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedIssue ? (
              <div className="space-y-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusChip value={selectedIssue.priority} type="priority" />
                    <StatusChip value={selectedIssue.status} />
                    <span className="text-xs font-semibold text-muted-foreground">{selectedIssue.id}</span>
                  </div>
                  <h2 className="mt-3 text-xl font-semibold tracking-normal">{selectedIssue.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{selectedIssue.summary}</p>
                </div>

                <label className="block text-sm font-semibold">
                  Department
                  <select
                    className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    value={department}
                    onChange={(event) => setDepartment(event.target.value)}
                  >
                    {departmentOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  {statusActions.map((action) => (
                    <Button
                      key={action.status}
                      variant={action.status === selectedIssue.status ? "secondary" : "outline"}
                      onClick={() => handleStatusUpdate(action.status)}
                      disabled={savingStatus !== null || action.status === selectedIssue.status}
                    >
                      {savingStatus === action.status ? "Saving" : action.label}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No issues available for authority workflow.</p>
            )}
          </CardContent>
        </Card>

        <AuthStatusCard />
      </div>
    </>
  );
}
