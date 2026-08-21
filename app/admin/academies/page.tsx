"use client";

import Link from "next/link";

import { useEffect, useState } from "react";
import { academyApi } from "@/lib/academy/client";
import { AccountShell } from "@/components/account/AccountShell";

type Snapshot = {
  academies: Array<Record<string, unknown> & { id: string }>;
  referrals: Array<Record<string, unknown> & { id: string }>;
};

export default function AdminAcademiesPage(): React.JSX.Element {
  const [data, setData] = useState<Snapshot>({ academies: [], referrals: [] });
  const [academyName, setAcademyName] = useState("");
  const [email, setEmail] = useState("");
  const [invite, setInvite] = useState("");
  const [inviteToken, setInviteToken] = useState("");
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
        const normalizedAcademyName = academyName.trim();
        const url = new URL("/academy/register", window.location.origin);
        url.searchParams.set("academy", normalizedAcademyName);
        url.searchParams.set("invite", result.token);

        setInviteToken(result.token);
        setInvite(url.toString());
      }
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Action failed.");
    }
  }

  return (
    <AccountShell
      mode="admin"
      eyebrow="SIDRA ADMIN"
      title="Academy Partnerships"
    >
      <div className="grid gap-8">

        <section className="rounded-[1.75rem] border border-[rgba(59,30,53,.12)] bg-white/80 p-5 shadow-[0_20px_55px_rgba(59,30,53,.08)] sm:p-7">
          <p className="text-[.68rem] font-semibold uppercase tracking-[.22em] text-[var(--color-dusty-rose)]">
            Private academy access
          </p>
          <h2 className="mt-2 font-display text-4xl text-[var(--color-deep-plum)]">
            Create private invitation
          </h2>
          <div className="mt-5 flex flex-col gap-3 md:flex-row">
            <input value={academyName} onChange={(e) => setAcademyName(e.target.value)} placeholder="Academy name" className="flex-1 rounded-2xl border border-[rgba(59,30,53,.14)] bg-white px-4 py-3 text-[var(--color-deep-onyx)] outline-none focus:border-[var(--color-dusty-rose)]" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional lock)" className="flex-1 rounded-2xl border border-[rgba(59,30,53,.14)] bg-white px-4 py-3 text-[var(--color-deep-onyx)] outline-none focus:border-[var(--color-dusty-rose)]" />
            <button onClick={() => void action({ action: "create-invite", academyName, email, expiresInDays: 14 })} className="rounded-full bg-[var(--color-deep-plum)] px-6 py-3 font-semibold text-white shadow-[0_12px_30px_rgba(59,30,53,.16)]">
              Generate Invite
            </button>
          </div>
          {invite ? (
            <div className="mt-6 grid gap-4 rounded-2xl border border-[rgba(59,30,53,.12)] bg-[rgba(247,240,237,.72)] p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--color-dusty-rose)]">
                  Academy
                </p>
                <p className="mt-1 font-semibold text-[var(--color-deep-plum)]">
                  {academyName.trim()}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--color-dusty-rose)]">
                  Invitation token
                </p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <code className="min-w-0 flex-1 break-all rounded-xl bg-white px-4 py-3 text-sm text-[var(--color-deep-plum)]">
                    {inviteToken}
                  </code>
                  <button
                    type="button"
                    onClick={() => void navigator.clipboard.writeText(inviteToken)}
                    className="rounded-full border border-[var(--color-deep-plum)] px-4 py-2 text-sm font-semibold text-[var(--color-deep-plum)]"
                  >
                    Copy token
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--color-dusty-rose)]">
                  Private registration link
                </p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <p className="min-w-0 flex-1 break-all rounded-xl bg-white px-4 py-3 text-sm text-[var(--color-deep-plum)]">
                    {invite}
                  </p>
                  <button
                    type="button"
                    onClick={() => void navigator.clipboard.writeText(invite)}
                    className="rounded-full bg-[var(--color-deep-plum)] px-4 py-2 text-sm font-semibold text-white"
                  >
                    Copy link
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </section>

        <section className="overflow-x-auto rounded-[1.75rem] border border-[rgba(59,30,53,.12)] bg-white/75 p-5 shadow-[0_18px_45px_rgba(59,30,53,.06)]">
          <h2 className="font-display text-4xl text-[var(--color-deep-plum)]">Academies</h2>
          <table className="mt-4 min-w-[980px] w-full text-sm">
            <thead><tr className="text-left text-black/50"><th className="p-3">Academy</th><th className="p-3">Status</th><th className="p-3">Code</th><th className="p-3">Expiry</th><th className="p-3">Renewal</th><th className="p-3">Controls</th></tr></thead>
            <tbody>
              {data.academies.map((academy) => (
                <tr key={academy.id} className="border-t border-black/10">
                  <td className="p-3">{String(academy.academyName ?? "")}<br /><span className="text-xs text-black/50">{String(academy.email ?? "")}</span></td>
                  <td className="p-3 capitalize">{String(academy.status ?? "")}</td>
                  <td className="p-3">{String(academy.referralCode ?? "")}</td>
                  <td className="p-3">{String(academy.agreementExpiresAt ?? "").slice(0, 10)}</td>
                  <td className="p-3 capitalize">{String(academy.renewalStatus ?? "none")}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/admin/academies/${academy.id}`} className="rounded-full border border-[var(--color-deep-plum)] px-3 py-1.5 text-[var(--color-deep-plum)]">View profile</Link>
                      <button onClick={() => void action({ action: "academy-status", academyId: academy.id, status: "active" })} className="rounded-full border border-white/15 px-3 py-1.5">Activate</button>
                      <button onClick={() => void action({ action: "academy-status", academyId: academy.id, status: "suspended" })} className="rounded-full border border-white/15 px-3 py-1.5">Suspend</button>
                      <button onClick={() => void action({ action: "academy-status", academyId: academy.id, status: "terminated" })} className="rounded-full border border-red-400/30 px-3 py-1.5 text-red-300">Terminate</button>
                      {academy.renewalStatus === "requested" ? (
                        <button onClick={() => void action({ action: "renew", academyId: academy.id })} className="rounded-full bg-[var(--color-deep-plum)] px-3 py-1.5 text-white">Approve renewal</button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="overflow-x-auto rounded-[1.75rem] border border-[rgba(59,30,53,.12)] bg-white/75 p-5 shadow-[0_18px_45px_rgba(59,30,53,.06)]">
          <h2 className="font-display text-4xl text-[var(--color-deep-plum)]">Referral approvals & commission</h2>
          <p className="mt-2 text-sm text-black/65">
            Registration does not qualify. Approve only after confirming eligible membership and the onboarding fee actually received by Sidra.
          </p>
          <table className="mt-4 min-w-[1050px] w-full text-sm">
            <thead><tr className="text-left text-black/50"><th className="p-3">Student</th><th className="p-3">Status</th><th className="p-3">Fee</th><th className="p-3">Commission</th><th className="p-3">Controls</th></tr></thead>
            <tbody>
              {data.referrals.map((referral) => (
                <tr key={referral.id} className="border-t border-black/10">
                  <td className="p-3">{String(referral.studentName ?? "")}<br /><span className="text-xs text-black/50">{String(referral.studentEmail ?? "")}</span></td>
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
                        className="rounded-full bg-[var(--color-deep-plum)] px-3 py-1.5 text-white"
                      >
                        Approve
                      </button>
                      <button onClick={() => void action({ action: "referral-decision", referralId: referral.id, status: "rejected" })} className="rounded-full border border-white/15 px-3 py-1.5">Reject</button>
                      {referral.commissionStatus === "eligible" ? (
                        <button onClick={() => void action({ action: "settle-commission", referralId: referral.id })} className="rounded-full border border-[#C8A96A]/50 px-3 py-1.5 text-[var(--color-deep-plum)]">Mark settled</button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {message ? <p className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{message}</p> : null}
      </div>
    </AccountShell>
  );
}
