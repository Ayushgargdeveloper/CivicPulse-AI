import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { firebaseCollections } from "@/lib/firebase/collections";
import { getFirebaseDb } from "@/lib/firebase/client";
import type { CreateIssueReportInput } from "@/types/issue";

export interface DuplicateCandidate {
  id: string;
  title: string;
  location: string;
  category: string;
  ward: string;
  status: string;
  score: number;
}

export interface DuplicateDetectionResult {
  duplicateFound: boolean;
  duplicateCount: number;
  candidates: DuplicateCandidate[];
  recommendedAction: "support_existing" | "create_new";
}

function tokenize(value: string) {
  return new Set(
    value
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((token) => token.length > 2)
  );
}

function similarity(left: string, right: string) {
  const leftTokens = tokenize(left);
  const rightTokens = tokenize(right);

  if (leftTokens.size === 0 || rightTokens.size === 0) {
    return 0;
  }

  const intersection = [...leftTokens].filter((token) => rightTokens.has(token)).length;
  const union = new Set([...leftTokens, ...rightTokens]).size;
  return Math.round((intersection / union) * 100);
}

export async function detectDuplicateReports(input: CreateIssueReportInput): Promise<DuplicateDetectionResult> {
  const issuesRef = collection(getFirebaseDb(), firebaseCollections.issues);
  const duplicateQuery = query(
    issuesRef,
    where("category", "==", input.category),
    limit(30)
  );

  const snapshot = await getDocs(duplicateQuery);
  const candidates = snapshot.docs
    .map((doc) => {
      const data = doc.data();
      const title = String(data.title || "");
      const location = String(data.location || "");
      const description = String(data.description || "");
      const score = Math.max(
        similarity(input.location, location),
        similarity(input.title, title),
        similarity(`${input.title} ${input.description}`, `${title} ${description}`)
      );

      return {
        id: doc.id,
        title,
        location,
        category: String(data.category || input.category),
        ward: String(data.ward || input.ward),
        status: String(data.status || "new"),
        score
      };
    })
    .filter((candidate) => candidate.ward === input.ward.trim() && candidate.score >= 45)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return {
    duplicateFound: candidates.length > 0,
    duplicateCount: candidates.length,
    candidates,
    recommendedAction: candidates.length > 0 ? "support_existing" : "create_new"
  };
}
