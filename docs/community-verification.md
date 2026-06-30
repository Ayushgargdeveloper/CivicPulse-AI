# Community verification

Phase 7 connects the public issues feed to Firebase and lets signed-in residents confirm existing issues.

## What is included

- `/issues` loads live Firestore issues for authenticated users.
- The demo issue cards remain as a fallback when Firestore is empty or unavailable.
- `/issues/[id]` can display a live Firestore issue by document ID.
- Residents can confirm an issue once.
- Each confirmation creates `issues/{issueId}/confirmations/{uid}` and increments the issue confirmation count.

## Firestore security

The local `firestore.rules` file now allows signed-in users to:

- read issues
- create their own issue reports
- increment only the `confirmations` field by one
- create only their own confirmation document

## Still pending

This phase does not yet add authority assignment, status updates, SLA timers, or map clustering. Those belong to the next authority workflow phase.
