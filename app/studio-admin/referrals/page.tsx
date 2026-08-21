"use client";

import { AccountShell } from "@/components/account/AccountShell";
import { PartnerReferralDashboard } from "@/components/referrals/PartnerReferralDashboard";

export default function SellerReferralsPage(): React.JSX.Element {
  return (
    <AccountShell mode="seller" eyebrow="SIDRA STUDIO" title="Referrals">
      <PartnerReferralDashboard
        endpoint="/api/referrals/seller-dashboard"
        heading="Grow Sidra with your Studio referral link"
      />
    </AccountShell>
  );
}
