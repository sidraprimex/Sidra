"use client";

import { FormEvent, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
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
  const initialAcademyName = search.get("academy") ?? "";
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(false);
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

      try {
        const credential = await createUserWithEmailAndPassword(
          auth,
          form.email.trim().toLowerCase(),
          form.password,
        );

        await sendEmailVerification(credential.user);
        setCreated(true);
        setMessage(
          "Academy account created successfully. Open the verification link sent to your email, then return here and press Activate Partnership.",
        );
        return;
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes("email-already-in-use")
        ) {
          throw new Error(
            "An account already exists with this email. If this was created during an earlier Academy registration attempt, use a different email for this test or contact Sidra admin to remove the incomplete account.",
          );
        }

        throw error;
      }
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
        throw new Error(
          "Academy signup session was not found. Please open the invitation link and complete registration again.",
        );
      }

      await user.reload();

      if (!user.emailVerified) {
        throw new Error(
          "Email is still not verified. Open the verification email first, then press Activate Partnership again.",
        );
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
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(217,167,176,.18),transparent_30%),linear-gradient(180deg,#fbf8f5,#f4ebe8)] px-5 py-12 text-[var(--color-deep-onyx)] sm:py-16">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--color-dusty-rose)]">
          Sidra Academy Activation
        </p>
        <h1 className="mt-4 font-display text-5xl text-[var(--color-deep-plum)]">Activate your private academy invitation.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-black/65">
          Academy name, authorized contact, email, phone, country and partnership
          acceptance are recorded against your academy dashboard.
        </p>

        <form onSubmit={submit} className="mt-10 grid gap-5 rounded-[2rem] border border-[rgba(59,30,53,.12)] bg-white/80 p-6 shadow-[0_24px_65px_rgba(59,30,53,.10)] md:grid-cols-2 md:p-8">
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
              <span className="text-black/65">{label}</span>
              <input
                value={String(form[name as keyof typeof form] ?? "")}
                readOnly={
                  (name === "invite" && Boolean(initialInvite)) ||
                  (name === "academyName" && Boolean(initialAcademyName))
                }
                onChange={(event) => field(name as keyof typeof form, event.target.value)}
                className="rounded-2xl border border-[rgba(59,30,53,.14)] bg-white px-4 py-3 text-[var(--color-deep-onyx)] outline-none focus:border-[var(--color-dusty-rose)] read-only:bg-black/[0.035] read-only:text-black/60"
              />
            </label>
          ))}

          <label className="grid gap-2 text-sm md:col-span-2">
            <span className="text-black/65">Password (minimum 8 characters)</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) => field("password", event.target.value)}
              className="rounded-2xl border border-[rgba(59,30,53,.14)] bg-white px-4 py-3 text-[var(--color-deep-onyx)]"
            />
          </label>

          <div className="md:col-span-2">
            <p className="text-sm text-black/65">Academy categories</p>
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
                        ? "border-[var(--color-deep-plum)] bg-[var(--color-deep-plum)] text-white"
                        : "border-black/15 bg-white text-black/65"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex gap-3 rounded-2xl border border-[rgba(59,30,53,.12)] bg-[rgba(217,167,176,.10)] p-4 text-sm leading-6 md:col-span-2">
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
              className="rounded-full bg-[var(--color-deep-plum)] px-7 py-3 font-semibold text-white disabled:opacity-40"
            >
              {busy ? "Please wait..." : "Create / Continue"}
            </button>
            {created ? (
              <button
                type="button"
                onClick={activateAfterVerification}
                className="rounded-full border border-[var(--color-deep-plum)] px-7 py-3 font-semibold text-[var(--color-deep-plum)]"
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
