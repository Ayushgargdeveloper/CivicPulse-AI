# Firebase Setup

Phase 2 adds the Firebase client SDK and safe baseline configuration only.

## Create Firebase Project

1. Create a Firebase project in the Firebase Console.
2. Add a Web app for CivicPulse AI.
3. Enable Cloud Firestore.
4. Enable Firebase Storage.
5. Authentication is configured in Phase 3.

## Local Environment

Copy `.env.example` to `.env.local` and fill in the `NEXT_PUBLIC_FIREBASE_*` values from the Firebase web app config.

The Firebase client modules are intentionally lazy. The app can still run the Phase 1 mock UI without Firebase environment variables, and Firebase will only validate config when a Firebase service is requested.

## Rules

`firestore.rules` and `storage.rules` are locked by default. Later phases will open the minimum required access once authentication, issue ownership, and authority roles are implemented.
