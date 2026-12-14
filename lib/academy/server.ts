import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import {
  requireRole,
  requireServerIdentity,
  sidraAdminDb,
} from "@/lib/server/firebaseAdmin";
import { verifyFirebaseRequest } from "@/lib/server/firebaseIdentity";
import { academyAgreementText } from "@/lib/academy/agreementText";
import { academyCommissionRate, DEFAULT_ACADEMY_CMS } from "@/lib/academy/defaultConfig";
import type {
  AcademyCmsConfig,
  AcademyDashboardData,
  AcademyPartnerProfile,
  AcademyReferral,
} from "@/types/academy";

const ACADEMIES = "academyPartners";
const REFERRALS = "academyReferrals";
const INVITES = "academyInvites";
const SETTINGS = "academySettings";

function iso(value: unknown): string {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as { toDate?: unknown }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === "string") return value;
  return new Date().toISOString();
}

function addMonthsIso(source: Date, months: number): string {
  const next = new Date(source);
  next.setUTCMonth(next.getUTCMonth() + months);
  return next.toISOString();
}

function randomToken(bytes = 24): string {
  const alphabet =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  let output = "";
  for (let i = 0; i < bytes; i += 1) {
    output += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return output;
}

function referralCode(academyName: string): string {
  const prefix = academyName
    .replace(/[^A-Za-z0-9]/g, "")
    .slice(0, 5)
    .toUpperCase()
    .padEnd(3, "X");
  return `${prefix}-${randomToken(6).toUpperCase()}`;
}

export async function academyCms(): Promise<AcademyCmsConfig> {
  const snapshot = await sidraAdminDb()
    .collection(SETTINGS)
    .doc("default")
    .get();

  if (!snapshot.exists) return DEFAULT_ACADEMY_CMS;

  const saved = snapshot.data() as Partial<AcademyCmsConfig>;
  const legacyRate = typeof saved.commissionPercent === "number" && saved.commissionPercent > 10;
  return {
    ...DEFAULT_ACADEMY_CMS,
    ...saved,
    commissionPercent: academyCommissionRate(saved.commissionPercent),
    agreementVersion: legacyRate ? DEFAULT_ACADEMY_CMS.agreementVersion : (saved.agreementVersion ?? DEFAULT_ACADEMY_CMS.agreementVersion),
    commissionTerms: legacyRate ? DEFAULT_ACADEMY_CMS.commissionTerms : (saved.commissionTerms ?? DEFAULT_ACADEMY_CMS.commissionTerms).map(term => term.replace(/25\s*%/g, "10%")),
    obligations:
      (snapshot.data()?.obligations as readonly string[] | undefined) ??
      DEFAULT_ACADEMY_CMS.obligations,
    marketingRules:
      (snapshot.data()?.marketingRules as readonly string[] | undefined) ??
      DEFAULT_ACADEMY_CMS.marketingRules,
    suspensionRules:
      (snapshot.data()?.suspensionRules as readonly string[] | undefined) ??
      DEFAULT_ACADEMY_CMS.suspensionRules,
  };
}

export async function requireAcademy(request: Request): Promise<{
  uid: string;
  academyId: string;
  profile: AcademyPartnerProfile;
}> {
  const identity = await verifyFirebaseRequest(request);
  const query = await sidraAdminDb()
    .collection(ACADEMIES)
    .where("uid", "==", identity.uid)
    .limit(1)
    .get();

  if (query.empty) throw new Error("ACADEMY_NOT_FOUND");

  const doc = query.docs[0];
  const raw = doc.data();

  const profile: AcademyPartnerProfile = {
    ...(raw as Omit<AcademyPartnerProfile, "id">),
    id: doc.id,
    agreementAcceptedAt: iso(raw.agreementAcceptedAt),
    agreementStartedAt: iso(raw.agreementStartedAt),
    agreementExpiresAt: iso(raw.agreementExpiresAt),
    createdAt: iso(raw.createdAt),
    updatedAt: iso(raw.updatedAt),
  };

  if (["suspended", "terminated"].includes(profile.status)) {
    throw new Error("ACADEMY_ACCESS_DENIED");
  }

  return { uid: identity.uid, academyId: doc.id, profile };
}

export async function academyDashboard(
  request: Request,
): Promise<AcademyDashboardData> {
  const { academyId, profile } = await requireAcademy(request);
  const cms = await academyCms();
  const snapshot = await sidraAdminDb()
    .collection(REFERRALS)
    .where("academyId", "==", academyId)
    .get();

  const referrals: AcademyReferral[] = snapshot.docs
    .map((doc) => {
      const raw = doc.data();
      return {
        ...(raw as Omit<AcademyReferral, "id">),
        id: doc.id,
        createdAt: iso(raw.createdAt),
        approvedAt: raw.approvedAt ? iso(raw.approvedAt) : undefined,
        settledAt: raw.settledAt ? iso(raw.settledAt) : undefined,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const approved = referrals.filter(
    (referral) => referral.status === "approved",
  );
  const eligible = referrals.filter(
    (referral) => referral.commissionStatus === "eligible",
  );
  const settled = referrals.filter(
    (referral) => referral.commissionStatus === "settled",
  );

  return {
    academy: profile,
    cms,
    referrals,
    metrics: {
      registrations: referrals.length,
      approvedMembers: approved.length,
      eligibleCommissionPaise: eligible.reduce(
        (sum, item) => sum + item.commissionAmountPaise,
        0,
      ),
      settledCommissionPaise: settled.reduce(
        (sum, item) => sum + item.commissionAmountPaise,
        0,
      ),
      totalEarnedPaise: settled.reduce(
        (sum, item) => sum + item.commissionAmountPaise,
        0,
      ),
    },
  };
}

export async function activateAcademy(
  request: Request,
  input: {
    invite: string;
    academyName: string;
    contactName: string;
    phone: string;
    country: string;
    city: string;
    website?: string;
    instagram?: string;
    studentStrength?: string;
    categories: readonly string[];
    agreementAccepted: boolean;
  },
): Promise<{ academyId: string; referralCode: string }> {
  const identity = await verifyFirebaseRequest(request);
  if (!identity.emailVerified) throw new Error("EMAIL_NOT_VERIFIED");
  if (!input.agreementAccepted) throw new Error("AGREEMENT_REQUIRED");

  const inviteRef = sidraAdminDb().collection(INVITES).doc(input.invite);
  const inviteSnap = await inviteRef.get();
  if (!inviteSnap.exists) throw new Error("INVITE_INVALID");

  const invite = inviteSnap.data() ?? {};
  if (invite.used === true) throw new Error("INVITE_USED");
  if (
    invite.expiresAt &&
    new Date(iso(invite.expiresAt)).getTime() < Date.now()
  ) {
    throw new Error("INVITE_EXPIRED");
  }
  if (
    invite.email &&
    identity.email &&
    String(invite.email).toLowerCase() !== identity.email.toLowerCase()
  ) {
    throw new Error("INVITE_EMAIL_MISMATCH");
  }

  const existing = await sidraAdminDb()
    .collection(ACADEMIES)
    .where("uid", "==", identity.uid)
    .limit(1)
    .get();
  if (!existing.empty) {
    return {
      academyId: existing.docs[0].id,
      referralCode: String(existing.docs[0].data().referralCode ?? ""),
    };
  }

  const cms = await academyCms();
  const now = new Date();
  const code = referralCode(input.academyName);
  const agreementSnapshot = academyAgreementText(cms, {
    academyName: input.academyName,
    contactName: input.contactName,
    email: identity.email ?? "",
    agreementStartedAt: now.toISOString(),
    agreementExpiresAt: addMonthsIso(now, cms.agreementMonths),
  });

  const ref = sidraAdminDb().collection(ACADEMIES).doc();
  await sidraAdminDb().runTransaction(async (transaction) => {
    transaction.set(ref, {
      uid: identity.uid,
      academyName: input.academyName.trim(),
      contactName: input.contactName.trim(),
      email: identity.email ?? "",
      phone: input.phone.trim(),
      country: input.country.trim(),
      city: input.city.trim(),
      website: input.website?.trim() || "",
      instagram: input.instagram?.trim() || "",
      studentStrength: input.studentStrength?.trim() || "",
      categories: [...input.categories],
      status: "active",
      referralCode: code,
      agreementVersion: cms.agreementVersion,
      agreementAcceptedAt: FieldValue.serverTimestamp(),
      agreementSnapshot,
      agreementStartedAt: now,
      agreementExpiresAt: new Date(addMonthsIso(now, cms.agreementMonths)),
      renewalStatus: "none",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    transaction.update(inviteRef, {
      used: true,
      usedBy: identity.uid,
      usedAt: FieldValue.serverTimestamp(),
    });
  });

  return { academyId: ref.id, referralCode: code };
}

export async function createReferral(input: {
  referralCode: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
}): Promise<{ referralId: string }> {
  const academy = await sidraAdminDb()
    .collection(ACADEMIES)
    .where("referralCode", "==", input.referralCode.trim().toUpperCase())
    .where("status", "==", "active")
    .limit(1)
    .get();

  if (academy.empty) throw new Error("REFERRAL_CODE_INVALID");

  const academyDoc = academy.docs[0];
  const ref = sidraAdminDb().collection(REFERRALS).doc();

  await ref.set({
    academyId: academyDoc.id,
    referralCode: input.referralCode.trim().toUpperCase(),
    studentName: input.studentName.trim(),
    studentEmail: input.studentEmail.trim().toLowerCase(),
    studentPhone: input.studentPhone?.trim() || "",
    status: "registered",
    onboardingFeeReceivedPaise: 0,
    commissionAmountPaise: 0,
    commissionStatus: "notEligible",
    createdAt: FieldValue.serverTimestamp(),
  });

  return { referralId: ref.id };
}

export async function updateAcademyProfile(
  request: Request,
  input: {
    academyName: string;
    contactName: string;
    phone: string;
    country: string;
    city: string;
    website?: string;
    instagram?: string;
    studentStrength?: string;
    profilePhotoUrl?: string;
  },
): Promise<AcademyPartnerProfile> {
  const { academyId } = await requireAcademy(request);

  const academyName = input.academyName.trim();
  const contactName = input.contactName.trim();

  if (academyName.length < 2) {
    throw new Error("ACADEMY_NAME_REQUIRED");
  }

  if (contactName.length < 2) {
    throw new Error("CONTACT_NAME_REQUIRED");
  }

  const ref = sidraAdminDb()
    .collection(ACADEMIES)
    .doc(academyId);

  await ref.update({
    academyName,
    contactName,
    phone: input.phone.trim(),
    country: input.country.trim(),
    city: input.city.trim(),
    website: input.website?.trim() || "",
    instagram: input.instagram?.trim() || "",
    studentStrength: input.studentStrength?.trim() || "",
    profilePhotoUrl: input.profilePhotoUrl?.trim() || "",
    updatedAt: FieldValue.serverTimestamp(),
  });

  const updated = await ref.get();
  const raw = updated.data() ?? {};

  return {
    ...(raw as Omit<AcademyPartnerProfile, "id">),
    id: updated.id,
    agreementAcceptedAt: iso(raw.agreementAcceptedAt),
    agreementStartedAt: iso(raw.agreementStartedAt),
    agreementExpiresAt: iso(raw.agreementExpiresAt),
    createdAt: iso(raw.createdAt),
    updatedAt: iso(raw.updatedAt),
  };
}

export async function requestRenewal(
  request: Request,
): Promise<void> {
  const { academyId } = await requireAcademy(request);
  await sidraAdminDb().collection(ACADEMIES).doc(academyId).update({
    renewalStatus: "requested",
    renewalRequestedAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
}

export async function requireAcademyAdmin(request: Request) {
  const identity = await requireServerIdentity(request);
  requireRole(identity, ["superAdmin", "admin"]);
  return identity;
}

export async function createAcademyInvite(
  request: Request,
  input: { academyName?: string; email?: string; expiresInDays?: number },
): Promise<{ token: string; expiresAt: string }> {
  const identity = await requireAcademyAdmin(request);
  const token = randomToken(28);
  const expiresAt = new Date(
    Date.now() + Math.max(1, Math.min(input.expiresInDays ?? 14, 60)) * 86400000,
  );

  await sidraAdminDb().collection(INVITES).doc(token).set({
    academyName: input.academyName?.trim() || "",
    email: input.email?.trim().toLowerCase() || "",
    expiresAt,
    used: false,
    createdAt: FieldValue.serverTimestamp(),
    createdBy: identity.uid,
  });

  return { token, expiresAt: expiresAt.toISOString() };
}

export async function adminAcademySnapshot(request: Request) {
  await requireAcademyAdmin(request);
  const [academiesSnap, referralsSnap, cms] = await Promise.all([
    sidraAdminDb().collection(ACADEMIES).orderBy("createdAt", "desc").limit(250).get(),
    sidraAdminDb().collection(REFERRALS).orderBy("createdAt", "desc").limit(500).get(),
    academyCms(),
  ]);

  return {
    cms,
    academies: academiesSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      agreementStartedAt: iso(doc.data().agreementStartedAt),
      agreementExpiresAt: iso(doc.data().agreementExpiresAt),
      createdAt: iso(doc.data().createdAt),
    })),
    referrals: referralsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: iso(doc.data().createdAt),
      approvedAt: doc.data().approvedAt ? iso(doc.data().approvedAt) : undefined,
      settledAt: doc.data().settledAt ? iso(doc.data().settledAt) : undefined,
    })),
  };
}

export async function adminUpdateAcademy(
  request: Request,
  input:
    | { action: "academy-status"; academyId: string; status: "active" | "suspended" | "terminated" }
    | { action: "renew"; academyId: string }
    | { action: "referral-decision"; referralId: string; status: "approved" | "rejected"; onboardingFeeReceivedPaise?: number }
    | { action: "settle-commission"; referralId: string },
): Promise<void> {
  const identity = await requireAcademyAdmin(request);
  const db = sidraAdminDb();

  if (input.action === "academy-status") {
    await db.collection(ACADEMIES).doc(input.academyId).update({
      status: input.status,
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: identity.uid,
    });
    return;
  }

  if (input.action === "renew") {
    const cms = await academyCms();
    const academyRef = db.collection(ACADEMIES).doc(input.academyId);
    const snap = await academyRef.get();
    if (!snap.exists) throw new Error("ACADEMY_NOT_FOUND");
    const now = new Date();
    await academyRef.update({
      status: "active",
      renewalStatus: "approved",
      agreementVersion: cms.agreementVersion,
      agreementStartedAt: now,
      agreementExpiresAt: new Date(addMonthsIso(now, cms.agreementMonths)),
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: identity.uid,
    });
    return;
  }

  const referralRef = db.collection(REFERRALS).doc(input.referralId);
  const referralSnap = await referralRef.get();
  if (!referralSnap.exists) throw new Error("REFERRAL_NOT_FOUND");
  const referral = referralSnap.data() ?? {};

  if (input.action === "referral-decision") {
    if (referral.commissionStatus === "eligible" || referral.commissionStatus === "settled") throw new Error("COMMISSION_ALREADY_LOCKED");
    if (input.status === "rejected") {
      await referralRef.update({
        status: "rejected",
        commissionStatus: "notEligible",
        commissionAmountPaise: 0,
        reviewedAt: FieldValue.serverTimestamp(),
        reviewedBy: identity.uid,
      });
      return;
    }

    const fee = Math.max(0, Math.round(input.onboardingFeeReceivedPaise ?? 0));
    if (fee <= 0) throw new Error("ONBOARDING_FEE_REQUIRED");
    const cms = await academyCms();
    const percent = cms.commissionPercent;
    const commission = Math.round((fee * percent) / 100);

    await referralRef.update({
      status: "approved",
      onboardingFeeReceivedPaise: fee,
      commissionPercentLocked: percent,
      commissionAmountPaise: commission,
      commissionStatus: "eligible",
      approvedAt: FieldValue.serverTimestamp(),
      approvedBy: identity.uid,
    });
    return;
  }

  if (referral.status !== "approved" || referral.commissionStatus !== "eligible") {
    throw new Error("COMMISSION_NOT_ELIGIBLE");
  }

  await referralRef.update({
    commissionStatus: "settled",
    settledAt: FieldValue.serverTimestamp(),
    settledBy: identity.uid,
  });
}

export async function saveAcademyCms(
  request: Request,
  input: AcademyCmsConfig,
): Promise<void> {
  const identity = await requireAcademyAdmin(request);
  await sidraAdminDb().collection(SETTINGS).doc("default").set(
    {
      ...input,
      commissionPercent: academyCommissionRate(input.commissionPercent),
      commissionTerms: input.commissionTerms.map(term => term.replace(/25\s*%/g, "10%")),
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: identity.uid,
    },
    { merge: true },
  );
}
