"use client";

import { FormEvent, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { requireFirebaseServices } from "@/services/firebaseClient";
import { academyApi } from "@/lib/academy/client";

const categories = [
  "Resin Art",
  "Handmade Craft",
  "Design",
  "Fashion",
  "Beauty",
  "Digital Skills",
  "Business",
  "Other",
];

export default function AcademyRegisterPage(): React.JSX.Element {
  const search = useSearchParams();
  const initialInvite = search.get("invite") ?? "";
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(false);
  const [form, setForm] = useState({
    invite: initialInvite,
    academyName: "",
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

  const canActivate = useMemo(
    () =>
      form.invite.trim() &&
      form.academyName.trim() &&
      form.contactName.trim() &&
      form.email.trim() &&
      form.phone.trim() &&
      form.country.trim() &&
      form.city.trim() &&
      form.password.length >= 8 &&
      form.agreementAccepted,
    [form],
  );

  function field(name: keyof typeof form, value: unknown) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!canActivate || busy) return;

    setBusy(true);
    setMessage("");

    try {
      const { auth } = requireFirebaseServices();
      let credential;
      try {
        credential = await createUserWithEmailAndPassword(
          auth,
          form.email.trim(),
          form.password,
        );
        await sendEmailVerification(credential.user);
        setCreated(true);
        setMessage(
          "Account created. Open your email verification link, then return here and press Activate Partnership.",
        );
        return;
      } catch (error) {
        if (
          !(error instanceof Error) ||
          !error.message.includes("email-already-in-use")
        ) {
          throw error;
        }
        credential = await signInWithEmailAndPassword(
          auth,
          form.email.trim(),
          form.password,
        );
      }

      await credential.user.reload();
      if (!credential.user.emailVerified) {
        await sendEmailVerification(credential.user);
        setCreated(true);
        setMessage(
          "Your email is not verified yet. Verification email sent again.",
        );
        return;
      }

      await academyApi("/api/academy/activate", {
        method: "POST",
        body: JSON.stringify(form),
      });

      window.location.assign("/academy/dashboard");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to activate academy.");
    } finally {
      setBusy(false);
    }
  }

  async function activateAfterVerification() {
    setBusy(true);
    try {
      const { auth } = requireFirebaseServices();
      const user = auth.currentUser;
      if (!user) {
        await signInWithEmailAndPassword(auth, form.email.trim(), form.password);
      }
      await auth.currentUser?.reload();
      if (!auth.currentUser?.emailVerified) {
        throw new Error("Email is still not verified.");
      }
      await academyApi("/api/academy/activate", {
        method: "POST",
        body: JSON.stringify(form),
      });
      window.location.assign("/academy/dashboard");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Activation failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0C0C0E] px-5 py-16 text-[#F5EFE6]">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C8A96A]">
          Sidra Academy Activation
        </p>
        <h1 className="mt-4 font-serif text-5xl">Activate your private academy invitation.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#CFC6B7]">
          Academy name, authorized contact, email, phone, country and partnership
          acceptance are recorded against your academy dashboard.
        </p>

        <form onSubmit={submit} className="mt-10 grid gap-5 rounded-3xl border border-[#C8A96A]/20 bg-white/[0.035] p-6 md:grid-cols-2 md:p-8">
          {[
            ["invite", "Private invitation token"],
            ["academyName", "Academy name"],
            ["contactName", "Contact person"],
            ["email", "Email"],
            ["phone", "Phone"],
            ["country", "Country"],
            ["city", "City"],
            ["website", "Website (optional)"],
            ["instagram", "Instagram (optional)"],
            ["studentStrength", "Approx. student strength (optional)"],
          ].map(([name, label]) => (
            <label key={name} className="grid gap-2 text-sm">
              <span className="text-[#CFC6B7]">{label}</span>
              <input
                value={String(form[name as keyof typeof form] ?? "")}
                onChange={(event) => field(name as keyof typeof form, event.target.value)}
                className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 outline-none focus:border-[#C8A96A]/60"
              />
            </label>
          ))}

          <label className="grid gap-2 text-sm md:col-span-2">
            <span className="text-[#CFC6B7]">Password (minimum 8 characters)</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) => field("password", event.target.value)}
              className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3"
            />
          </label>

          <div className="md:col-span-2">
            <p className="text-sm text-[#CFC6B7]">Academy categories</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((category) => {
                const selected = form.categories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() =>
                      field(
                        "categories",
                        selected
                          ? form.categories.filter((item) => item !== category)
                          : [...form.categories, category],
                      )
                    }
                    className={`rounded-full border px-4 py-2 text-xs ${
                      selected
                        ? "border-[#C8A96A] bg-[#C8A96A] text-black"
                        : "border-white/15 text-[#D8D0C2]"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex gap-3 rounded-2xl border border-[#C8A96A]/20 bg-[#C8A96A]/5 p-4 text-sm leading-6 md:col-span-2">
            <input
              type="checkbox"
              checked={form.agreementAccepted}
              onChange={(event) => field("agreementAccepted", event.target.checked)}
              className="mt-1"
            />
            <span>
              I accept the current 6-month Sidra Academy Partnership Agreement,
              including approved-member-only commission, weekly partnership
              communication obligations, renewal rules and possible suspension/loss
              of access for material non-compliance.
            </span>
          </label>

          <div className="flex flex-wrap gap-3 md:col-span-2">
            <button
              disabled={!canActivate || busy}
              className="rounded-full bg-[#C8A96A] px-7 py-3 font-semibold text-black disabled:opacity-40"
            >
              {busy ? "Please wait..." : "Create / Continue"}
            </button>
            {created ? (
              <button
                type="button"
                onClick={activateAfterVerification}
                className="rounded-full border border-[#C8A96A]/45 px-7 py-3"
              >
                Activate Partnership After Verification
              </button>
            ) : null}
          </div>

          {message ? (
            <p className="md:col-span-2 text-sm leading-6 text-[#E3D5B9]">{message}</p>
          ) : null}
        </form>
      </div>
    </main>
  );
}
