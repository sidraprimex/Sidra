"use client";

import Link from "next/link";
import { AcademyShell } from "@/components/academy/AcademyShell";
import { AcademyStatusMessage } from "@/components/academy/AcademyStatusMessage";
import { useAcademyDashboard } from "@/components/academy/useAcademyDashboard";

const money = (p: number) => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(p/100);

export default function AcademyDashboardPage(): React.JSX.Element {
  const { data, message } = useAcademyDashboard();

  return <AcademyShell title={data?.academy.academyName ?? "Academy Dashboard"}>
    {!data ? <AcademyStatusMessage message={message} tone="error" /> : <div className="grid gap-7">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          ["Registrations",String(data.metrics.registrations)],
          ["Approved members",String(data.metrics.approvedMembers)],
          ["Eligible commission",money(data.metrics.eligibleCommissionPaise)],
          ["Settled commission",money(data.metrics.settledCommissionPaise)],
          ["Total earnings",money(data.metrics.totalEarnedPaise)],
        ].map(([label,value]) => <article key={label} className="rounded-[1.5rem] border border-black/10 bg-white/80 p-5 shadow-sm"><p className="text-xs uppercase tracking-[.16em] text-black/45">{label}</p><p className="mt-3 text-2xl font-semibold text-[var(--color-deep-plum)]">{value}</p></article>)}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["Students & referrals","/academy/referrals","Track Academy-linked users and approval status."],
          ["Agreement","/academy/agreement","Read your accepted agreement and download PDF."],
          ["Certificate","/academy/certificate","View and download your Academy certificate."],
          ["Earnings & withdrawals","/academy/earnings","Track earnings and submit withdrawal requests."],
          ["Academy profile","/academy/profile","Academy details plus Sidra profile/photo access."],
        ].map(([title,href,desc]) => <Link key={href} href={href} className="rounded-[1.5rem] border border-black/10 bg-white/80 p-5 shadow-sm"><h2 className="font-display text-3xl text-[var(--color-deep-plum)]">{title}</h2><p className="mt-2 text-sm leading-6 text-black/55">{desc}</p></Link>)}
      </section>
    </div>}
  </AcademyShell>;
}
