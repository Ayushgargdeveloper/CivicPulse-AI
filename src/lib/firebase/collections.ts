export const firebaseCollections = {
  issues: "issues",
  issueConfirmations: "issueConfirmations",
  users: "users",
  departments: "departments",
  auditEvents: "auditEvents"
} as const;

export type FirebaseCollection = (typeof firebaseCollections)[keyof typeof firebaseCollections];
