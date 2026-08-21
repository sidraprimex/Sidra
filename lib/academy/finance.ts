import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { sidraAdminDb } from "@/lib/server/firebaseAdmin";
import { requireAcademy, requireAcademyAdmin } from "@/lib/academy/server";

const WITHDRAWALS = "academyWithdrawals";
const REFERRALS = "academyReferrals";

function iso(value: unknown): string {
  if (value && typeof value === "object" && "toDate" in value && typeof (value as {toDate?:unknown}).toDate === "function") {
    return (value as {toDate:()=>Date}).toDate().toISOString();
  }
  return typeof value === "string" ? value : new Date().toISOString();
}

export async function academyEarnings(request: Request) {
  const { academyId } = await requireAcademy(request);
  const db = sidraAdminDb();
  const [refs, withdrawals] = await Promise.all([
    db.collection(REFERRALS).where("academyId","==",academyId).get(),
    db.collection(WITHDRAWALS).where("academyId","==",academyId).get(),
  ]);
  const settledEarnedPaise = refs.docs.reduce((sum,doc) => doc.data().commissionStatus === "settled" ? sum + Number(doc.data().commissionAmountPaise ?? 0) : sum, 0);
  const rows = withdrawals.docs
    .map((doc) => {
      const data = doc.data() as {
        amountPaise?: number;
        status?: string;
        method?: string;
        destination?: string;
        paymentReference?: string;
        adminNote?: string;
        createdAt?: unknown;
        updatedAt?: unknown;
        [key: string]: unknown;
      };

      return {
        id: doc.id,
        ...data,
        createdAt: iso(data.createdAt),
      };
    })
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

  const reserved = rows
    .filter((x) => ["pending", "paid"].includes(String(x.status ?? "")))
    .reduce((sum, x) => sum + Number(x.amountPaise ?? 0), 0);
  return { settledEarnedPaise, withdrawablePaise: Math.max(0, settledEarnedPaise-reserved), withdrawals: rows };
}

export async function requestAcademyWithdrawal(request: Request,input:{amountPaise:number;method:"upi"|"bank";destination:string}) {
  const { academyId, uid, profile } = await requireAcademy(request);
  const summary = await academyEarnings(request);
  const amount = Math.max(0,Math.round(input.amountPaise));
  if (amount <= 0) throw new Error("WITHDRAWAL_AMOUNT_REQUIRED");
  if (amount > summary.withdrawablePaise) throw new Error("WITHDRAWAL_EXCEEDS_AVAILABLE");
  if (!input.destination.trim()) throw new Error("WITHDRAWAL_DESTINATION_REQUIRED");
  const ref = sidraAdminDb().collection(WITHDRAWALS).doc();
  await ref.set({academyId,academyName:profile.academyName,uid,amountPaise:amount,method:input.method,destination:input.destination.trim(),status:"pending",createdAt:FieldValue.serverTimestamp(),updatedAt:FieldValue.serverTimestamp()});
  return {withdrawalId:ref.id};
}

export async function adminAcademyWithdrawals(request: Request) {
  await requireAcademyAdmin(request);
  const snap = await sidraAdminDb().collection(WITHDRAWALS).orderBy("createdAt","desc").limit(500).get();
  return snap.docs.map((doc)=>({id:doc.id,...doc.data(),createdAt:iso(doc.data().createdAt),updatedAt:iso(doc.data().updatedAt)}));
}

export async function settleAcademyWithdrawal(request: Request,input:{withdrawalId:string;status:"paid"|"rejected";paymentReference?:string;adminNote?:string}) {
  const admin = await requireAcademyAdmin(request);
  await sidraAdminDb().collection(WITHDRAWALS).doc(input.withdrawalId).update({
    status:input.status,paymentReference:input.paymentReference?.trim()||"",adminNote:input.adminNote?.trim()||"",
    updatedAt:FieldValue.serverTimestamp(),reviewedBy:admin.uid,reviewedAt:FieldValue.serverTimestamp()
  });
}
