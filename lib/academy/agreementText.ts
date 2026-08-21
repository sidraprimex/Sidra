import type {
  AcademyCmsConfig,
  AcademyPartnerProfile,
} from "@/types/academy";

export function academyAgreementText(
  cms: AcademyCmsConfig,
  academy?: Pick<
    AcademyPartnerProfile,
    | "academyName"
    | "contactName"
    | "email"
    | "agreementStartedAt"
    | "agreementExpiresAt"
  >,
): string {
  const academyName = academy?.academyName ?? "[ACADEMY NAME]";
  const contact = academy?.contactName ?? "[AUTHORIZED CONTACT]";
  const email = academy?.email ?? "[EMAIL]";
  const start = academy?.agreementStartedAt ?? "[START DATE]";
  const expiry = academy?.agreementExpiresAt ?? "[EXPIRY DATE]";

  return [
    cms.agreementTitle,
    `Agreement version: ${cms.agreementVersion}`,
    "",
    `Academy: ${academyName}`,
    `Authorized contact: ${contact}`,
    `Email: ${email}`,
    `Term: ${cms.agreementMonths} months`,
    `Start: ${start}`,
    `Expiry: ${expiry}`,
    "",
    "1. Partnership scope",
    cms.partnershipIntro,
    "",
    "2. Commission",
    ...cms.commissionTerms.map((term, index) => `2.${index + 1} ${term}`),
    "",
    "3. Academy obligations",
    ...cms.obligations.map((term, index) => `3.${index + 1} ${term}`),
    "",
    "4. Marketing and student communication",
    `4.1 Minimum weekly Sidra reel/post requirement: ${cms.weeklyReelMinimum}.`,
    `4.2 ${cms.studentMeetingRequirement}`,
    ...cms.marketingRules.map((term, index) => `4.${index + 3} ${term}`),
    "",
    "5. Duration and renewal",
    `5.1 The default agreement term is ${cms.agreementMonths} months.`,
    `5.2 Renewal may be requested from the Academy Dashboard and is subject to Sidra approval.`,
    `5.3 The current renewal window is ${cms.renewalWindowDays} days before expiry, unless Sidra changes it in CMS.`,
    "",
    "6. Suspension, termination and access",
    ...cms.suspensionRules.map((term, index) => `6.${index + 1} ${term}`),
    "",
    "7. Acceptance",
    "By accepting this agreement during academy activation, the Academy confirms that it has reviewed the current terms, will communicate the partnership accurately, and understands that registration alone does not create commission entitlement.",
  ].join("\n");
}
