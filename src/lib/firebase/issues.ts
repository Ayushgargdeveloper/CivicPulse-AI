import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  type DocumentData,
  type Timestamp
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { firebaseCollections } from "@/lib/firebase/collections";
import { getFirebaseDb, getFirebaseStorage } from "@/lib/firebase/client";
import type { CivicIssue, CreateIssueReportInput, CreatedIssueReport, IssueCategory, IssuePriority, IssueStatus } from "@/types/issue";
import type { ReportAnalysis } from "@/lib/ai/report-analysis";
import type { DuplicateDetectionResult } from "@/lib/issues/duplicate-detection";
import type { PriorityResult } from "@/lib/issues/priority";

interface CreateIssueReportParams {
  input: CreateIssueReportInput;
  analysis?: ReportAnalysis | null;
  duplicates?: DuplicateDetectionResult | null;
  priority?: PriorityResult | null;
  reporter: {
    uid: string;
    email: string | null;
    displayName: string | null;
  };
}

interface AuthorityIssueUpdateParams {
  issueId: string;
  status: IssueStatus;
  department: string;
  nextAction: string;
  actor: {
    uid: string;
    email: string | null;
    displayName: string | null;
  };
}

interface IssueIntelligenceUpdateParams {
  issueId: string;
  input: CreateIssueReportInput;
  analysis?: ReportAnalysis | null;
  duplicates?: DuplicateDetectionResult | null;
  priority?: PriorityResult | null;
}

function buildImagePath(uid: string, fileName: string) {
  const safeFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
  return `issue-images/${uid}/${crypto.randomUUID()}-${safeFileName}`;
}

const defaultPriorityFactors = {
  severity: 35,
  urgency: 30,
  categoryWeight: 0,
  duplicateBoost: 0,
  communityBoost: 0,
  ageBoost: 0
};

function ageHoursFromTimestamp(value: Timestamp | null | undefined) {
  if (!value) {
    return 0;
  }

  return Math.max(0, Math.round((Date.now() - value.toDate().getTime()) / 36e5));
}

function formatReportedAt(value: Timestamp | null | undefined) {
  if (!value) {
    return "Recently";
  }

  const ageHours = ageHoursFromTimestamp(value);

  if (ageHours < 1) {
    return "Just now";
  }

  if (ageHours < 24) {
    return `${ageHours} hour${ageHours === 1 ? "" : "s"} ago`;
  }

  const ageDays = Math.round(ageHours / 24);
  return `${ageDays} day${ageDays === 1 ? "" : "s"} ago`;
}

function mapIssueDoc(id: string, data: DocumentData): CivicIssue {
  const createdAt = data.createdAt as Timestamp | null | undefined;
  const ai = data.ai ?? {};
  const duplicates = data.duplicates ?? {};

  return {
    id,
    title: String(data.title ?? "Untitled civic issue"),
    category: (data.category ?? "Pothole") as IssueCategory,
    status: (data.status ?? "new") as IssueStatus,
    priority: (data.priority ?? "low") as IssuePriority,
    location: String(data.location ?? "Unknown location"),
    ward: String(data.ward ?? "Unassigned ward"),
    reportedAt: formatReportedAt(createdAt),
    ageHours: ageHoursFromTimestamp(createdAt),
    confirmations: Number(data.confirmations ?? 0),
    duplicateCount: Number(duplicates.duplicateCount ?? data.duplicateCount ?? 0),
    severity: Number(ai.severity ?? data.priorityScore?.factors?.severity ?? 35),
    urgency: Number(ai.urgency ?? data.priorityScore?.factors?.urgency ?? 30),
    confidence: Number(ai.confidence ?? 0),
    department: String(ai.suggestedDepartment ?? "Civic Operations"),
    nextAction: String(data.nextAction ?? ai.nextAction ?? "Review community confirmations and assign the right department."),
    summary: String(ai.summary ?? data.description ?? "Community submitted issue awaiting authority review."),
    image: String(data.imageUrl ?? "/assets/civic-ops-hero.png"),
    coordinates: {
      lat: Number(data.coordinates?.lat ?? 28.6139),
      lng: Number(data.coordinates?.lng ?? 77.209)
    },
    agentInsights: [
      { label: "Validation Agent", value: String(ai.validationNote ?? "Awaiting validation") },
      { label: "Duplicate Agent", value: `${Number(duplicates.duplicateCount ?? 0)} possible duplicate(s)` },
      { label: "Priority Agent", value: String(data.priority ?? "low") },
      { label: "Community Agent", value: `${Number(data.confirmations ?? 0)} confirmation(s)` }
    ]
  };
}

