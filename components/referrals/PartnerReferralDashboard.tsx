"use client";

import { useEffect, useState } from "react";
import { referralApi } from "@/lib/referrals/client";
import type { PartnerReferralDashboard as Dashboard } from "@/types/partner-referral";

const money = (p: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(p / 100);

export function PartnerReferralDashboard({
  endpoint,
  heading,
}: {
  readonly endpoint: string;
  readonly heading: string;
}): React.JSX.Element {
  const [data, setData] = useState<Dashboard | null>(null);
  const [message, setMessage] = useState("Loading referrals...");

  useEffect(() => {
    void referralApi<Dashboard>(endpoint)
      .then((value) => {
        setData(value);
        setMessage("");
      })
      .catch((error) =>
        setMessage(error instanceof Error ? error.message : "Unable to load referrals."),
      );
  }, [endpoint]);

  if (!data) {
    return <p className="rounded-2xl border border-black/10 bg-white/80 p-5 text-sm">{message}</p>;
  }

  const link =
    typeof window === "undefined"
      ? data.referralLink
      : `${window.location.origin}${data.referralLink}`;

  return (
    <div className="grid gap-6">
      <section className="rounded-[1.75rem] border border-black/10 bg-white/80 p-6">
        <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--color-dusty-rose)]">Referral program</p>
        <h2 className="mt-2 font-display text-4xl text-[var(--color-deep-plum)]">{heading}</h2>
        <p className="mt-3 text-sm leading-6 text-black/60">
          Current rate {data.commissionPercent}%. Registration, approval and payment-review stages do not create commission.
          Commission becomes eligible only after onboarding is completed.
        </p>
        <div className="mt-5 rounded-2xl bg-black/[.035] p-4">
          <p className="text-xs uppercase tracking-[.14em] text-black/40">Referral code</p>
          <p className="mt-2 text-xl font-semibold text-[var(--color-deep-plum)]">{data.referralCode}</p>
          <p className="mt-3 break-all text-sm text-black/55">{link}</p>
          <button
            type="button"
            onClick={() => void navigator.clipboard.writeText(link)}
            className="mt-4 rounded-full bg-[var(--color-deep-plum)] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Copy referral link
          </button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {[
          ["Registrations", data.registrations],
          ["Approved", data.approved],
          ["Payment review", data.awaitingPayment],
          ["Completed", data.completed],
          ["Eligible", money(data.eligibleCommissionPaise)],
          ["Settled", money(data.settledCommissionPaise)],
        ].map(([label, value]) => (
          <article key={String(label)} className="rounded-2xl border border-black/10 bg-white/80 p-5">
            <p className="text-xs uppercase tracking-[.14em] text-black/40">{label}</p>
            <p className="mt-2 text-xl font-semibold text-[var(--color-deep-plum)]">{value}</p>
          </article>
        ))}
      </section>

      <section className="overflow-x-auto rounded-[1.75rem] border border-black/10 bg-white/80 p-5">
        <table className="min-w-[1050px] w-full text-left text-sm">
          <thead className="text-black/45">
            <tr>
              <th className="p-3">Applicant</th>
              <th className="p-3">Studio</th>
              <th className="p-3">Stage</th>
              <th className="p-3">Onboarding fee</th>
              <th className="p-3">Paid</th>
              <th className="p-3">Rate</th>
              <th className="p-3">Commission</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.referrals.map((row) => (
              <tr key={row.id} className="border-t border-black/10">
                <td className="p-3">{row.applicantName}<br /><span className="text-xs text-black/45">{row.applicantEmail}</span></td>
                <td className="p-3">{row.studioName}</td>
                <td className="p-3 capitalize">{row.stage}</td>
                <td className="p-3">{money(row.onboardingFeePaise)}</td>
                <td className="p-3">{money(row.onboardingPaidPaise)}</td>
                <td className="p-3">{row.commissionPercent}%</td>
                <td className="p-3">{money(row.commissionAmountPaise)}</td>
                <td className="p-3 capitalize">{row.commissionStatus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
