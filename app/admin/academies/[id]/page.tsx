"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { AccountShell } from "@/components/account/AccountShell";
import { academyApi } from "@/lib/academy/client";

type Snapshot={academies:Array<Record<string,unknown>&{id:string}>;referrals:Array<Record<string,unknown>&{id:string;academyId?:string}>};

export default function AdminAcademyDetailPage():React.JSX.Element{
  const params=useParams<{id:string}>();
  const[data,setData]=useState<Snapshot>({academies:[],referrals:[]});
  useEffect(()=>{void academyApi<Snapshot>("/api/admin/academies").then(setData);},[]);
  const academy=useMemo(()=>data.academies.find((x)=>x.id===params.id),[data.academies,params.id]);
  const refs=useMemo(()=>data.referrals.filter((x)=>x.academyId===params.id),[data.referrals,params.id]);

  return <AccountShell mode="admin" eyebrow="SIDRA ADMIN · ACADEMY" title={String(academy?.academyName??"Academy Profile")}>
    {!academy?<p className="rounded-2xl bg-white/80 p-5">Loading...</p>:<div className="grid gap-6">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[["Status",academy.status],["Referral code",academy.referralCode],["Registrations",refs.length],["Approved members",refs.filter((r)=>r.status==="approved").length]].map(([l,v])=><div key={String(l)} className="rounded-2xl border border-black/10 bg-white/80 p-5"><p className="text-xs uppercase tracking-[.14em] text-black/40">{String(l)}</p><p className="mt-2 font-semibold text-[var(--color-deep-plum)]">{String(v??"")}</p></div>)}
      </section>
      <section className="rounded-[1.75rem] border border-black/10 bg-white/80 p-6"><h2 className="font-display text-4xl text-[var(--color-deep-plum)]">Registration profile</h2><dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[["Contact",academy.contactName],["Email",academy.email],["Phone",academy.phone],["Country",academy.country],["City",academy.city],["Website",academy.website],["Instagram",academy.instagram],["Student strength",academy.studentStrength],["Categories",Array.isArray(academy.categories)?academy.categories.join(", "):""],["Agreement version",academy.agreementVersion],["Expiry",String(academy.agreementExpiresAt??"").slice(0,10)],["Renewal",academy.renewalStatus]].map(([l,v])=><div key={String(l)} className="rounded-2xl bg-black/[.035] p-4"><dt className="text-xs uppercase tracking-[.14em] text-black/40">{String(l)}</dt><dd className="mt-2 break-words text-sm font-semibold text-[var(--color-deep-plum)]">{String(v??"—")||"—"}</dd></div>)}
      </dl></section>
      <section className="overflow-x-auto rounded-[1.75rem] border border-black/10 bg-white/80 p-5"><h2 className="font-display text-4xl text-[var(--color-deep-plum)]">Academy users</h2><table className="mt-5 min-w-[800px] w-full text-left text-sm"><thead className="text-black/45"><tr><th className="p-3">Student</th><th className="p-3">Status</th><th className="p-3">Fee</th><th className="p-3">Commission</th></tr></thead><tbody>{refs.map((r)=><tr key={r.id} className="border-t border-black/10"><td className="p-3">{String(r.studentName??"")}<br/><span className="text-xs text-black/45">{String(r.studentEmail??"")}</span></td><td className="p-3 capitalize">{String(r.status??"")}</td><td className="p-3">₹{Number(r.onboardingFeeReceivedPaise??0)/100}</td><td className="p-3">₹{Number(r.commissionAmountPaise??0)/100}</td></tr>)}</tbody></table></section>
    </div>}
  </AccountShell>;
}
