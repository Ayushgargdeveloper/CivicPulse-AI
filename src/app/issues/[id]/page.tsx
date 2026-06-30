import { IssueDetailsClient } from "@/components/features/issue-details-client";

export default async function IssueDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <IssueDetailsClient issueId={id} />;
}
