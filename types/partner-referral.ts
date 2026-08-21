export type PartnerReferrerType = "academy" | "seller";
export type PartnerReferralStage =
  | "registration"
  | "approved"
  | "payment"
  | "completed"
  | "rejected";
export type PartnerReferralCommissionStatus =
  | "notEligible"
  | "eligible"
  | "settled";

export interface PartnerReferralRow {
  readonly id: string;
  readonly applicationId: string;
  readonly applicantUid: string;
  readonly applicantName: string;
  readonly applicantEmail: string;
  readonly studioName: string;
  readonly referralCode: string;
  readonly referrerType: PartnerReferrerType;
  readonly referrerId: string;
  readonly referrerName: string;
  readonly stage: PartnerReferralStage;
  readonly sellerApplicationStatus: string;
  readonly onboardingFeePaise: number;
  readonly onboardingPaidPaise: number;
  readonly commissionPercent: number;
  readonly commissionAmountPaise: number;
  readonly commissionStatus: PartnerReferralCommissionStatus;
  readonly createdAt: string;
}

export interface PartnerReferralDashboard {
  readonly referralCode: string;
  readonly referralLink: string;
  readonly commissionPercent: number;
  readonly registrations: number;
  readonly approved: number;
  readonly awaitingPayment: number;
  readonly completed: number;
  readonly eligibleCommissionPaise: number;
  readonly settledCommissionPaise: number;
  readonly referrals: readonly PartnerReferralRow[];
}
