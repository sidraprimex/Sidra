"use client";

import { AcademyShell } from "@/components/academy/AcademyShell";
import { AcademyStatusMessage } from "@/components/academy/AcademyStatusMessage";
import { useAcademyDashboard } from "@/components/academy/useAcademyDashboard";
import { AcademySellerReferralPanel } from "@/components/academy/AcademySellerReferralPanel";

export default function AcademyReferralsPage(): React.JSX.Element {
  const { data, message } = useAcademyDashboard();
  return <AcademyShell title="Students & referrals">
    {!data ? <AcademyStatusMessage message={message} tone="error" /> : <section className="overflow-x-auto rounded-[1.75rem] border border-black/10 bg-white/80 p-5">
      <h2 className="font-display text-4xl text-[var(--color-deep-plum)]">Academy users</h2>
      <p className="mt-2 text-sm text-black/55">Registration alone does not qualify for commission. Approval and received onboarding fee are required.</p>
      <table className="mt-5 min-w-[900px] w-full text-left text-sm">
        <thead className="text-black/45"><tr><th className="p-3">Student</th><th className="p-3">Status</th><th className="p-3">Fee</th><th className="p-3">Rate</th><th className="p-3">Commission</th><th className="p-3">Settlement</th></tr></thead>
        <tbody>{data.referrals.map((r) => <tr key={r.id} className="border-t border-black/10"><td className="p-3">{r.studentName}<br/><span className="text-xs text-black/45">{r.studentEmail}</span></td><td className="p-3 capitalize">{r.status}</td><td className="p-3">₹{(r.onboardingFeeReceivedPaise/100).toLocaleString("en-IN")}</td><td className="p-3">{r.commissionPercentLocked ?? "—"}%</td><td className="p-3">₹{(r.commissionAmountPaise/100).toLocaleString("en-IN")}</td><td className="p-3 capitalize">{r.commissionStatus}</td></tr>)}</tbody>
      </table>
    </section>}
    <div className="mt-7">
      <AcademySellerReferralPanel />
    </div>
  </AcademyShell>;
}
