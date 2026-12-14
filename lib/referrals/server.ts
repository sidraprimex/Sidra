import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { sidraAdminAuth, sidraAdminDb } from "@/lib/server/firebaseAdmin";
import { academyCommissionRate } from "@/lib/academy/defaultConfig";
import type {
  PartnerReferralDashboard,
  PartnerReferralRow,
  PartnerReferralStage,
  PartnerReferrerType,
} from "@/types/partner-referral";

const REFERRALS = "partnerReferrals";
const SELLER_PROFILES = "sellerReferralProfiles";
const SELLER_APPLICATIONS = "sellerApplications";
const ACADEMIES = "academyPartners";
const STUDIOS = "studios";

function bearer(request: Request): string {
  const value = request.headers.get("authorization") ?? "";
  if (!value.startsWith("Bearer ")) throw new Error("AUTH_REQUIRED");
  return value.slice(7).trim();
}

async function currentUser(request: Request) {
  return sidraAdminAuth().verifyIdToken(bearer(request), true);
}

function iso(value: unknown): string {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as { toDate?: unknown }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return typeof value === "string" ? value : "";
}

function stageFor(status: string): PartnerReferralStage {
  if (["rejected", "submissionFailed"].includes(status)) return "rejected";
  if (status === "provisioned") return "completed";
  if (status === "paymentSubmitted") return "payment";
  if (status === "approved") return "approved";
  return "registration";
}

