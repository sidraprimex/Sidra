"use client";

import { FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function JoinAcademyPage(): React.JSX.Element {
  const search = useSearchParams();
  const [referralCode, setReferralCode] = useState(search.get("ref") ?? "");
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/academy/referral/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          referralCode,
          studentName,
          studentEmail,
          studentPhone,
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Registration failed.");
      setMessage(
        "Registration recorded. Important: registration alone does not create academy commission. Sidra must separately approve the member and confirm the onboarding fee received.",
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0D0D0F] px-5 py-20 text-[#F5EFE5]">
      <form onSubmit={submit} className="mx-auto grid max-w-xl gap-5 rounded-3xl border border-[#C8A96A]/20 bg-white/[0.035] p-7">
        <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A]">Academy referral</p>
        <h1 className="font-serif text-4xl">Register your interest with Sidra.</h1>
        <p className="text-sm leading-7 text-[#CFC6B7]">
          This form records an academy referral. It does not itself mean Sidra membership approval.
        </p>
        {[
          [referralCode, setReferralCode, "Academy referral code"],
          [studentName, setStudentName, "Student name"],
          [studentEmail, setStudentEmail, "Student email"],
          [studentPhone, setStudentPhone, "Student phone (optional)"],
        ].map(([value, setter, label]) => (
          <label key={String(label)} className="grid gap-2 text-sm">
            <span>{String(label)}</span>
            <input
              value={String(value)}
              onChange={(event) => (setter as (value: string) => void)(event.target.value)}
              className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3"
            />
          </label>
        ))}
        <button disabled={busy} className="rounded-full bg-[#C8A96A] px-6 py-3 font-semibold text-black">
          {busy ? "Submitting..." : "Register Referral"}
        </button>
        {message ? <p className="text-sm leading-6 text-[#E1D5BE]">{message}</p> : null}
      </form>
    </main>
  );
}
