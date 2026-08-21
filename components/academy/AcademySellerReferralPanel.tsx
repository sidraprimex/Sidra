"use client";

import { PartnerReferralDashboard } from "@/components/referrals/PartnerReferralDashboard";

export function AcademySellerReferralPanel(): React.JSX.Element {
  return (
    <PartnerReferralDashboard
      endpoint="/api/referrals/academy-dashboard"
      heading="Seller onboarding referrals from your Academy"
    />
  );
}
