"use client";

import { useEffect, useState } from "react";
import { academyApi } from "@/lib/academy/client";
import type { AcademyCmsConfig } from "@/types/academy";

const empty: AcademyCmsConfig = {
  agreementTitle: "",
  agreementVersion: "",
  agreementMonths: 6,
  commissionPercent: 25,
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
    <main className="min-h-screen bg-[#0D0D0F] px-5 py-10 text-[#F5EFE5]">
      <div className="mx-auto max-w-5xl">
        <p className="text-xs uppercase tracking-[0.28em] text-[#C8A96A]">Sidra Admin CMS</p>
        <h1 className="mt-3 font-serif text-5xl">Academy Partnership CMS</h1>
        <p className="mt-4 text-sm leading-7 text-[#CFC6B7]">
          These values drive the agreement, Academy Dashboard obligations, commission rules,
          partnership messaging and certificate wording.
        </p>

        <section className="mt-8 grid gap-5 rounded-3xl border border-[#C8A96A]/20 bg-white/[0.035] p-6 md:grid-cols-2">
          {[
            ["agreementTitle", "Agreement title"],
            ["agreementVersion", "Agreement version"],
            ["certificateTitle", "Certificate title"],
            ["certificateSubtitle", "Certificate subtitle"],
          ].map(([key, label]) => (
            <label key={key} className="grid gap-2 text-sm">
              <span>{label}</span>
              <input value={String(value[key as keyof AcademyCmsConfig] ?? "")} onChange={(e) => set(key as keyof AcademyCmsConfig, e.target.value as never)} className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3" />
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
              <input type="number" value={Number(value[key as keyof AcademyCmsConfig] ?? 0)} onChange={(e) => set(key as keyof AcademyCmsConfig, Number(e.target.value) as never)} className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3" />
            </label>
          ))}

          {[
            ["partnershipIntro", "Partnership introduction"],
            ["studentMeetingRequirement", "Student class/meeting requirement"],
            ["certificateBody", "Certificate body"],
          ].map(([key, label]) => (
            <label key={key} className="grid gap-2 text-sm md:col-span-2">
              <span>{label}</span>
              <textarea rows={4} value={String(value[key as keyof AcademyCmsConfig] ?? "")} onChange={(e) => set(key as keyof AcademyCmsConfig, e.target.value as never)} className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3" />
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
                className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3"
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
            className="rounded-full bg-[#C8A96A] px-7 py-3 font-semibold text-black md:col-span-2"
          >
            Save Academy CMS
          </button>
          {message ? <p className="text-sm md:col-span-2">{message}</p> : null}
        </section>
      </div>
    </main>
  );
}
