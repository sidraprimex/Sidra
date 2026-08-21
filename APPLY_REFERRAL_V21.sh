#!/usr/bin/env bash
set -euo pipefail

python - <<'PY'
from pathlib import Path

# 1. Persist referral metadata in SellerApplication type.
p = Path("types/seller-application.ts")
t = p.read_text()
anchor = "  paymentReference: string | null;\n"
addition = '''  referralCode?: string | null;
  referralSourceType?: "academy" | "seller" | null;
  referralSourceId?: string | null;
'''
if addition.strip() not in t:
    if anchor not in t:
        raise SystemExit("❌ seller application type anchor not found")
    t = t.replace(anchor, anchor + addition, 1)
p.write_text(t)
print("✅ types/seller-application.ts")

# 2. Seller application form accepts referral code and attaches it server-side.
p = Path("components/seller-onboarding/SellerApplicationForm.tsx")
t = p.read_text()

if 'import { referralApi } from "@/lib/referrals/client";' not in t:
    t = t.replace(
        'import { submitSellerApplication } from "@/services/sellerApplicationService";',
        'import { submitSellerApplication } from "@/services/sellerApplicationService";\nimport { referralApi } from "@/lib/referrals/client";',
        1,
    )

t = t.replace(
'''  onSubmissionStateChange?: (submitting: boolean) => void;
}''',
'''  onSubmissionStateChange?: (submitting: boolean) => void;
  referralCode?: string;
}''',
1,
)

t = t.replace(
'''  onSubmissionStateChange,
}: Props): React.JSX.Element {''',
'''  onSubmissionStateChange,
  referralCode = "",
}: Props): React.JSX.Element {''',
1,
)

old = '''      setStage("Application submitted. Opening your tracking page...");
      onSubmitted(id);'''
new = '''      if (referralCode.trim()) {
        setStage("Connecting your referral source...");
        await referralApi("/api/referrals/attach", {
          method: "POST",
          body: JSON.stringify({
            applicationId: id,
            referralCode: referralCode.trim(),
          }),
        });
      }

      setStage("Application submitted. Opening your tracking page...");
      onSubmitted(id);'''
if old not in t:
    raise SystemExit("❌ SellerApplicationForm submit anchor not found")
t = t.replace(old, new, 1)
p.write_text(t)
print("✅ components/seller-onboarding/SellerApplicationForm.tsx")

# 3. /sell-on-sidra accepts ?ref=CODE and locks it into application.
p = Path("app/sell-on-sidra/page.tsx")
t = p.read_text()

t = t.replace(
    'import { useRouter } from "next/navigation";',
    'import { useRouter, useSearchParams } from "next/navigation";',
    1,
)

t = t.replace(
'''  const router = useRouter();
  const { user, profile, loading } = useAuth();''',
'''  const router = useRouter();
  const searchParams = useSearchParams();
  const referralCode = (searchParams.get("ref") ?? "").trim().toUpperCase();
  const { user, profile, loading } = useAuth();''',
1,
)

t = t.replace(
'''                    email={user.email ?? ""}
                    onSubmissionStateChange''',
'''                    email={user.email ?? ""}
                    referralCode={referralCode}
                    onSubmissionStateChange''',
1,
)

p.write_text(t)
print("✅ app/sell-on-sidra/page.tsx")

# 4. Add seller referral dashboard to Studio menu.
p = Path("components/account/AccountShell.tsx")
t = p.read_text()
if '["Referrals","/studio-admin/referrals"]' not in t:
    anchor = '["Analytics","/studio-admin/analytics"],["Coupons"'
    if anchor not in t:
        raise SystemExit("❌ seller menu anchor not found")
    t = t.replace(
        anchor,
        '["Analytics","/studio-admin/analytics"],["Referrals","/studio-admin/referrals"],["Coupons"',
        1,
    )
p.write_text(t)
print("✅ seller referral menu")

# 5. Academy referrals page: append real seller-onboarding referral panel.
p = Path("app/academy/referrals/page.tsx")
t = p.read_text()

if 'AcademySellerReferralPanel' not in t:
    t = t.replace(
        'import { useAcademyDashboard } from "@/components/academy/useAcademyDashboard";',
        'import { useAcademyDashboard } from "@/components/academy/useAcademyDashboard";\nimport { AcademySellerReferralPanel } from "@/components/academy/AcademySellerReferralPanel";',
        1,
    )

    marker = '  </AcademyShell>;'
    if marker in t:
        t = t.replace(
            marker,
            '''    <div className="mt-7">
      <AcademySellerReferralPanel />
    </div>
  </AcademyShell>;''',
            1,
        )
    else:
        marker = '</AcademyShell>'
        if marker not in t:
            raise SystemExit("❌ Academy referrals shell anchor not found")
        t = t.replace(
            marker,
            '''<div className="mt-7"><AcademySellerReferralPanel /></div>
  </AcademyShell>''',
            1,
        )

p.write_text(t)
print("✅ Academy referral tracking")
PY

echo
echo "Referral V2.1 applied."
echo "Run typecheck, then production build. Do not commit before both pass."
