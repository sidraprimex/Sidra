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
    return <main className="min-h-screen bg-[#0D0D0F] p-8 text-[#F5EFE5]">{message}</main>;
  }

  const { academy, cms, metrics, referrals } = data;
  const referralUrl =
    typeof window === "undefined"
      ? `/join-academy?ref=${academy.referralCode}`
      : `${window.location.origin}/join-academy?ref=${academy.referralCode}`;

  return (
    <main className="min-h-screen bg-[#0D0D0F] px-5 py-10 text-[#F5EFE5]">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A]">Academy Dashboard</p>
            <h1 className="mt-3 font-serif text-5xl">{academy.academyName}</h1>
            <p className="mt-3 text-sm text-[#CFC6B7]">
              {academy.contactName} · {academy.email} · {academy.country}
            </p>
          </div>
          <div className="rounded-2xl border border-[#C8A96A]/25 bg-[#C8A96A]/5 px-5 py-4 text-sm">
            Status: <strong className="capitalize text-[#C8A96A]">{academy.status}</strong>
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
            <article key={label} className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
              <p className="text-xs uppercase tracking-wider text-[#AFA89D]">{label}</p>
              <p className="mt-3 text-2xl font-semibold">{value}</p>
            </article>
          ))}
        </section>

        <section className="mt-8 grid gap-5 lg:grid-cols-2">
          <article className="rounded-3xl border border-[#C8A96A]/20 bg-white/[0.035] p-6">
            <h2 className="font-serif text-3xl">Partner resources</h2>
            <p className="mt-4 break-all text-sm text-[#CFC6B7]">
              Referral code: <strong className="text-[#C8A96A]">{academy.referralCode}</strong>
              <br />
              {referralUrl}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => void downloadAuthenticated("/api/academy/agreement", "Sidra-Academy-Agreement.pdf")}
                className="rounded-full bg-[#C8A96A] px-5 py-3 text-sm font-semibold text-black"
              >
                Download Agreement
              </button>
              <button
                onClick={() => void downloadAuthenticated("/api/academy/certificate", "Sidra-Academy-Certificate.pdf")}
                className="rounded-full border border-[#C8A96A]/45 px-5 py-3 text-sm"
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
                className="rounded-full border border-white/15 px-5 py-3 text-sm"
              >
                Request Renewal
              </button>
            </div>
            <p className="mt-4 text-xs leading-5 text-[#BEB5A6]">
              Current commission: {cms.commissionPercent}% of onboarding fee actually received
              for an approved referred member. Registration alone = no commission.
            </p>
          </article>

          <article className="rounded-3xl border border-[#C8A96A]/20 bg-white/[0.035] p-6">
            <h2 className="font-serif text-3xl">Current obligations</h2>
            <ul className="mt-4 grid gap-2 text-sm leading-6 text-[#D4CCBE]">
              {cms.obligations.map((item) => <li key={item}>• {item}</li>)}
            </ul>
          </article>
        </section>

        <section className="mt-8 overflow-x-auto rounded-3xl border border-white/10 bg-white/[0.025] p-5">
          <h2 className="font-serif text-3xl">Student / referral activity</h2>
          <table className="mt-5 min-w-[900px] w-full text-left text-sm">
            <thead className="text-[#AFA89D]">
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
                <tr key={referral.id} className="border-t border-white/10">
                  <td className="p-3">{referral.studentName}<br /><span className="text-xs text-[#AFA89D]">{referral.studentEmail}</span></td>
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

        {message ? <p className="mt-5 text-sm text-[#E1D5BE]">{message}</p> : null}
      </div>
    </main>
  );
}
