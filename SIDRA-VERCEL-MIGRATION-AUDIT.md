# Sidra Vercel Backend Repair Audit

## Runtime decision
Trusted application actions stay on Next.js/Vercel API routes. Firebase remains the datastore/auth layer (Auth + Firestore and any Storage still in use). Firebase Cloud Functions are not required by the browser runtime.

## Important clarification
Firestore Security Rules are separate from Cloud Functions. A Blaze billing plan is not required merely to deploy Firestore rules. Keep rules deployed because Vercel Admin SDK bypasses Firestore rules while browser Firestore reads/writes are still governed by them.

## What this repair changes
- Removes Firebase Functions SDK/runtime from the browser Firebase service bundle.
- Keeps `callSidraFunction()` as a compatibility name, but it routes to `/api/backend/[action]` on Vercel.
- Adds `/api/health/backend` to verify Vercel can initialize Firebase Admin and reach Firestore.
- Improves backend errors so missing Vercel credentials are distinguishable from deployment/network failures.
- Keeps legacy `firebase/functions/src` only as historical/reference code; production callers use Vercel routes.

## Required Vercel production environment
Use `FIREBASE_SERVICE_ACCOUNT_JSON` (recommended) OR all three: `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`.
Also keep the `NEXT_PUBLIC_FIREBASE_*` browser variables for Firebase Auth/Firestore client initialization.

After changing Vercel environment variables, redeploy and open `/api/health/backend`. Expected JSON: `{ "ok": true, "runtime": "vercel", "firebaseAdmin": "connected" }`.
