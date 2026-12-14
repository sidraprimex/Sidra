import Link from "next/link";
import { DEFAULT_ACADEMY_CMS } from "@/lib/academy/defaultConfig";

export const metadata = { title: "Academy Partnership | Sidra", description: "Sidra Academy Partnership for selected academies and their students." };

export default function AcademyPartnershipPage(): React.JSX.Element {
  const cms = DEFAULT_ACADEMY_CMS;
  return <main className="min-h-screen bg-ivory-100 text-[var(--color-deep-onyx)]">
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-32 sm:px-8">
      <p className="text-xs font-semibold uppercase tracking-[.22em] text-[var(--color-deep-plum)]">Invitation-only collaboration</p>
      <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.8rem,8vw,5.5rem)] leading-tight text-[var(--color-deep-plum)]">Give your students more with Sidra.</h1>
      <p className="mt-6 max-w-3xl text-lg leading-8">{cms.partnershipIntro}</p>
      <div className="mt-9 grid gap-4 md:grid-cols-3">{[
        ["6-month renewable agreement", "Operate the partnership from a dedicated Academy Dashboard and request renewal before expiry."],
        ["Up to 10% commission", "Earn on eligible approved seller onboarding fees actually received by Sidra. Registration alone is not eligible."],
        ["Partner resources", "Access referral tracking, current agreement, certificate and partnership requirements."],
      ].map(([title, body]) => <article key={title} className="rounded-lg border border-gold-500 bg-ivory-100 p-6 shadow-card"><h2 className="font-display text-3xl text-[var(--color-deep-plum)]">{title}</h2><p className="mt-4 text-base leading-7">{body}</p></article>)}</div>
      <div className="mt-9 rounded-xl bg-[var(--color-deep-plum)] p-7 text-[var(--color-porcelain)] sm:p-10"><h2 className="font-display text-4xl">Current partner obligations</h2><ul className="mt-5 grid list-disc gap-3 pl-5 text-base leading-7">
        <li>Minimum {cms.weeklyReelMinimum} Sidra partnership reel/post every week.</li><li>{cms.studentMeetingRequirement}</li><li>Never present a registration as an approved member or guaranteed commission.</li><li>Non-compliance may lead to suspension or loss of Sidra partner access.</li>
      </ul></div>
      <div className="mt-8 flex flex-wrap gap-3"><Link href="/academy/register" className="rounded-lg bg-[var(--color-deep-plum)] px-7 py-3 font-semibold text-[var(--color-porcelain)]">I have a private invitation</Link><Link href="/" className="rounded-lg border border-[var(--color-deep-plum)] px-7 py-3 font-semibold text-[var(--color-deep-plum)]">Back to Sidra</Link></div>
    </section>
  </main>;
}
