# Authentication

Phase 3 adds Firebase Authentication wiring for:

- Email and password sign-in
- Email and password registration
- Google popup sign-in
- Auth state tracking
- Sign-out

## Firebase Console Setup

1. Open Firebase Console.
2. Go to Authentication.
3. Enable Email/Password.
4. Enable Google.
5. Add your development domain, usually `localhost`, to authorized domains if it is not already present.

## Phase Boundary

This phase does not create Firestore user profiles, authority roles, or protected issue workflows. Those will be added in later phases after the reporting data model is introduced.
