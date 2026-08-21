"use client";

import { useState } from "react";
import { AcademyShell } from "@/components/academy/AcademyShell";
import { AcademyStatusMessage } from "@/components/academy/AcademyStatusMessage";
import { useAcademyDashboard } from "@/components/academy/useAcademyDashboard";
import { downloadAcademyFile } from "@/lib/academy/browser";

export default function AcademyAgreementPage(): React.JSX.Element {
  const { data, message } = useAcademyDashboard();
  const [error,setError] = useState("");
  return <AcademyShell title="Partnership Agreement">
    {!data ? <AcademyStatusMessage message={message} tone="error" /> : <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white/80 p-4">
        <p className="text-sm text-black/60">Version {data.academy.agreementVersion} · Accepted {data.academy.agreementAcceptedAt.slice(0,10)} · Expires {data.academy.agreementExpiresAt.slice(0,10)}</p>
        <button onClick={() => void downloadAcademyFile("/api/academy/agreement","Sidra-Academy-Partnership-Agreement.pdf").catch((e)=>setError(e instanceof Error?e.message:"Download failed."))} className="rounded-full bg-[var(--color-deep-plum)] px-5 py-3 text-sm font-semibold text-white">Download PDF</button>
      </div>
      <article className="mx-auto w-full max-w-4xl rounded-xl border border-black/10 bg-white px-8 py-12 shadow-xl">
        <div className="border-b border-black/10 pb-7 text-center"><p className="font-display text-2xl tracking-[.28em] text-[var(--color-deep-plum)]">SIDRA</p><h2 className="mt-5 font-display text-4xl text-[var(--color-deep-plum)]">{data.cms.agreementTitle}</h2><p className="mt-2 text-sm text-black/50">{data.academy.academyName}</p></div>
        <pre className="mt-8 whitespace-pre-wrap font-sans text-sm leading-7 text-black/75">{data.academy.agreementSnapshot}</pre>
      </article>
      <AcademyStatusMessage message={error} tone="error" />
    </div>}
  </AcademyShell>;
}
