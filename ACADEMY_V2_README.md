# Sidra Academy Dashboard V2

Overlay for current `sidraprimex/Sidra` main branch.

Includes:
- Academy Login (email/password + Google)
- existing buyer/seller account can become Academy partner from invitation
- new-account signup from invitation
- readable auth/error states
- separate Academy dashboard menu matching Sidra buyer/seller/admin shell
- separate Overview, Referrals, Agreement, Certificate, Earnings/Withdrawals and Profile pages
- agreement readable as a dedicated page + PDF download
- certificate dedicated page + PDF download
- admin Academy profile/detail page
- Academy withdrawal request + admin settlement
- desktop/mobile main navigation Academy entry
- Academy admin menu integration

Apply from repo root:

```bash
unzip -o Sidra_Academy_Dashboard_V2_COMPLETE.zip
bash APPLY_ACADEMY_V2.sh
rm -rf .next
rm -f tsconfig.tsbuildinfo
npx tsc --noEmit
npm run build
```

Do not commit until typecheck and build pass.
