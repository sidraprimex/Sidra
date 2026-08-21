"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { AcademyShell } from "@/components/academy/AcademyShell";
import { AcademyStatusMessage } from "@/components/academy/AcademyStatusMessage";
import { useAcademyDashboard } from "@/components/academy/useAcademyDashboard";
import { requireFirebaseServices } from "@/services/firebaseClient";

interface FormState {
  academyName: string;
  contactName: string;
  phone: string;
  country: string;
  city: string;
  website: string;
  instagram: string;
  studentStrength: string;
  profilePhotoUrl: string;
}

export default function AcademyProfilePage(): React.JSX.Element {
  const { data, message } = useAcademyDashboard();

  const [form, setForm] = useState<FormState>({
    academyName: "",
    contactName: "",
    phone: "",
    country: "",
    city: "",
    website: "",
    instagram: "",
    studentStrength: "",
    profilePhotoUrl: "",
  });

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!data) return;

    setForm({
      academyName: data.academy.academyName,
      contactName: data.academy.contactName,
      phone: data.academy.phone,
      country: data.academy.country,
      city: data.academy.city,
      website: data.academy.website ?? "",
      instagram: data.academy.instagram ?? "",
      studentStrength: data.academy.studentStrength ?? "",
      profilePhotoUrl: data.academy.profilePhotoUrl ?? "",
    });
  }, [data]);

  function setField(
    key: keyof FormState,
    value: string,
  ): void {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function uploadPhoto(
    file: File,
  ): Promise<void> {
    setUploading(true);
    setStatus("");

    try {
      if (!file.type.startsWith("image/")) {
        throw new Error("Choose a valid image.");
      }

      const { auth } = requireFirebaseServices();
      const user = auth.currentUser;

      if (!user) {
        throw new Error("Please sign in again.");
      }

      const payload = new FormData();

      payload.append("file", file);
      payload.append("ownerUid", user.uid);
      payload.append("context", "profile");

      const response = await fetch(
        "/api/media/b2/upload",
        {
          method: "POST",
          headers: {
            authorization: `Bearer ${await user.getIdToken()}`,
          },
          body: payload,
        },
      );

      const result = (await response.json()) as {
        publicUrl?: string;
        error?: string;
      };

      if (!response.ok || !result.publicUrl) {
        throw new Error(
          result.error ?? "Profile photo upload failed.",
        );
      }

      setField(
        "profilePhotoUrl",
        result.publicUrl,
      );

      setStatus(
        "Photo uploaded. Press Save Academy Profile to publish it.",
      );
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Photo upload failed.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function save(): Promise<void> {
    setSaving(true);
    setStatus("");

    try {
      const { auth } = requireFirebaseServices();
      const user = auth.currentUser;

      if (!user) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        "/api/academy/profile",
        {
          method: "PUT",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${await user.getIdToken()}`,
          },
          body: JSON.stringify(form),
        },
      );

      const result = (await response.json()) as {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(
          result.error ?? "Profile update failed.",
        );
      }

      setStatus(
        "Academy profile updated successfully.",
      );

      window.setTimeout(() => {
        window.location.reload();
      }, 700);
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Profile update failed.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <AcademyShell title="Academy Profile">
      {!data ? (
        <AcademyStatusMessage
          message={message}
          tone="error"
        />
      ) : (
        <div className="grid gap-7">
          <section className="relative overflow-hidden rounded-[2rem] border border-[rgba(59,30,53,.10)] bg-white/85 p-6 shadow-[0_24px_70px_rgba(59,30,53,.08)] sm:p-8">

            <div className="absolute right-0 top-0 size-52 rounded-full bg-[rgba(217,167,176,.13)] blur-3xl" />

            <div className="relative flex flex-col gap-6 md:flex-row md:items-center">

              <div className="relative size-32 shrink-0">

                {form.profilePhotoUrl ? (
                  <Image
                    src={form.profilePhotoUrl}
                    alt={form.academyName}
                    fill
                    unoptimized
                    className="rounded-full border-4 border-white object-cover shadow-xl"
                  />
                ) : (
                  <div className="flex size-32 items-center justify-center rounded-full border-4 border-white bg-[var(--color-deep-plum)] font-display text-5xl text-white shadow-xl">
                    {form.academyName
                      .trim()
                      .slice(0, 1)
                      .toUpperCase()}
                  </div>
                )}

              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[.22em] text-[var(--color-dusty-rose)]">
                  Official Academy Identity
                </p>

                <h2 className="mt-2 break-words font-display text-4xl text-[var(--color-deep-plum)] sm:text-5xl">
                  {form.academyName}
                </h2>

                <p className="mt-2 text-sm text-black/50">
                  Sidra Authorized Academy Partner
                </p>

                <label className="mt-5 inline-flex cursor-pointer rounded-full border border-[rgba(59,30,53,.15)] bg-white px-5 py-3 text-sm font-semibold text-[var(--color-deep-plum)] shadow-sm">
                  {uploading
                    ? "Uploading..."
                    : "Change Academy Photo"}

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={(event) => {
                      const file =
                        event.target.files?.[0];

                      if (file) {
                        void uploadPhoto(file);
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </section>

          <section className="rounded-[2rem] border border-black/[.07] bg-white/85 p-6 shadow-sm sm:p-8">

            <div className="mb-7">
              <p className="text-xs font-semibold uppercase tracking-[.22em] text-[var(--color-dusty-rose)]">
                Academy Account
              </p>

              <h2 className="mt-2 font-display text-4xl text-[var(--color-deep-plum)]">
                Edit partnership profile
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-black/50">
                These details represent your Academy throughout the Sidra Academy workspace.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">

              {[
                ["academyName", "Academy name"],
                ["contactName", "Authorized contact person"],
                ["phone", "Phone"],
                ["country", "Country"],
                ["city", "City"],
                ["website", "Website"],
                ["instagram", "Instagram"],
                ["studentStrength", "Approx. student strength"],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className="grid gap-2"
                >
                  <span className="text-xs font-semibold uppercase tracking-[.14em] text-black/45">
                    {label}
                  </span>

                  <input
                    value={
                      form[
                        key as keyof FormState
                      ]
                    }
                    onChange={(event) =>
                      setField(
                        key as keyof FormState,
                        event.target.value,
                      )
                    }
                    className="min-h-12 rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none transition focus:border-[var(--color-deep-plum)] focus:ring-2 focus:ring-[rgba(59,30,53,.08)]"
                  />
                </label>
              ))}

              <label className="grid gap-2 md:col-span-2">
                <span className="text-xs font-semibold uppercase tracking-[.14em] text-black/45">
                  Login email
                </span>

                <input
                  value={data.academy.email}
                  readOnly
                  className="min-h-12 rounded-2xl border border-black/[.06] bg-black/[.025] px-4 text-sm text-black/45"
                />

                <span className="text-xs text-black/35">
                  Login email is connected to Firebase authentication and is not changed from the Academy profile.
                </span>
              </label>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">

              <button
                type="button"
                onClick={() => void save()}
                disabled={saving}
                className="rounded-full bg-[var(--color-deep-plum)] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_35px_rgba(59,30,53,.20)] disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : "Save Academy Profile"}
              </button>

              {status ? (
                <p className="text-sm text-[var(--color-deep-plum)]">
                  {status}
                </p>
              ) : null}
            </div>
          </section>
        </div>
      )}
    </AcademyShell>
  );
}
