"use client";

import { AcademyShell } from "@/components/academy/AcademyShell";
import { AcademyStatusMessage } from "@/components/academy/AcademyStatusMessage";
import { useAcademyDashboard } from "@/components/academy/useAcademyDashboard";

export default function AcademyProfilePage(): React.JSX.Element {
  const { data, message } = useAcademyDashboard();

  return (
    <AcademyShell title="Academy Profile">
      {!data ? (
        <AcademyStatusMessage
          message={message}
          tone="error"
        />
      ) : (
        <div className="grid gap-6">
          <section className="rounded-[1.75rem] border border-black/10 bg-white/80 p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--color-dusty-rose)]">
              Academy identity
            </p>

            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex size-24 shrink-0 items-center justify-center rounded-full border border-black/10 bg-[rgba(59,30,53,.08)] font-display text-4xl text-[var(--color-deep-plum)]">
                {data.academy.academyName
                  .trim()
                  .slice(0, 1)
                  .toUpperCase()}
              </div>

              <div>
                <h2 className="font-display text-4xl text-[var(--color-deep-plum)]">
                  {data.academy.academyName}
                </h2>

                <p className="mt-2 text-sm text-black/55">
                  Sidra Academy Partner
                </p>

                <span className="mt-3 inline-flex rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold capitalize text-[var(--color-deep-plum)]">
                  {data.academy.status}
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-[1.75rem] border border-black/10 bg-white/80 p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--color-dusty-rose)]">
              Academy profile
            </p>

            <h2 className="mt-2 font-display text-4xl text-[var(--color-deep-plum)]">
              Partnership details
            </h2>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Academy name", data.academy.academyName],
                ["Contact person", data.academy.contactName],
                ["Email", data.academy.email],
                ["Phone", data.academy.phone],
                ["Country", data.academy.country],
                ["City", data.academy.city],
                ["Website", data.academy.website || "—"],
                ["Instagram", data.academy.instagram || "—"],
                ["Student strength", data.academy.studentStrength || "—"],
                ["Referral code", data.academy.referralCode],
                ["Agreement version", data.academy.agreementVersion],
                [
                  "Agreement expiry",
                  data.academy.agreementExpiresAt.slice(0, 10),
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-black/[.06] bg-black/[.025] p-4"
                >
                  <dt className="text-xs uppercase tracking-[.14em] text-black/40">
                    {label}
                  </dt>

                  <dd className="mt-2 break-words text-sm font-semibold text-[var(--color-deep-plum)]">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-[1.75rem] border border-[rgba(59,30,53,.12)] bg-[rgba(217,167,176,.10)] p-5">
            <p className="text-sm leading-6 text-[var(--color-deep-plum)]">
              This is your dedicated Academy profile. Buyer and Seller profile
              workspaces remain separate and are not opened from this page.
            </p>
          </section>
        </div>
      )}
    </AcademyShell>
  );
}
