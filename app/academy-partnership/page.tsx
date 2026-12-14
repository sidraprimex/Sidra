import Link from "next/link";
import { DEFAULT_ACADEMY_CMS } from "@/lib/academy/defaultConfig";

export const metadata = {
  title: "Academy Partnership | Sidra",
  description:
    "Sidra Academy Partnership for selected academies and their students.",
};

export default function AcademyPartnershipPage(): React.JSX.Element {
  const cms = DEFAULT_ACADEMY_CMS;

  return (
    <main className="min-h-screen bg-[#0D0D0F] text-[#F5EFE5]">
      <section className="mx-auto max-w-6xl px-5 py-20 md:py-28">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C8A96A]">
          Invitation-only collaboration
        </p>
        <h1 className="mt-5 max-w-4xl font-serif text-5xl leading-tight md:text-7xl">
          A structured Sidra partnership for academies that want to give students more.
        </h1>
        <p className="mt-7 max-w-3xl text-base leading-8 text-[#D4CCBE]">
          {cms.partnershipIntro}
        </p>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            ["6-month renewable agreement", "Operate the partnership from a dedicated Academy Dashboard and request renewal before expiry."],
            ["Up to 10% approved-member commission", "Registration alone is not eligible. Commission is calculated only after Sidra approves the member and records the onboarding fee received."],
            ["CMS-governed requirements", "Sidra Admin can update commission, marketing obligations, agreement text and certificate wording without rebuilding this page."],
          ].map(([title, body]) => (
            <article key={title} className="rounded-3xl border border-[#C8A96A]/20 bg-white/[0.035] p-6">
              <h2 className="font-serif text-2xl">{title}</h2>
              <p className="mt-3 text-sm leading-7 text-[#CFC6B7]">{body}</p>
            </article>
          ))}
        </div>

        <div className="mt-12 rounded-3xl border border-[#C8A96A]/25 bg-[#151310] p-7">
          <h2 className="font-serif text-3xl">Current partner obligations</h2>
          <ul className="mt-5 grid gap-3 text-sm leading-7 text-[#D8D0C2]">
            <li>Minimum {cms.weeklyReelMinimum} Sidra partnership reel/post every week.</li>
            <li>{cms.studentMeetingRequirement}</li>
            <li>Never present a registration as an approved member or guaranteed commission.</li>
            <li>Non-compliance may lead to suspension or loss of Sidra partner access.</li>
          </ul>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/academy/register" className="rounded-full bg-[#C8A96A] px-7 py-3 font-semibold text-black">
            I have a private invitation
          </Link>
          <Link href="/" className="rounded-full border border-white/15 px-7 py-3 text-sm">
            Back to Sidra
          </Link>
        </div>
      </section>
    </main>
  );
}
