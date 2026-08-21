import type { AcademyCmsConfig } from "@/types/academy";

export const DEFAULT_ACADEMY_CMS: AcademyCmsConfig = {
  agreementTitle: "Sidra Academy Partnership Agreement",
  agreementVersion: "2026.08",
  agreementMonths: 6,
  commissionPercent: 25,
  renewalWindowDays: 30,
  weeklyReelMinimum: 1,
  studentMeetingRequirement:
    "The Academy must explain the Sidra partnership separately to students through at least one class, meeting or dedicated partner-information touchpoint.",
  partnershipIntro:
    "Sidra collaborates with selected academies to give students access to the Sidra ecosystem, partner resources and approved opportunities. The Academy remains responsible for accurate representation of the partnership.",
  commissionTerms: [
    "Registration alone does not create commission eligibility.",
    "Commission is calculated only for a referred member approved by Sidra after the onboarding fee has actually been received by Sidra.",
    "The default commission is 25% of the onboarding fee actually received for the approved referred member.",
    "Duplicate, rejected, fraudulent, refunded or cancelled referrals are not commission-eligible.",
    "Sidra may increase or decrease the commission rate for future approvals. A referral's approved commission rate is locked at approval and previously settled commission is not retroactively reduced merely because a later CMS rate changes.",
    "Eligible commission is settled only after Sidra marks the referral as eligible and completes settlement.",
  ],
  obligations: [
    "Publish at least 1 Sidra partnership reel/post every week unless the CMS requirement is changed by Sidra.",
    "Explain the Sidra partnership separately to students in classes/meetings instead of silently adding a link or code.",
    "Use accurate Sidra-approved claims and clearly explain what students receive and what requires separate approval.",
    "Keep academy profile, contact information and partner communications current.",
    "Do not misuse referral links, create fake referrals or self-refer for commission.",
  ],
  marketingRules: [
    "Do not guarantee sales, income, employment, internship, admission, profit or financial returns.",
    "Do not present every registration as an approved Sidra member.",
    "Use Sidra branding only for the active partnership and stop using it after suspension, termination or expiry unless renewed.",
    "Partnership reels/posts and student communications must be truthful and consistent with current CMS terms.",
  ],
  suspensionRules: [
    "Sidra may suspend academy access for material non-compliance, misleading promotion, referral abuse, fraud or repeated failure to follow current partnership obligations.",
    "A terminated or expired academy may lose dashboard, referral, certificate and partnership-brand access.",
    "The partnership term is 6 months by default and continuation requires renewal approval.",
  ],
  certificateTitle: "Sidra Academy Partner Certificate",
  certificateSubtitle: "Authorized Academy Collaboration",
  certificateBody:
    "This certifies that the named academy is an active Sidra Academy Partner for the agreement period shown below.",
};
