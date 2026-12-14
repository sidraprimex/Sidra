"use client";

import { SidraBrandLink } from "@/components/layout/SidraLogo";
import Link from "next/link";
import { useState } from "react";
import { AcademyStatusMessage } from "@/components/academy/AcademyStatusMessage";
import { loginWithEmail, loginWithGoogle } from "@/services/authService";
import { academyApi } from "@/lib/academy/client";

export default function AcademyLoginPage(): React.JSX.Element {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(work: () => Promise<unknown>) {
    setBusy(true);
    setMessage("");
    try {
      await work();
      await academyApi("/api/academy/dashboard");
      window.location.assign("/academy/dashboard");
    } catch (error) {
      const raw = error instanceof Error ? error.message : "Unable to sign in.";
      setMessage(
        raw.includes("ACADEMY_NOT_FOUND")
          ? "This Sidra account is not an activated Academy Partner. Open your private Academy invitation first."
          : raw,
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen sidra-page px-5 py-14 text-[var(--color-deep-onyx)]">
      <div className="mx-auto max-w-xl">
        <div className="mb-7"><SidraBrandLink size={54} /></div>
        <p className="text-xs font-semibold uppercase tracking-[.28em] text-[var(--color-dusty-rose)]">SIDRA ACADEMY PARTNER</p>
        <h1 className="mt-4 font-display text-6xl text-[var(--color-deep-plum)]">Welcome back.</h1>

        <div className="mt-8 grid gap-4 sidra-surface rounded-[2rem] border p-7 shadow-[0_24px_65px_rgba(59,30,53,.10)]">
          <button type="button" disabled={busy} onClick={() => void signIn(loginWithGoogle)} className="rounded-full border border-black/10 bg-white px-5 py-3 font-semibold text-[var(--color-deep-plum)]">
            Continue with Google
          </button>

          <div className="flex items-center gap-3 text-xs uppercase tracking-[.18em] text-black/35"><span className="h-px flex-1 bg-black/10" />or<span className="h-px flex-1 bg-black/10" /></div>

          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="rounded-2xl border border-black/10 bg-white px-4 py-3" />
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="rounded-2xl border border-black/10 bg-white px-4 py-3" />

          <button type="button" disabled={busy || !email.trim() || password.length < 8} onClick={() => void signIn(() => loginWithEmail(email, password))} className="rounded-full bg-[var(--color-deep-plum)] px-5 py-3 font-semibold text-white disabled:opacity-40">
            {busy ? "Signing in..." : "Academy Login"}
          </button>

          <AcademyStatusMessage message={message} tone="error" />

          <p className="border-t border-black/10 pt-4 text-sm text-black/60">
            New invitation? <Link href="/academy-partnership" className="font-semibold text-[var(--color-deep-plum)] underline">Open Academy Partnership</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
