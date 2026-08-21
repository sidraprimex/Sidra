"use client";

import Link from "next/link";
import { AcademyShell } from "@/components/academy/AcademyShell";
import { AcademyStatusMessage } from "@/components/academy/AcademyStatusMessage";
import { useAcademyDashboard } from "@/components/academy/useAcademyDashboard";

export default function AcademyProfilePage(): React.JSX.Element {
  const { data, message } = useAcademyDashboard();
  return <AcademyShell title="Academy Profile">
    {!data ? <AcademyStatusMessage message={message} tone="error" /> : <div className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
      <section className="rounded-[1.75rem] border border-black/10 bg-white/80 p-6">
        <h2 className="font-display text-4xl text-[var(--color-deep-plum)]">{data.academy.academyName}</h2>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {[["Contact",data.academy.contactName],["Email",data.academy.email],["Phone",data.academy.phone],["Country",data.academy.country],["City",data.academy.city],["Website",data.academy.website||"—"],["Instagram",data.academy.instagram||"—"],["Student strength",data.academy.studentStrength||"—"],["Referral code",data.academy.referralCode],["Status",data.academy.status]].map(([l,v]) => <div key={l} className="rounded-2xl bg-black/[.035] p-4"><dt className="text-xs uppercase tracking-[.14em] text-black/40">{l}</dt><dd className="mt-2 font-semibold text-[var(--color-deep-plum)]">{v}</dd></div>)}
        </dl>
      </section>
      <section className="rounded-[1.75rem] border border-black/10 bg-white/80 p-6">
        <h2 className="font-display text-4xl text-[var(--color-deep-plum)]">Account & profile photo</h2>
        <p className="mt-3 text-sm leading-6 text-black/60">Academy Partner uses the same Sidra identity. Existing buyer/seller account data stays intact.</p>
        <Link href="/account/profile" className="mt-5 inline-flex rounded-full bg-[var(--color-deep-plum)] px-5 py-3 text-sm font-semibold text-white">Edit Sidra profile & photo</Link>
      </section>
    </div>}
  </AcademyShell>;
}
