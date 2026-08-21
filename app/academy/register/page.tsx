"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from "firebase/auth";
import { AcademyStatusMessage } from "@/components/academy/AcademyStatusMessage";
import { academyApi } from "@/lib/academy/client";
import { loginWithGoogle } from "@/services/authService";
import { requireFirebaseServices } from "@/services/firebaseClient";

const categories = ["Resin Art","Handmade Craft","Design","Fashion","Beauty","Digital Skills","Business","Other"];

export default function AcademyRegisterPage(): React.JSX.Element {
  const search = useSearchParams();
  const initialInvite = search.get("invite") ?? "";
  const initialAcademyName = search.get("academy") ?? "";
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState<"error"|"info"|"success">("info");
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [form, setForm] = useState({
    invite: initialInvite,
    academyName: initialAcademyName,
    contactName: "",
    email: "",
    phone: "",
    country: "India",
    city: "",
    website: "",
    instagram: "",
    studentStrength: "",
    password: "",
    categories: [] as string[],
    agreementAccepted: false,
  });

  useEffect(() => {
    const { auth } = requireFirebaseServices();
    const user = auth.currentUser;
    if (!user) return;
    setSignedIn(true);
    setForm((c) => ({ ...c, email: user.email ?? c.email, contactName: user.displayName ?? c.contactName }));
  }, []);

  useEffect(() => {
    if (!initialInvite) return;
    void academyApi<{ academyName?: string; email?: string }>(`/api/academy/invite/verify?invite=${encodeURIComponent(initialInvite)}`)
      .then((invite) => setForm((c) => ({
        ...c,
        invite: initialInvite,
        academyName: invite.academyName || initialAcademyName || c.academyName,
        email: invite.email || c.email,
      })))
      .catch((error) => {
        setTone("error");
        setMessage(error instanceof Error ? error.message : "Invalid invitation.");
      });
  }, [initialInvite, initialAcademyName]);

  const ready = useMemo(() =>
    Boolean(form.invite.trim() && form.academyName.trim() && form.contactName.trim() && form.email.trim() && form.phone.trim() && form.country.trim() && form.city.trim() && form.agreementAccepted && (signedIn || form.password.length >= 8)),
    [form, signedIn],
  );

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((c) => ({ ...c, [key]: value }));
  }

  async function google() {
    setBusy(true); setMessage("");
    try {
      const user = await loginWithGoogle();
      setSignedIn(true);
      setForm((c) => ({ ...c, email: user.email ?? c.email, contactName: user.displayName ?? c.contactName, password: "" }));
      setTone("success");
      setMessage("Google Sidra account connected. Complete the Academy details and activate.");
    } catch (error) {
      setTone("error");
      setMessage(error instanceof Error ? error.message : "Google sign-in failed.");
    } finally { setBusy(false); }
  }

  async function createAccount(event: FormEvent) {
    event.preventDefault();
    if (!ready || busy || signedIn) return;
    setBusy(true); setMessage("");
    try {
      const { auth } = requireFirebaseServices();
      const credential = await createUserWithEmailAndPassword(auth, form.email.trim().toLowerCase(), form.password);
      await updateProfile(credential.user, { displayName: form.contactName.trim() });
      await sendEmailVerification(credential.user);
      setSignedIn(true);
      setTone("success");
      setMessage("Sidra account created. Verify your email, return here and activate the Academy partnership.");
    } catch (error) {
      const raw = error instanceof Error ? error.message : "Unable to create account.";
      setTone("error");
      setMessage(raw.includes("email-already-in-use")
        ? "This email already has a Sidra account. Use Academy Login or Continue with Google, then reopen this invitation."
        : raw);
    } finally { setBusy(false); }
  }

  async function activate() {
    if (!ready || busy) return;
    setBusy(true); setMessage("");
    try {
      const { auth } = requireFirebaseServices();
      const user = auth.currentUser;
      if (!user) throw new Error("Sign in or create your Sidra account first.");
      await user.reload();
      const googleUser = user.providerData.some((p) => p.providerId === "google.com");
      if (!user.emailVerified && !googleUser) throw new Error("Verify your email first, then activate the Academy partnership.");

      await academyApi("/api/academy/activate", {
        method: "POST",
        body: JSON.stringify({
          invite: form.invite,
          academyName: form.academyName,
          contactName: form.contactName,
          phone: form.phone,
          country: form.country,
          city: form.city,
          website: form.website,
          instagram: form.instagram,
          studentStrength: form.studentStrength,
          categories: form.categories,
          agreementAccepted: form.agreementAccepted,
        }),
      });
      window.location.assign("/academy/dashboard");
    } catch (error) {
      setTone("error");
      setMessage(error instanceof Error ? error.message : "Activation failed.");
    } finally { setBusy(false); }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(217,167,176,.18),transparent_30%),linear-gradient(180deg,#fbf8f5,#f4ebe8)] px-5 py-12 text-[var(--color-deep-onyx)]">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-semibold uppercase tracking-[.28em] text-[var(--color-dusty-rose)]">SIDRA ACADEMY ACTIVATION</p>
        <h1 className="mt-4 font-display text-5xl text-[var(--color-deep-plum)]">Activate your private academy invitation.</h1>

        <div className="mt-5 flex flex-wrap gap-3">
          <a href="/academy/login" className="rounded-full border border-[var(--color-deep-plum)] px-5 py-2.5 text-sm font-semibold text-[var(--color-deep-plum)]">Academy Login</a>
          <button type="button" onClick={() => void google()} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[var(--color-deep-plum)] shadow-sm">Continue with Google</button>
        </div>

        <form onSubmit={createAccount} className="mt-8 grid gap-5 rounded-[2rem] border border-black/10 bg-white/85 p-6 shadow-[0_24px_65px_rgba(59,30,53,.10)] md:grid-cols-2 md:p-8">
          {[
            ["invite","Invitation token"],["academyName","Academy name"],["contactName","Contact person"],["email","Email"],
            ["phone","Phone"],["country","Country"],["city","City"],["website","Website (optional)"],["instagram","Instagram (optional)"],["studentStrength","Student strength (optional)"]
          ].map(([name,label]) => (
            <label key={name} className="grid gap-2 text-sm">
              <span className="text-black/65">{label}</span>
              <input
                value={String(form[name as keyof typeof form] ?? "")}
                readOnly={name === "invite" || (name === "academyName" && Boolean(initialAcademyName)) || (name === "email" && signedIn)}
                onChange={(e) => set(name as keyof typeof form, e.target.value as never)}
                className="rounded-2xl border border-black/10 bg-white px-4 py-3 read-only:bg-black/[.035]"
              />
            </label>
          ))}

          {!signedIn ? (
            <label className="grid gap-2 text-sm md:col-span-2">
              <span className="text-black/65">Create Sidra password (minimum 8 characters)</span>
              <input type="password" value={form.password} onChange={(e) => set("password", e.target.value)} className="rounded-2xl border border-black/10 bg-white px-4 py-3" />
            </label>
          ) : (
            <p className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 md:col-span-2">Signed-in Sidra account detected. Existing buyer/seller account can also become an Academy Partner.</p>
          )}

          <div className="md:col-span-2">
            <p className="text-sm text-black/65">Academy categories</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((category) => {
                const selected = form.categories.includes(category);
                return <button key={category} type="button" onClick={() => set("categories", selected ? form.categories.filter((x) => x !== category) : [...form.categories, category])} className={`rounded-full border px-4 py-2 text-xs ${selected ? "bg-[var(--color-deep-plum)] text-white" : "bg-white text-black/65"}`}>{category}</button>;
              })}
            </div>
          </div>

          <label className="flex gap-3 rounded-2xl border border-black/10 bg-[rgba(217,167,176,.10)] p-4 text-sm leading-6 md:col-span-2">
            <input type="checkbox" checked={form.agreementAccepted} onChange={(e) => set("agreementAccepted", e.target.checked)} className="mt-1" />
            <span>I accept the current Sidra Academy Partnership Agreement, approved-member-only commission rules, weekly obligations, renewal rules and possible suspension for material non-compliance.</span>
          </label>

          <div className="flex flex-wrap gap-3 md:col-span-2">
            {!signedIn ? <button disabled={!ready || busy} className="rounded-full bg-[var(--color-deep-plum)] px-7 py-3 font-semibold text-white disabled:opacity-40">Create Sidra Account</button> : null}
            {signedIn ? <button type="button" disabled={!ready || busy} onClick={() => void activate()} className="rounded-full bg-[var(--color-deep-plum)] px-7 py-3 font-semibold text-white disabled:opacity-40">Activate Academy Partnership</button> : null}
          </div>

          <div className="md:col-span-2"><AcademyStatusMessage message={message} tone={tone} /></div>
        </form>
      </div>
    </main>
  );
}
