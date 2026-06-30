import type { ReportAnalysis } from "@/lib/ai/report-analysis";
import type { CreateIssueReportInput } from "@/types/issue";

export async function analyzeIssueReport(input: CreateIssueReportInput): Promise<ReportAnalysis> {
  const formData = new FormData();
  formData.append("title", input.title);
  formData.append("category", input.category);
  formData.append("location", input.location);
  formData.append("ward", input.ward);
  formData.append("description", input.description);

  if (input.imageFile) {
    formData.append("image", input.imageFile);
  }

  const response = await fetch("/api/ai/analyze-report", {
    method: "POST",
    body: formData
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error || "Gemini analysis failed.");
  }

  return payload.analysis as ReportAnalysis;
}
