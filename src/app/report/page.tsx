import { Bot, Camera, LocateFixed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { IssueReportForm } from "@/components/features/issue-report-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sidebar } from "@/components/layout/sidebar";

const workflow: Array<{ title: string; text: string; icon: LucideIcon }> = [
  { title: "Vision Agent", text: "Classifies image category and confidence.", icon: Bot },
  { title: "Validation Agent", text: "Compares image with citizen description.", icon: Camera },
  { title: "Duplicate Agent", text: "Finds nearby matching reports.", icon: LocateFixed },
  { title: "Priority Agent", text: "Scores severity, age, category, and confirmations.", icon: Bot }
];

export default function ReportIssuePage() {
  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8">
      <Sidebar />
      <section className="space-y-6">
        <div>
          <p className="text-sm font-semibold text-primary">Citizen intake</p>
          <h1 className="mt-2 text-3xl font-bold tracking-normal">Report a community issue</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Submit authenticated reports to Firebase. AI analysis, duplicate detection, and prioritization continue in the background.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <IssueReportForm />

          <Card>
            <CardHeader>
              <CardTitle>AI workflow preview</CardTitle>
              <CardDescription>Gemini agents enrich each report after it is submitted.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {workflow.map(({ title, text, icon: Icon }) => (
                <div key={title} className="flex gap-3 rounded-lg border border-border p-3">
                  <span className="flex size-9 items-center justify-center rounded-md bg-teal-100 text-teal-800">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{text}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
