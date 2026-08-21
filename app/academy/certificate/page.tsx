"use client";

import { useState } from "react";
import { AcademyShell } from "@/components/academy/AcademyShell";
import { AcademyStatusMessage } from "@/components/academy/AcademyStatusMessage";
import { useAcademyDashboard } from "@/components/academy/useAcademyDashboard";
import { downloadAcademyFile } from "@/lib/academy/browser";

export default function AcademyCertificatePage(): React.JSX.Element {
  const { data, message } = useAcademyDashboard();
  const [error,setError]=useState("");
  return <AcademyShell title="Partner Certificate">
    {!data ? <AcademyStatusMessage message={message} tone="error" /> : <div className="grid gap-5">
      <article className="mx-auto w-full max-w-4xl rounded-[1.5rem] border border-[rgba(213,189,159,.55)] bg-white px-8 py-14 text-center shadow-xl">
        <p className="font-display text-2xl tracking-[.34em] text-[var(--color-deep-plum)]">SIDRA</p>
        <p className="mt-7 text-xs font-semibold uppercase tracking-[.22em] text-[var(--color-dusty-rose)]">{data.cms.certificateSubtitle}</p>
        <h2 className="mt-4 font-display text-5xl text-[var(--color-deep-plum)]">{data.cms.certificateTitle}</h2>
        <p className="mx-auto mt-7 max-w-2xl text-sm leading-7 text-black/60">{data.cms.certificateBody}</p>
        <p className="mt-8 font-display text-4xl text-[var(--color-deep-plum)]">{data.academy.academyName}</p>
        <p className="mt-3 text-sm text-black/50">{data.academy.agreementStartedAt.slice(0,10)} – {data.academy.agreementExpiresAt.slice(0,10)}</p>
      </article>
      <div className="flex justify-center"><button onClick={() => void downloadAcademyFile("/api/academy/certificate","Sidra-Academy-Partner-Certificate.pdf").catch((e)=>setError(e instanceof Error?e.message:"Download failed."))} className="rounded-full bg-[var(--color-deep-plum)] px-6 py-3 text-sm font-semibold text-white">Download Certificate PDF</button></div>
      <AcademyStatusMessage message={error} tone="error" />
    </div>}
  </AcademyShell>;
}