function sellerCode(): string {
  return `SIDRA-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

async function academyCommissionPercent(): Promise<number> {
  const db = sidraAdminDb();
  const cms = await db.collection("academySettings").doc("default").get();
  return academyCommissionRate(cms.data()?.commissionPercent);
}

async function resolveCode(code: string): Promise<{
  type: PartnerReferrerType;
  id: string;
  name: string;
  percent: number;
} | null> {
  const db = sidraAdminDb();
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;

  const academy = await db
    .collection(ACADEMIES)
    .where("referralCode", "==", normalized)
    .limit(1)
    .get();

  if (!academy.empty) {
    const doc = academy.docs[0]!;
    return {
      type: "academy",
      id: doc.id,
      name: String(doc.data().academyName ?? "Academy Partner"),
      percent: await academyCommissionPercent(),
    };
  }

  const seller = await db
    .collection(SELLER_PROFILES)
    .where("referralCode", "==", normalized)
    .limit(1)
    .get();

  if (!seller.empty) {
    const doc = seller.docs[0]!;
    return {
      type: "seller",
      id: String(doc.data().sellerUid ?? doc.id),
      name: String(doc.data().studioName ?? "Sidra Studio"),
      percent: Math.max(0, Math.min(25, Number(doc.data().commissionPercent ?? 15))),
    };
  }

  return null;
}

export async function attachPartnerReferral(
  request: Request,
  input: { applicationId: string; referralCode: string },
): Promise<{ attached: boolean }> {
  const authUser = await currentUser(request);
  const code = input.referralCode.trim().toUpperCase();
  if (!code) return { attached: false };

  const db = sidraAdminDb();
  const appRef = db.collection(SELLER_APPLICATIONS).doc(input.applicationId);
  const appSnap = await appRef.get();
  if (!appSnap.exists) throw new Error("SELLER_APPLICATION_NOT_FOUND");

  const app = appSnap.data() ?? {};
  if (String(app.uid ?? "") !== authUser.uid) throw new Error("FORBIDDEN");

  const source = await resolveCode(code);
  if (!source) throw new Error("INVALID_REFERRAL_CODE");
  if (source.type === "seller" && source.id === authUser.uid) {
    throw new Error("SELF_REFERRAL_NOT_ALLOWED");
  }

  const referralRef = db.collection(REFERRALS).doc(input.applicationId);
  const existing = await referralRef.get();
  if (existing.exists) return { attached: true };

  await referralRef.set({
    applicationId: input.applicationId,
    applicantUid: authUser.uid,
    applicantName: String(app.fullName ?? ""),
    applicantEmail: String(app.email ?? authUser.email ?? ""),
    studioName: String(app.studioName ?? ""),
    referralCode: code,
    referrerType: source.type,
    referrerId: source.id,
    referrerName: source.name,
    commissionPercent: source.percent,
    commissionAmountPaise: 0,
    commissionStatus: "notEligible",
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  await appRef.update({
    referralCode: code,
    referralSourceType: source.type,
    referralSourceId: source.id,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { attached: true };
}

async function row(id: string, data: Record<string, unknown>): Promise<PartnerReferralRow> {
  const db = sidraAdminDb();
  const applicationId = String(data.applicationId ?? id);
  const appSnap = await db.collection(SELLER_APPLICATIONS).doc(applicationId).get();
  const app = appSnap.data() ?? {};
  const status = String(app.status ?? "pending");
  const stage = stageFor(status);
  const fee = Math.max(0, Number(app.accessFeePaise ?? 0));
  const paid = Math.max(0, Number(app.paymentAmountPaise ?? 0));
  const locked = ["eligible", "settled"].includes(String(data.commissionStatus ?? ""));
  const percent = locked || data.referrerType !== "academy"
    ? Math.max(0, Number(data.commissionPercent ?? 0))
    : academyCommissionRate(data.commissionPercent ?? await academyCommissionPercent());
  const completed = status === "provisioned" && paid > 0;
  const amount = locked ? Number(data.commissionAmountPaise ?? 0) : completed ? Math.round((paid * percent) / 100) : 0;
  const commissionStatus = locked
    ? (String(data.commissionStatus) as "eligible" | "settled")
    : completed ? "eligible" : "notEligible";

  if (
    Number(data.commissionPercent ?? 0) !== percent || Number(data.commissionAmountPaise ?? 0) !== amount ||
    String(data.commissionStatus ?? "") !== commissionStatus
  ) {
    await db.collection(REFERRALS).doc(id).set(
      {
        commissionPercent: percent,
        commissionAmountPaise: amount,
        commissionStatus,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
  }

  return {
    id,
    applicationId,
    applicantUid: String(data.applicantUid ?? ""),
    applicantName: String(data.applicantName ?? ""),
    applicantEmail: String(data.applicantEmail ?? ""),
    studioName: String(data.studioName ?? ""),
    referralCode: String(data.referralCode ?? ""),
    referrerType: String(data.referrerType ?? "seller") as PartnerReferrerType,
    referrerId: String(data.referrerId ?? ""),
    referrerName: String(data.referrerName ?? ""),
    stage,
    sellerApplicationStatus: status,
    onboardingFeePaise: fee,
    onboardingPaidPaise: paid,
    commissionPercent: percent,
    commissionAmountPaise: amount,
    commissionStatus,
    createdAt: iso(data.createdAt),
  };
}

async function dashboard(request: Request, type: PartnerReferrerType): Promise<PartnerReferralDashboard> {
  const authUser = await currentUser(request);
  const db = sidraAdminDb();

  let referrerId = authUser.uid;
  let referralCode = "";
  let percent = type === "academy" ? await academyCommissionPercent() : 15;

  if (type === "academy") {
    const academy = await db.collection(ACADEMIES).where("uid", "==", authUser.uid).limit(1).get();
    if (academy.empty) throw new Error("ACADEMY_NOT_FOUND");
    const doc = academy.docs[0]!;
    referrerId = doc.id;
    referralCode = String(doc.data().referralCode ?? "");
  } else {
    const studios = await db.collection(STUDIOS).where("ownerUid", "==", authUser.uid).limit(1).get();
    if (studios.empty) throw new Error("SELLER_STUDIO_NOT_FOUND");

    const studio = studios.docs[0]!;
    const profileRef = db.collection(SELLER_PROFILES).doc(authUser.uid);
    let profile = await profileRef.get();

    if (!profile.exists) {
      await profileRef.set({
        sellerUid: authUser.uid,
        studioId: studio.id,
        studioName: String(studio.data().name ?? "Sidra Studio"),
        referralCode: sellerCode(),
        commissionPercent: 15,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      profile = await profileRef.get();
    }

    referralCode = String(profile.data()?.referralCode ?? "");
    percent = Math.max(0, Math.min(25, Number(profile.data()?.commissionPercent ?? 15)));
  }

  const snap = await db
    .collection(REFERRALS)
    .where("referrerType", "==", type)
    .where("referrerId", "==", referrerId)
    .limit(500)
    .get();

  const referrals = await Promise.all(snap.docs.map((doc) => row(doc.id, doc.data())));

  return {
    referralCode,
    referralLink: `/sell-on-sidra?ref=${encodeURIComponent(referralCode)}`,
    commissionPercent: percent,
    registrations: referrals.length,
    approved: referrals.filter((x) => x.stage === "approved").length,
    awaitingPayment: referrals.filter((x) => x.stage === "payment").length,
    completed: referrals.filter((x) => x.stage === "completed").length,
    eligibleCommissionPaise: referrals
      .filter((x) => x.commissionStatus === "eligible")
      .reduce((sum, x) => sum + x.commissionAmountPaise, 0),
    settledCommissionPaise: referrals
      .filter((x) => x.commissionStatus === "settled")
      .reduce((sum, x) => sum + x.commissionAmountPaise, 0),
    referrals,
  };
}

export function academyReferralDashboard(request: Request) {
  return dashboard(request, "academy");
}

export function sellerReferralDashboard(request: Request) {
  return dashboard(request, "seller");
}
