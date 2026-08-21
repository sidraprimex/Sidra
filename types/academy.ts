export type AcademyStatus =
  | "pending"
  | "active"
  | "suspended"
  | "terminated"
  | "expired";

export type AcademyRenewalStatus =
  | "none"
  | "requested"
  | "approved"
  | "rejected";

export type AcademyReferralStatus =
  | "registered"
  | "underReview"
  | "approved"
  | "rejected"
  | "refunded"
  | "duplicate"
  | "fraudulent";

export type AcademyCommissionStatus =
  | "notEligible"
  | "eligible"
  | "settled";

export interface AcademyPartnerProfile {
  readonly id: string;
  readonly uid: string;
  readonly academyName: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly country: string;
  readonly city: string;
  readonly website?: string;
  readonly instagram?: string;
  readonly studentStrength?: string;
  readonly profilePhotoUrl?: string;
  readonly categories: readonly string[];
  readonly status: AcademyStatus;
  readonly referralCode: string;
  readonly agreementVersion: string;
  readonly agreementAcceptedAt: string;
  readonly agreementSnapshot: string;
  readonly agreementStartedAt: string;
  readonly agreementExpiresAt: string;
  readonly renewalStatus: AcademyRenewalStatus;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface AcademyReferral {
  readonly id: string;
  readonly academyId: string;
  readonly referralCode: string;
  readonly studentName: string;
  readonly studentEmail: string;
  readonly studentPhone?: string;
  readonly status: AcademyReferralStatus;
  readonly onboardingFeeReceivedPaise: number;
  readonly commissionPercentLocked?: number;
  readonly commissionAmountPaise: number;
  readonly commissionStatus: AcademyCommissionStatus;
  readonly createdAt: string;
  readonly approvedAt?: string;
  readonly settledAt?: string;
}

export interface AcademyInvite {
  readonly token: string;
  readonly academyName?: string;
  readonly email?: string;
  readonly expiresAt: string;
  readonly used: boolean;
  readonly createdAt: string;
  readonly createdBy: string;
}

export interface AcademyCmsConfig {
  readonly agreementTitle: string;
  readonly agreementVersion: string;
  readonly agreementMonths: number;
  readonly commissionPercent: number;
  readonly renewalWindowDays: number;
  readonly weeklyReelMinimum: number;
  readonly studentMeetingRequirement: string;
  readonly partnershipIntro: string;
  readonly commissionTerms: readonly string[];
  readonly obligations: readonly string[];
  readonly marketingRules: readonly string[];
  readonly suspensionRules: readonly string[];
  readonly certificateTitle: string;
  readonly certificateSubtitle: string;
  readonly certificateBody: string;
  readonly updatedAt?: string;
  readonly updatedBy?: string;
}

export interface AcademyDashboardData {
  readonly academy: AcademyPartnerProfile;
  readonly cms: AcademyCmsConfig;
  readonly referrals: readonly AcademyReferral[];
  readonly metrics: {
    readonly registrations: number;
    readonly approvedMembers: number;
    readonly eligibleCommissionPaise: number;
    readonly settledCommissionPaise: number;
    readonly totalEarnedPaise: number;
  };
}