export async function createIssueReport({
  input,
  analysis,
  duplicates,
  priority,
  reporter
}: CreateIssueReportParams): Promise<CreatedIssueReport> {
  let imageUrl: string | null = null;
  let imagePath: string | null = null;

  if (input.imageFile) {
    imagePath = buildImagePath(reporter.uid, input.imageFile.name);
    const imageRef = ref(getFirebaseStorage(), imagePath);
    await uploadBytes(imageRef, input.imageFile, {
      contentType: input.imageFile.type || "application/octet-stream",
      customMetadata: {
        reporterId: reporter.uid
      }
    });
    imageUrl = await getDownloadURL(imageRef);
  }

  const report = {
    title: input.title.trim(),
    category: analysis?.category ?? input.category,
    location: input.location.trim(),
    ward: input.ward.trim(),
    description: input.description.trim(),
    imageUrl,
    imagePath,
    status: "new",
    priority: priority?.priority ?? analysis?.priority ?? "low",
    confirmations: 0,
    duplicateCount: 0,
    reporterId: reporter.uid,
    reporterEmail: reporter.email,
    reporterName: reporter.displayName,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ai: {
      analyzed: Boolean(analysis),
      severity: analysis?.severity ?? null,
      urgency: analysis?.urgency ?? null,
      confidence: analysis?.confidence ?? null,
      suggestedDepartment: analysis?.suggestedDepartment ?? null,
      nextAction: analysis?.nextAction ?? null,
      summary: analysis?.summary ?? null,
      validationNote: analysis?.validation.note ?? null,
      duplicateSearchHint: analysis?.duplicateSearchHint ?? null
    },
    duplicates: {
      duplicateFound: Boolean(duplicates?.duplicateFound),
      duplicateCount: duplicates?.duplicateCount ?? 0,
      recommendedAction: duplicates?.recommendedAction ?? "create_new",
      candidates:
        duplicates?.candidates.map((candidate) => ({
          id: candidate.id,
          title: candidate.title,
          location: candidate.location,
          score: candidate.score
        })) ?? []
    },
    priorityScore: {
      score: priority?.score ?? 0,
      factors: priority?.factors ?? defaultPriorityFactors
    }
  } as const;

  const docRef = await addDoc(collection(getFirebaseDb(), firebaseCollections.issues), report);

  return {
    id: docRef.id,
    title: report.title,
    category: report.category,
    location: report.location,
    ward: report.ward,
    description: report.description,
    imageUrl,
    imagePath,
    status: report.status,
    priority: report.priority,
    reporterId: reporter.uid,
    reporterEmail: reporter.email,
    ai: report.ai,
    duplicates: report.duplicates,
    priorityScore: report.priorityScore
  };
}

export async function updateIssueReportIntelligence({
  issueId,
  input,
  analysis,
  duplicates,
  priority
}: IssueIntelligenceUpdateParams) {
  const issueRef = doc(getFirebaseDb(), firebaseCollections.issues, issueId);

  await updateDoc(issueRef, {
    category: analysis?.category ?? input.category,
    priority: priority?.priority ?? analysis?.priority ?? "low",
    updatedAt: serverTimestamp(),
    ai: {
      analyzed: Boolean(analysis),
      severity: analysis?.severity ?? null,
      urgency: analysis?.urgency ?? null,
      confidence: analysis?.confidence ?? null,
      suggestedDepartment: analysis?.suggestedDepartment ?? null,
      nextAction: analysis?.nextAction ?? null,
      summary: analysis?.summary ?? null,
      validationNote: analysis?.validation.note ?? null,
      duplicateSearchHint: analysis?.duplicateSearchHint ?? null
    },
    duplicates: {
      duplicateFound: Boolean(duplicates?.duplicateFound),
      duplicateCount: duplicates?.duplicateCount ?? 0,
      recommendedAction: duplicates?.recommendedAction ?? "create_new",
      candidates:
        duplicates?.candidates.map((candidate) => ({
          id: candidate.id,
          title: candidate.title,
          location: candidate.location,
          score: candidate.score
        })) ?? []
    },
    priorityScore: {
      score: priority?.score ?? 0,
      factors: priority?.factors ?? defaultPriorityFactors
    }
  });
}

export async function listCommunityIssues(): Promise<CivicIssue[]> {
  const issuesQuery = query(
    collection(getFirebaseDb(), firebaseCollections.issues),
    orderBy("createdAt", "desc"),
    limit(40)
  );
  const snapshot = await getDocs(issuesQuery);
  return snapshot.docs.map((issueDoc) => mapIssueDoc(issueDoc.id, issueDoc.data()));
}

export async function getCommunityIssue(issueId: string): Promise<CivicIssue | null> {
  const issueRef = doc(getFirebaseDb(), firebaseCollections.issues, issueId);
  const snapshot = await getDoc(issueRef);

  if (!snapshot.exists()) {
    return null;
  }

  return mapIssueDoc(snapshot.id, snapshot.data());
}

export async function hasConfirmedIssue(issueId: string, uid: string): Promise<boolean> {
  const confirmationRef = doc(getFirebaseDb(), firebaseCollections.issues, issueId, "confirmations", uid);
  const snapshot = await getDoc(confirmationRef);
  return snapshot.exists();
}

export async function confirmCommunityIssue(issueId: string, user: { uid: string; email: string | null; displayName: string | null }) {
  const db = getFirebaseDb();
  const issueRef = doc(db, firebaseCollections.issues, issueId);
  const confirmationRef = doc(db, firebaseCollections.issues, issueId, "confirmations", user.uid);

  await runTransaction(db, async (transaction) => {
    const [issueSnapshot, confirmationSnapshot] = await Promise.all([
      transaction.get(issueRef),
      transaction.get(confirmationRef)
    ]);

    if (!issueSnapshot.exists()) {
      throw new Error("Issue not found.");
    }

    if (confirmationSnapshot.exists()) {
      throw new Error("You already confirmed this issue.");
    }

    transaction.update(issueRef, {
      confirmations: increment(1),
      updatedAt: serverTimestamp()
    });
    transaction.set(confirmationRef, {
      uid: user.uid,
      email: user.email,
      name: user.displayName,
      createdAt: serverTimestamp()
    });
  });
}

export async function updateAuthorityIssue({
  issueId,
  status,
  department,
  nextAction,
  actor
}: AuthorityIssueUpdateParams) {
  const issueRef = doc(getFirebaseDb(), firebaseCollections.issues, issueId);

  await updateDoc(issueRef, {
    status,
    assignedDepartment: department.trim(),
    nextAction: nextAction.trim(),
    authority: {
      updatedBy: actor.uid,
      updatedByEmail: actor.email,
      updatedByName: actor.displayName,
      updatedAt: serverTimestamp()
    },
    updatedAt: serverTimestamp()
  });
}
