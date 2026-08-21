"use client";

import { useEffect, useState } from "react";
import { academyApi } from "@/lib/academy/client";

type Snapshot = {
  academies: Array<Record<string, unknown> & { id: string }>;
  referrals: Array<Record<string, unknown> & { id: string }>;
};

export default function AdminAcademiesPage(): React.JSX.Element {
  const [data, setData] = useState<Snapshot>({ academies: [], referrals: [] });
  const [academyName, setAcademyName] = useState("");
  const [email, setEmail] = useState("");
  const [invite, setInvite] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    try {
      setData(await academyApi<Snapshot>("/api/admin/academies"));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to load.");
    }
  }

  useEffect(() => { void load(); }, []);

  async function action(body: Record<string, unknown>) {
    try {
      const result = await academyApi<{ token?: string }>("/api/admin/academies", {
        method: "POST",
        body: JSON.stringify(body),
      });
      if (result.token) {
        setInvite(`${window.location.origin}/academy/register?invite=${result.token}`);
      }
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Action failed.");
    }
  }

  return (
    <main className="min-h-screen bg-[#0D0D0F] px-5 py-10 text-[#F5EFE5]">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A]">Sidra Admin</p>
        <h1 className="mt-3 font-serif text-5xl">Academy Partnerships</h1>

        <section className="mt-8 rounded-3xl border border-[#C8A96A]/20 bg-white/[0.035] p-6">
          <h2 className="font-serif text-3xl">Create private invitation</h2>
          <div className="mt-5 flex flex-col gap-3 md:flex-row">
            <input value={academyName} onChange={(e) => setAcademyName(e.target.value)} placeholder="Academy name" className="flex-1 rounded-2xl border border-white/10 bg-black/30 px-4 py-3" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional lock)" className="flex-1 rounded-2xl border border-white/10 bg-black/30 px-4 py-3" />
            <button onClick={() => void action({ action: "create-invite", academyName, email, expiresInDays: 14 })} className="rounded-full bg-[#C8A96A] px-6 py-3 font-semibold text-black">
              Generate Invite
            </button>
          </div>
          {invite ? <p className="mt-4 break-all text-sm text-[#C8A96A]">{invite}</p> : null}
        </section>

        <section className="mt-8 overflow-x-auto rounded-3xl border border-white/10 p-5">
          <h2 className="font-serif text-3xl">Academies</h2>
          <table className="mt-4 min-w-[980px] w-full text-sm">
            <thead><tr className="text-left text-[#AFA89D]"><th className="p-3">Academy</th><th className="p-3">Status</th><th className="p-3">Code</th><th className="p-3">Expiry</th><th className="p-3">Renewal</th><th className="p-3">Controls</th></tr></thead>
            <tbody>
              {data.academies.map((academy) => (
                <tr key={academy.id} className="border-t border-white/10">
                  <td className="p-3">{String(academy.academyName ?? "")}<br /><span className="text-xs text-[#AFA89D]">{String(academy.email ?? "")}</span></td>
                  <td className="p-3 capitalize">{String(academy.status ?? "")}</td>
                  <td className="p-3">{String(academy.referralCode ?? "")}</td>
                  <td className="p-3">{String(academy.agreementExpiresAt ?? "").slice(0, 10)}</td>
                  <td className="p-3 capitalize">{String(academy.renewalStatus ?? "none")}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => void action({ action: "academy-status", academyId: academy.id, status: "active" })} className="rounded-full border border-white/15 px-3 py-1.5">Activate</button>
                      <button onClick={() => void action({ action: "academy-status", academyId: academy.id, status: "suspended" })} className="rounded-full border border-white/15 px-3 py-1.5">Suspend</button>
                      <button onClick={() => void action({ action: "academy-status", academyId: academy.id, status: "terminated" })} className="rounded-full border border-red-400/30 px-3 py-1.5 text-red-300">Terminate</button>
                      {academy.renewalStatus === "requested" ? (
                        <button onClick={() => void action({ action: "renew", academyId: academy.id })} className="rounded-full bg-[#C8A96A] px-3 py-1.5 text-black">Approve renewal</button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="mt-8 overflow-x-auto rounded-3xl border border-white/10 p-5">
          <h2 className="font-serif text-3xl">Referral approvals & commission</h2>
          <p className="mt-2 text-sm text-[#CFC6B7]">
            Registration does not qualify. Approve only after confirming eligible membership and the onboarding fee actually received by Sidra.
          </p>
          <table className="mt-4 min-w-[1050px] w-full text-sm">
            <thead><tr className="text-left text-[#AFA89D]"><th className="p-3">Student</th><th className="p-3">Status</th><th className="p-3">Fee</th><th className="p-3">Commission</th><th className="p-3">Controls</th></tr></thead>
            <tbody>
              {data.referrals.map((referral) => (
                <tr key={referral.id} className="border-t border-white/10">
                  <td className="p-3">{String(referral.studentName ?? "")}<br /><span className="text-xs text-[#AFA89D]">{String(referral.studentEmail ?? "")}</span></td>
                  <td className="p-3 capitalize">{String(referral.status ?? "")}</td>
                  <td className="p-3">₹{Number(referral.onboardingFeeReceivedPaise ?? 0) / 100}</td>
                  <td className="p-3">{String(referral.commissionPercentLocked ?? "—")}% · ₹{Number(referral.commissionAmountPaise ?? 0) / 100} · {String(referral.commissionStatus ?? "")}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          const rupees = Number(window.prompt("Onboarding fee actually received by Sidra (₹)", "2000") ?? "0");
                          void action({ action: "referral-decision", referralId: referral.id, status: "approved", onboardingFeeReceivedPaise: Math.round(rupees * 100) });
                        }}
                        className="rounded-full bg-[#C8A96A] px-3 py-1.5 text-black"
                      >
                        Approve
                      </button>
                      <button onClick={() => void action({ action: "referral-decision", referralId: referral.id, status: "rejected" })} className="rounded-full border border-white/15 px-3 py-1.5">Reject</button>
                      {referral.commissionStatus === "eligible" ? (
                        <button onClick={() => void action({ action: "settle-commission", referralId: referral.id })} className="rounded-full border border-[#C8A96A]/50 px-3 py-1.5 text-[#C8A96A]">Mark settled</button>
                      ) : null}
                    </div>
                  </td>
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
