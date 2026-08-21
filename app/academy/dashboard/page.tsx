"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { academyApi } from "@/lib/academy/client";
import { requireFirebaseServices } from "@/services/firebaseClient";
import type { AcademyDashboardData } from "@/types/academy";

function money(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

async function downloadAuthenticated(url: string, filename: string) {
  const { auth } = requireFirebaseServices();
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in.");
  const token = await user.getIdToken();
  const response = await fetch(url, {
    headers: { authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error ?? "Download failed.");
  }
  const blob = await response.blob();
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(href);
}

export default function AcademyDashboardPage(): React.JSX.Element {
  const [data, setData] = useState<AcademyDashboardData | null>(null);
  const [message, setMessage] = useState("Loading academy dashboard...");

  async function load() {
    try {
      setData(await academyApi<AcademyDashboardData>("/api/academy/dashboard"));
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to load dashboard.");
    }
  }

  useEffect(() => {
    const { auth } = requireFirebaseServices();
    return onAuthStateChanged(auth, (user) => {
      if (!user) {
        setMessage("Sign in with the academy email used during activation.");
        return;
      }
      void load();
    });
  }, []);

  if (!data) {
    return (
      <main className="min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(217,167,176,.18),transparent_30%),linear-gradient(180deg,#fbf8f5,#f4ebe8)] p-8 text-[var(--color-deep-onyx)]">
        {message}
      </main>
    );
  }

  const { academy, cms, metrics, referrals } = data;
  const referralUrl =
    typeof window === "undefined"
      ? `/join-academy?ref=${academy.referralCode}`
      : `${window.location.origin}/join-academy?ref=${academy.referralCode}`;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(217,167,176,.18),transparent_30%),linear-gradient(180deg,#fbf8f5,#f4ebe8)] px-5 py-8 text-[var(--color-deep-onyx)] sm:px-7 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--color-dusty-rose)]">Academy Dashboard</p>
            <h1 className="mt-3 font-display text-5xl text-[var(--color-deep-plum)] sm:text-6xl">{academy.academyName}</h1>
            <p className="mt-3 text-sm text-black/60">
              {academy.contactName} · {academy.email} · {academy.country}
            </p>
          </div>
          <div className="rounded-2xl border border-[rgba(59,30,53,.12)] bg-white/80 px-5 py-4 text-sm shadow-[0_16px_40px_rgba(59,30,53,.08)]">
            Status: <strong className="capitalize text-[var(--color-deep-plum)]">{academy.status}</strong>
            <br />
            Agreement expires: {academy.agreementExpiresAt.slice(0, 10)}
          </div>
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ["Registrations", String(metrics.registrations)],
            ["Approved members", String(metrics.approvedMembers)],
            ["Eligible commission", money(metrics.eligibleCommissionPaise)],
            ["Settled commission", money(metrics.settledCommissionPaise)],
            ["Total earnings", money(metrics.totalEarnedPaise)],
          ].map(([label, value]) => (
            <article key={label} className="rounded-2xl border border-[rgba(59,30,53,.10)] bg-white/80 p-5 shadow-[0_14px_35px_rgba(59,30,53,.06)]">
              <p className="text-xs uppercase tracking-wider text-black/45">{label}</p>
              <p className="mt-3 text-2xl font-semibold">{value}</p>
            </article>
          ))}
        </section>

        <section className="mt-8 grid gap-5 lg:grid-cols-2">
          <article className="rounded-[1.75rem] border border-[rgba(59,30,53,.12)] bg-white/80 p-6 shadow-[0_20px_55px_rgba(59,30,53,.08)]">
            <h2 className="font-display text-4xl text-[var(--color-deep-plum)]">Partner resources</h2>
            <p className="mt-4 break-all text-sm text-black/60">
              Referral code: <strong className="text-[var(--color-deep-plum)]">{academy.referralCode}</strong>
              <br />
              {referralUrl}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => void downloadAuthenticated("/api/academy/agreement", "Sidra-Academy-Agreement.pdf")}
                className="rounded-full bg-[var(--color-deep-plum)] px-5 py-3 text-sm font-semibold text-white"
              >
                Download Agreement
              </button>
              <button
                onClick={() => void downloadAuthenticated("/api/academy/certificate", "Sidra-Academy-Certificate.pdf")}
                className="rounded-full border border-[var(--color-deep-plum)] px-5 py-3 text-sm font-semibold text-[var(--color-deep-plum)]"
              >
                Generate Certificate
              </button>
              <button
                onClick={async () => {
                  try {
                    await academyApi("/api/academy/renew", { method: "POST", body: "{}" });
                    await load();
                  } catch (error) {
                    setMessage(error instanceof Error ? error.message : "Renewal failed.");
                  }
                }}
                className="rounded-full border border-black/15 bg-white px-5 py-3 text-sm font-semibold text-[var(--color-deep-plum)]"
              >
                Request Renewal
              </button>
            </div>
            <p className="mt-4 text-xs leading-5 text-black/55">
              Current commission: {cms.commissionPercent}% of onboarding fee actually received
              for an approved referred member. Registration alone = no commission.
            </p>
          </article>

          <article className="rounded-[1.75rem] border border-[rgba(59,30,53,.12)] bg-white/80 p-6 shadow-[0_20px_55px_rgba(59,30,53,.08)]">
            <h2 className="font-display text-4xl text-[var(--color-deep-plum)]">Current obligations</h2>
            <ul className="mt-4 grid gap-2 text-sm leading-6 text-black/65">
              {cms.obligations.map((item) => <li key={item}>• {item}</li>)}
            </ul>
          </article>
        </section>

        <section className="mt-8 overflow-x-auto rounded-[1.75rem] border border-[rgba(59,30,53,.12)] bg-white/80 p-5 shadow-[0_20px_55px_rgba(59,30,53,.07)]">
          <h2 className="font-display text-4xl text-[var(--color-deep-plum)]">Student / referral activity</h2>
          <table className="mt-5 min-w-[900px] w-full text-left text-sm">
            <thead className="text-black/45">
              <tr>
                <th className="p-3">Student</th>
                <th className="p-3">Status</th>
                <th className="p-3">Fee received</th>
                <th className="p-3">Rate locked</th>
                <th className="p-3">Commission</th>
                <th className="p-3">Settlement</th>
              </tr>
            </thead>
            <tbody>
              {referrals.map((referral) => (
                <tr key={referral.id} className="border-t border-black/10">
                  <td className="p-3">{referral.studentName}<br /><span className="text-xs text-black/45">{referral.studentEmail}</span></td>
                  <td className="p-3 capitalize">{referral.status}</td>
                  <td className="p-3">{money(referral.onboardingFeeReceivedPaise)}</td>
                  <td className="p-3">{referral.commissionPercentLocked ?? "—"}%</td>
                  <td className="p-3">{money(referral.commissionAmountPaise)}</td>
                  <td className="p-3 capitalize">{referral.commissionStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {message ? <p className="mt-5 text-sm text-[var(--color-deep-plum)]">{message}</p> : null}
      </div>
    </main>
  );
}
