import Link from "next/link";
export function AcademyHomeCTA(): React.JSX.Element {
  return <section className="sidra-home-academy border-y border-gold-500/40 px-5 py-16 sm:px-8 lg:py-24"><div className="sidra-academy-panel mx-auto max-w-6xl p-7 text-[var(--color-porcelain)] sm:p-12">
    <p className="text-xs font-semibold uppercase tracking-[.22em] text-[var(--color-dusty-rose)]">Sidra Academy Collaboration</p>
    <div className="mt-5 grid gap-8 lg:grid-cols-[1.45fr_.8fr] lg:items-end">
      <div><h2 className="font-display text-4xl leading-tight md:text-6xl">Bring your students into the Sidra partner ecosystem.</h2><p className="mt-5 max-w-3xl text-base leading-7">Selected academies receive a dedicated partner dashboard, referral tracking, downloadable agreement and certificate, renewable six-month collaboration and partnership resources.</p></div>
      <div className="flex flex-wrap gap-3 lg:justify-end"><Link href="/academy-partnership" className="rounded-full bg-[var(--color-porcelain)] px-6 py-3 text-sm font-semibold text-[var(--color-deep-plum)]">Explore Academy Partnership</Link><Link href="/academy/register" className="rounded-full border border-gold-500 px-6 py-3 text-sm font-semibold">Activate Invitation</Link></div>
    </div>
  </div></section>;
}
