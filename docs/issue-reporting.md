# Issue Reporting

Phase 4 connects the citizen report form to Firebase.

## What Is Enabled

- Signed-in users can submit issue reports.
- Optional issue images upload to Firebase Storage.
- Report metadata writes to the `issues` Firestore collection.
- New reports start with `status: "new"` and `priority: "low"`.
- AI analysis fields are placeholders for Phase 5.

## Firebase Console Steps

Deploy the updated `firestore.rules` and `storage.rules` before testing real writes outside the local app.

The current rules allow:

- Authenticated users to read issue documents.
- Authenticated users to create issue documents where `reporterId` equals their Firebase Auth UID.
- Authenticated users to upload images only under `issue-images/{uid}/`.

## Phase Boundary

This phase does not add Gemini analysis, duplicate detection, priority scoring, community confirmations, authority status updates, or maps.
