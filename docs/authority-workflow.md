# Authority workflow

Phase 8 turns the authority dashboard into an operations workflow.

## What is included

- `/authority` loads live Firestore issues when the user is signed in.
- The dashboard keeps demo issues as a fallback when the live queue is empty or unavailable.
- Officials can select an issue from the priority queue.
- Officials can assign a department.
- Officials can move an issue through:
  - `validated`
  - `assigned`
  - `in-progress`
  - `resolved`
- Firestore stores the latest authority action metadata under `authority`.

## Firestore rules

The local `firestore.rules` file now permits signed-in users to update only authority workflow fields:

- `status`
- `assignedDepartment`
- `nextAction`
- `authority`
- `updatedAt`

Publish the updated rules in Firebase Console before testing live authority updates.

## Still pending

This phase does not add custom Firebase Auth roles or admin-only claims. For the hackathon build, any signed-in user can use the authority workflow until role-based access is added.
