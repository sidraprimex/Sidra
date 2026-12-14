"use client";

import { useEffect, useState } from "react";
import { academyApi } from "@/lib/academy/client";
import { AccountShell } from "@/components/account/AccountShell";
import type { AcademyCmsConfig } from "@/types/academy";

const empty: AcademyCmsConfig = {
  agreementTitle: "",
  agreementVersion: "",
  agreementMonths: 6,
  commissionPercent: 10,
  renewalWindowDays: 30,
  weeklyReelMinimum: 1,
  studentMeetingRequirement: "",
  partnershipIntro: "",
  commissionTerms: [],
  obligations: [],
  marketingRules: [],
  suspensionRules: [],
  certificateTitle: "",
  certificateSubtitle: "",
  certificateBody: "",
};

function lines(value: readonly string[]): string {
  return value.join("\n");
}

export default function AcademyCmsPage(): React.JSX.Element {
  const [value, setValue] = useState<AcademyCmsConfig>(empty);
  const [message, setMessage] = useState("");

  useEffect(() => {
    void academyApi<AcademyCmsConfig>("/api/admin/academy-cms")
      .then(setValue)
      .catch((error) => setMessage(error instanceof Error ? error.message : "Unable to load CMS."));
  }, []);

  function set<K extends keyof AcademyCmsConfig>(key: K, next: AcademyCmsConfig[K]) {
    setValue((current) => ({ ...current, [key]: next }));
  }

  return (
    <AccountShell
      mode="admin"
      eyebrow="SIDRA ADMIN CMS"
      title="Academy Partnership CMS"
    >
      <div className="grid gap-6">
        <p className="max-w-3xl text-sm leading-7 text-black/65">
          These values drive the agreement, Academy Dashboard obligations, commission rules,
          partnership messaging and certificate wording.
        </p>

        <section className="grid gap-5 rounded-[1.75rem] border border-[rgba(59,30,53,.12)] bg-white/80 p-5 shadow-[0_20px_55px_rgba(59,30,53,.08)] sm:p-7 md:grid-cols-2">
          {[
            ["agreementTitle", "Agreement title"],
            ["agreementVersion", "Agreement version"],
            ["certificateTitle", "Certificate title"],
            ["certificateSubtitle", "Certificate subtitle"],
          ].map(([key, label]) => (
            <label key={key} className="grid gap-2 text-sm">
              <span>{label}</span>
              <input value={String(value[key as keyof AcademyCmsConfig] ?? "")} onChange={(e) => set(key as keyof AcademyCmsConfig, e.target.value as never)} className="rounded-2xl border border-[rgba(59,30,53,.14)] bg-white px-4 py-3 text-[var(--color-deep-onyx)] outline-none focus:border-[var(--color-dusty-rose)]" />
            </label>
          ))}

          {[
            ["agreementMonths", "Agreement months"],
            ["commissionPercent", "Commission %"],
            ["renewalWindowDays", "Renewal window days"],
            ["weeklyReelMinimum", "Minimum reels/posts per week"],
          ].map(([key, label]) => (
            <label key={key} className="grid gap-2 text-sm">
              <span>{label}</span>
              <input type="number" min={0} max={key === "commissionPercent" ? 10 : undefined} value={Number(value[key as keyof AcademyCmsConfig] ?? 0)} onChange={(e) => set(key as keyof AcademyCmsConfig, Number(e.target.value) as never)} className="rounded-2xl border border-[rgba(59,30,53,.14)] bg-white px-4 py-3 text-[var(--color-deep-onyx)] outline-none focus:border-[var(--color-dusty-rose)]" />
            </label>
          ))}

          {[
            ["partnershipIntro", "Partnership introduction"],
            ["studentMeetingRequirement", "Student class/meeting requirement"],
            ["certificateBody", "Certificate body"],
          ].map(([key, label]) => (
            <label key={key} className="grid gap-2 text-sm md:col-span-2">
              <span>{label}</span>
              <textarea rows={4} value={String(value[key as keyof AcademyCmsConfig] ?? "")} onChange={(e) => set(key as keyof AcademyCmsConfig, e.target.value as never)} className="rounded-2xl border border-[rgba(59,30,53,.14)] bg-white px-4 py-3 text-[var(--color-deep-onyx)] outline-none focus:border-[var(--color-dusty-rose)]" />
            </label>
          ))}

          {[
            ["commissionTerms", "Commission terms - one item per line"],
            ["obligations", "Academy obligations - one item per line"],
            ["marketingRules", "Marketing rules - one item per line"],
            ["suspensionRules", "Suspension/access rules - one item per line"],
          ].map(([key, label]) => (
            <label key={key} className="grid gap-2 text-sm md:col-span-2">
              <span>{label}</span>
              <textarea
                rows={6}
                value={lines(value[key as "commissionTerms"] as readonly string[])}
                onChange={(e) =>
                  set(
                    key as "commissionTerms",
                    e.target.value.split("\n").map((item) => item.trim()).filter(Boolean),
                  )
                }
                className="rounded-2xl border border-[rgba(59,30,53,.14)] bg-white px-4 py-3 text-[var(--color-deep-onyx)] outline-none focus:border-[var(--color-dusty-rose)]"
              />
            </label>
          ))}

          <button
            onClick={async () => {
              try {
                await academyApi("/api/admin/academy-cms", {
                  method: "PUT",
                  body: JSON.stringify(value),
                });
                setMessage("Academy CMS saved.");
              } catch (error) {
                setMessage(error instanceof Error ? error.message : "Save failed.");
              }
            }}
            className="rounded-full bg-[var(--color-deep-plum)] px-7 py-3 font-semibold text-white shadow-[0_14px_32px_rgba(59,30,53,.16)] md:col-span-2"
          >
            Save Academy CMS
          </button>
          {message ? <p className="text-sm md:col-span-2">{message}</p> : null}
        </section>
      </div>
    </AccountShell>
  );
}
