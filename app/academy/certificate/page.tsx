"use client";

import Image from "next/image";
import { useState } from "react";

import { AcademyShell } from "@/components/academy/AcademyShell";
import { AcademyStatusMessage } from "@/components/academy/AcademyStatusMessage";
import { useAcademyDashboard } from "@/components/academy/useAcademyDashboard";
import { downloadAcademyFile } from "@/lib/academy/browser";

export default function AcademyCertificatePage(): React.JSX.Element {
  const { data, message } = useAcademyDashboard();
  const [error, setError] = useState("");

  return (
    <AcademyShell title="Official Partner Certificate">
      {!data ? (
        <AcademyStatusMessage
          message={message}
          tone="error"
        />
      ) : (
        <div className="grid gap-7">
          <div className="mx-auto w-full max-w-5xl">
            <article className="relative overflow-hidden rounded-[2rem] border border-[rgba(184,133,61,.65)] bg-[radial-gradient(circle_at_top,_#fffaf2_0%,_#fffdf9_42%,_#f7eee4_100%)] px-5 py-8 shadow-[0_35px_100px_rgba(59,30,53,.22)] sm:px-10 sm:py-12 lg:px-16 lg:py-16">

              <div className="pointer-events-none absolute inset-3 rounded-[1.6rem] border border-[rgba(59,30,53,.16)]" />
              <div className="pointer-events-none absolute inset-6 rounded-[1.25rem] border border-[rgba(213,189,159,.38)]" />

              <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-[rgba(217,167,176,.12)] blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-20 size-72 rounded-full bg-[rgba(213,189,159,.16)] blur-3xl" />

              <div className="relative z-10 text-center">

                <div className="mx-auto flex max-w-xl items-center gap-4">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[rgba(59,30,53,.35)]" />
                  <span className="size-2 rotate-45 border border-[var(--color-deep-plum)] bg-[#fffdf9]" />
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[rgba(59,30,53,.35)]" />
                </div>

                <div className="mx-auto mt-8 flex size-24 items-center justify-center overflow-hidden rounded-[1.75rem] border border-[rgba(197,151,81,.32)] bg-[#461735] shadow-[0_18px_45px_rgba(70,23,53,.22)] sm:size-28">
                  <Image
                    src="/brand/sidra-academy-official.png"
                    alt="Sidra official mark"
                    width={112}
                    height={112}
                    priority
                    className="size-full object-cover"
                  />
                </div>

                <p className="mt-6 font-display text-3xl tracking-[.42em] text-[var(--color-deep-plum)] sm:text-4xl">
                  SIDRA
                </p>

                <p className="mt-4 text-[.62rem] font-semibold uppercase tracking-[.32em] text-[var(--color-dusty-rose)] sm:text-xs">
                  Authorized Academy Collaboration
                </p>

                <div className="mx-auto mt-7 inline-flex items-center gap-2 rounded-full border border-[rgba(213,189,159,.7)] bg-[rgba(213,189,159,.10)] px-5 py-2">
                  <span className="size-1.5 rounded-full bg-[var(--color-deep-plum)]" />
                  <span className="text-[.65rem] font-semibold uppercase tracking-[.24em] text-[var(--color-deep-plum)]">
                    Official Sidra Academy Partner
                  </span>
                </div>

                <p className="mt-8 text-xs font-medium uppercase tracking-[.22em] text-black/45">
                  Certificate of Partnership
                </p>

                <h2 className="mx-auto mt-3 max-w-3xl font-display text-[clamp(2.6rem,7vw,5.4rem)] leading-[.94] text-[var(--color-deep-plum)]">
                  {data.cms.certificateTitle}
                </h2>

                <p className="mx-auto mt-7 max-w-2xl text-sm leading-7 text-black/58 sm:text-base sm:leading-8">
                  This certificate is proudly presented to
                </p>

                <div className="mx-auto mt-5 max-w-3xl border-y border-[rgba(59,30,53,.13)] py-7">
                  <p className="font-display text-[clamp(2.4rem,6vw,4.8rem)] leading-none text-[var(--color-deep-plum)]">
                    {data.academy.academyName}
                  </p>

                  <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-black/62 sm:text-base">
                    in recognition of its official collaboration with Sidra as an
                    authorized Academy Partner, committed to introducing eligible
                    students and members to the Sidra ecosystem under the current
                    Academy Partnership Agreement.
                  </p>
                </div>

                <p className="mx-auto mt-7 max-w-3xl text-sm leading-7 text-black/58">
                  {data.cms.certificateBody}
                </p>

                <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-black/58">
                  The Academy is authorized to represent its active collaboration
                  with Sidra during the validity period shown on this certificate,
                  subject to the partnership agreement, referral rules, brand
                  guidelines and continuing compliance requirements.
                </p>

                <div className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-black/[.07] bg-white/70 p-4">
                    <p className="text-[.62rem] font-semibold uppercase tracking-[.18em] text-black/38">
                      Partnership Status
                    </p>
                    <p className="mt-2 text-sm font-semibold capitalize text-[var(--color-deep-plum)]">
                      {data.academy.status}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-black/[.07] bg-white/70 p-4">
                    <p className="text-[.62rem] font-semibold uppercase tracking-[.18em] text-black/38">
                      Valid From
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[var(--color-deep-plum)]">
                      {data.academy.agreementStartedAt.slice(0, 10)}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-black/[.07] bg-white/70 p-4">
                    <p className="text-[.62rem] font-semibold uppercase tracking-[.18em] text-black/38">
                      Valid Until
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[var(--color-deep-plum)]">
                      {data.academy.agreementExpiresAt.slice(0, 10)}
                    </p>
                  </div>
                </div>

                <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-[rgba(213,189,159,.42)] bg-[rgba(213,189,159,.08)] px-5 py-4">
                  <p className="text-[.62rem] font-semibold uppercase tracking-[.2em] text-black/38">
                    Official Partner Reference
                  </p>
                  <p className="mt-2 font-mono text-sm font-semibold tracking-[.12em] text-[var(--color-deep-plum)]">
                    {data.academy.referralCode}
                  </p>
                </div>

                <div className="mx-auto mt-11 grid max-w-3xl grid-cols-2 gap-8">
                  <div className="border-t border-black/25 pt-3">
                    <p className="font-display text-xl text-[var(--color-deep-plum)]">
                      Sidra
                    </p>
                    <p className="mt-1 text-[.62rem] uppercase tracking-[.16em] text-black/40">
                      Authorized Platform
                    </p>
                  </div>

                  <div className="border-t border-black/25 pt-3">
                    <p className="font-display text-xl text-[var(--color-deep-plum)]">
                      {data.academy.academyName}
                    </p>
                    <p className="mt-1 text-[.62rem] uppercase tracking-[.16em] text-black/40">
                      Academy Partner
                    </p>
                  </div>
                </div>

                <div className="mx-auto mt-10 flex max-w-xl items-center gap-4">
                  <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[rgba(59,30,53,.35)]" />
                  <span className="text-[.6rem] font-semibold uppercase tracking-[.24em] text-[var(--color-dusty-rose)]">
                    Official Partnership Certificate
                  </span>
                  <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[rgba(59,30,53,.35)]" />
                </div>

              </div>
            </article>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                void downloadAcademyFile(
                  "/api/academy/certificate",
                  `${data.academy.academyName.replace(/[^a-zA-Z0-9]+/g, "-")}-Sidra-Official-Partner-Certificate.pdf`,
                ).catch((e) =>
                  setError(
                    e instanceof Error
                      ? e.message
                      : "Certificate download failed.",
                  ),
                )
              }
              className="rounded-full bg-[var(--color-deep-plum)] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_35px_rgba(59,30,53,.20)] transition hover:-translate-y-0.5"
            >
              Download Official Certificate PDF
            </button>
          </div>

          <AcademyStatusMessage
            message={error}
            tone="error"
          />
        </div>
      )}
    </AcademyShell>
  );
}
