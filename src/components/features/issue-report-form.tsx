"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Camera, CheckCircle2, Loader2, UploadCloud } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { createIssueReport, updateIssueReportIntelligence } from "@/lib/firebase/issues";
import { analyzeIssueReport } from "@/lib/ai/client";
import type { ReportAnalysis } from "@/lib/ai/report-analysis";
import { detectDuplicateReports, type DuplicateDetectionResult } from "@/lib/issues/duplicate-detection";
import { calculatePriority, type PriorityResult } from "@/lib/issues/priority";
import type { CreateIssueReportInput, IssueCategory } from "@/types/issue";

const categories: IssueCategory[] = [
  "Pothole",
  "Garbage",
  "Water Leakage",
  "Broken Streetlight",
  "Road Damage",
  "Open Manhole"
];

const initialForm: CreateIssueReportInput = {
  title: "",
  category: "Pothole",
  location: "",
  ward: "",
  description: "",
  imageFile: null
};

const photoUploadEnabled = false;

export function IssueReportForm() {
  const { user, loading, configured } = useAuth();
  const [form, setForm] = useState<CreateIssueReportInput>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState<"idle" | "analyzing" | "skipped" | "complete">("idle");
  const [analysis, setAnalysis] = useState<ReportAnalysis | null>(null);
  const [duplicates, setDuplicates] = useState<DuplicateDetectionResult | null>(null);
  const [priority, setPriority] = useState<PriorityResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);

  function updateField<K extends keyof CreateIssueReportInput>(key: K, value: CreateIssueReportInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setCreatedId(null);
    setAnalysis(null);
    setDuplicates(null);
    setPriority(null);
    setAnalysisStatus("idle");

    if (!configured) {
      setError("Firebase is not configured. Add .env.local values before submitting reports.");
      return;
    }

    if (!user) {
      setError("Please sign in before submitting a civic report.");
      return;
    }

    if (!form.title.trim() || !form.location.trim() || !form.ward.trim() || !form.description.trim()) {
      setError("Please complete title, location, ward, and description.");
      return;
    }

    setSubmitting(true);
    const reportInput = { ...form };
    try {
      const created = await createIssueReport({
        input: reportInput,
        analysis: null,
        duplicates: null,
        priority: calculatePriority({
          category: reportInput.category,
          analysis: null,
          duplicates: null
        }),
        reporter: {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName
        }
      });
      setCreatedId(created.id);
      setForm(initialForm);
      setSubmitting(false);
      setAnalysisStatus("analyzing");
      void enrichSubmittedReport(created.id, reportInput);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not submit report. Please try again.");
      setSubmitting(false);
    }
  }

  async function enrichSubmittedReport(issueId: string, reportInput: CreateIssueReportInput) {
    let aiAnalysis: ReportAnalysis | null = null;
    let duplicateResult: DuplicateDetectionResult | null = null;

    try {
      try {
        aiAnalysis = await analyzeIssueReport(reportInput);
        setAnalysis(aiAnalysis);
      } catch (analysisError) {
        setAnalysisStatus("skipped");
        setError(
          analysisError instanceof Error
            ? `Gemini analysis skipped: ${analysisError.message}. Report is already submitted.`
            : "Gemini analysis skipped. Report is already submitted."
        );
      }

      try {
        duplicateResult = await detectDuplicateReports(reportInput);
        setDuplicates(duplicateResult);
      } catch (duplicateError) {
        setError((current) => {
          const message =
            duplicateError instanceof Error
              ? `Duplicate detection skipped: ${duplicateError.message}.`
              : "Duplicate detection skipped.";
          return current ? `${current} ${message}` : message;
        });
      }

      const priorityResult = calculatePriority({
        category: aiAnalysis?.category ?? reportInput.category,
        analysis: aiAnalysis,
        duplicates: duplicateResult
      });
      setPriority(priorityResult);

      await updateIssueReportIntelligence({
        issueId,
        input: reportInput,
        analysis: aiAnalysis,
        duplicates: duplicateResult,
        priority: priorityResult
      });

      setAnalysisStatus(aiAnalysis ? "complete" : "skipped");
    } catch (updateError) {
      setAnalysisStatus("skipped");
      setError(updateError instanceof Error ? updateError.message : "Report submitted, but AI updates could not be saved.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Issue details</CardTitle>
        <CardDescription>Submit reports to Firebase first. AI agents enrich the issue after submission.</CardDescription>
      </CardHeader>
      <CardContent>
        {!user && !loading ? (
          <div className="mb-5 rounded-lg border border-amber-300/30 bg-amber-400/10 p-4 text-sm leading-6 text-amber-100">
            Sign in to submit a report. Citizens can browse the mock feed, but Firebase reporting requires an account.
            <Button asChild className="mt-3" size="sm" variant="outline">
              <Link href="/auth">Go to Sign In</Link>
            </Button>
          </div>
        ) : null}

        {createdId ? (
          <div className="mb-5 flex gap-3 rounded-lg border border-emerald-300/30 bg-emerald-400/10 p-4 text-sm leading-6 text-emerald-100">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Report submitted</p>
              <p>Firebase issue ID: {createdId}</p>
              {analysis ? (
                <p className="mt-1">
                  AI confidence: {analysis.confidence}% - Calculated priority: {priority?.priority}
                </p>
              ) : null}
              {analysisStatus === "analyzing" ? (
                <p className="mt-1 text-emerald-50/80">AI agents are analyzing this report in the background.</p>
              ) : null}
              {duplicates?.duplicateFound ? (
                <p className="mt-1">Potential duplicates found: {duplicates.duplicateCount}</p>
              ) : null}
            </div>
          </div>
        ) : null}

        {error ? (
          <div className="mb-5 rounded-lg border border-red-300/30 bg-red-400/10 p-4 text-sm leading-6 text-red-100">
            {error}
          </div>
        ) : null}

        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="text-sm font-medium">Photo evidence</span>
            <div className="mt-2 flex min-h-48 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/60 p-6 text-center">
              <UploadCloud className="size-10 text-primary" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold">Photo upload ready for Storage upgrade</p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                The current free Firebase setup keeps reporting text-first. Image evidence can be enabled after Storage is available.
              </p>
              {photoUploadEnabled ? (
                <Input
                  className="mt-4 max-w-sm cursor-pointer bg-card"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={submitting || !user}
                />
              ) : null}
            </div>
          </label>

          <label className="block">
            <span className="text-sm font-medium">Issue title</span>
            <Input
              className="mt-2"
              value={form.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="e.g. Large pothole near school lane"
              disabled={submitting || !user}
              required
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium">Location</span>
              <Input
                className="mt-2"
                value={form.location}
                onChange={(event) => updateField("location", event.target.value)}
                placeholder="e.g. Sector 21 Market Road"
                disabled={submitting || !user}
                required
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Ward</span>
              <Input
                className="mt-2"
                value={form.ward}
                onChange={(event) => updateField("ward", event.target.value)}
                placeholder="e.g. Ward 12"
                disabled={submitting || !user}
                required
              />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-medium">Issue category</span>
            <select
              className="focus-ring mt-2 flex h-11 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground shadow-sm"
              value={form.category}
              onChange={(event) => updateField("category", event.target.value as IssueCategory)}
              disabled={submitting || !user}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium">Description</span>
            <Textarea
              className="mt-2"
              value={form.description}
              onChange={(event) => updateField("description", event.target.value)}
              placeholder="Describe the issue, nearby landmark, and impact."
              disabled={submitting || !user}
              required
            />
          </label>

          <Button type="submit" disabled={submitting || loading || !user}>
            {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Camera className="size-4" aria-hidden="true" />}
            {submitting ? "Submitting Report" : "Submit Report"}
          </Button>
        </form>

        {analysis ? (
          <div className="mt-6 rounded-lg border border-teal-300/30 bg-teal-400/10 p-4 text-sm leading-6 text-teal-100">
            <p className="font-semibold">Gemini agent analysis</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <p>Category: {analysis.category}</p>
              <p>Priority: {analysis.priority}</p>
              <p>Severity: {analysis.severity}%</p>
              <p>Confidence: {analysis.confidence}%</p>
            </div>
            <p className="mt-2">{analysis.summary}</p>
          </div>
        ) : null}

        {priority ? (
          <div className="mt-4 rounded-lg border border-amber-300/30 bg-amber-400/10 p-4 text-sm leading-6 text-amber-100">
            <p className="font-semibold">Priority Agent</p>
            <p>
              Calculated {priority.priority} priority with score {priority.score}/100.
            </p>
          </div>
        ) : null}

        {duplicates?.duplicateFound ? (
          <div className="mt-4 rounded-lg border border-blue-300/30 bg-blue-400/10 p-4 text-sm leading-6 text-blue-100">
            <p className="font-semibold">Duplicate Detection Agent</p>
            <p>{duplicates.duplicateCount} potential duplicate report(s) found in the same ward and category.</p>
            <div className="mt-3 space-y-2">
              {duplicates.candidates.map((candidate) => (
                <div key={candidate.id} className="rounded-md border border-blue-300/30 bg-white/5 p-3">
                  <p className="font-medium">{candidate.title}</p>
                  <p className="text-xs text-blue-100">
                    {candidate.location} - {candidate.score}% match
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
