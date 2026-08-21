# Sidra Academy Partner System - Actual Repo Overlay

Target repository: `sidraprimex/Sidra` (Next.js 15.5.x + Firebase 12 + firebase-admin 13).

This overlay is designed against the repository's current architecture:
- `app/page.tsx` renders `HomepageRenderer`.
- Firebase client access comes from `@/services/firebaseClient`.
- Trusted server APIs use `@/lib/server/firebaseAdmin` and Firebase bearer tokens.
- The project already uses App Router API routes and Firebase Admin on Vercel.

## What this pack adds

### Public
- `/academy-partnership` - luxury academy collaboration page.
- `/academy/register?invite=...` - invite-only academy registration.
- `/join-academy?ref=...` - academy referral registration.
- Homepage Academy Partnership CTA appended below the existing `HomepageRenderer`.

### Academy partner
- `/academy/dashboard`
- 6-month agreement visibility + expiry date.
- Renewal request from dashboard.
- Referral code + referral link.
- Registrations / approved members / eligible commission / settled commission metrics.
- Agreement PDF generation/download.
- Partner certificate generation/download.
- Active/suspended/terminated access state.
- Weekly marketing + student communication obligations shown from CMS.

### Admin
- `/admin/academies`
  - create private invitation links
  - approve/reject referred members
  - record onboarding fee received
  - settle commission
  - activate/suspend/terminate academies
  - approve renewal
- `/admin/academy-cms`
  - commission percentage
  - agreement duration
  - agreement version
  - renewal window
  - weekly reel/post requirement
  - student class/meeting communication requirement
  - agreement clauses
  - certificate title/subtitle
  - marketing rules
  - suspension/access rules

## Commission rules

Default CMS value is 25% of onboarding fee actually received by Sidra.

A mere registration is NEVER commission-eligible.

Commission becomes eligible only when:
1. the referred person is approved as an eligible member, AND
2. Sidra records that onboarding fee was actually received.

Rejected, duplicate, fraudulent, refunded, cancelled or merely registered leads do not create commission.

Sidra may increase or decrease the commission percentage for future approvals. A referral stores the percentage used when it becomes approved, so previously settled commission is not silently recalculated after a later CMS rate change.

## Agreement

Default term: 6 months.

Renewal can be requested from the academy dashboard. Continuation is subject to Sidra approval. Failure to follow active partner obligations can cause suspension or termination of academy access.

Default obligations include:
- minimum 1 Sidra partnership reel/post per week
- explain the Sidra partnership separately to students in at least one class/meeting touchpoint
- do not promise guaranteed sales, income, jobs, internships, admission, or financial returns
- use accurate Sidra-approved messaging

All of the above values/text are editable from Academy CMS.

## Important

This pack intentionally does NOT include the unrelated type/model/UI compatibility changes from the earlier wrong-repository work.

It only contains Academy Partner System files plus the minimal homepage CTA integration.
