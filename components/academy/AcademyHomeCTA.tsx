import Link from "next/link";

export function AcademyHomeCTA(): React.JSX.Element {
  return (
    <section className="border-y border-[#D8C7A5]/25 bg-[#0E0E0F] px-5 py-20 text-[#F6F0E5]">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-[#C8A96A]/25 bg-[radial-gradient(circle_at_top_right,rgba(200,169,106,0.18),transparent_34%),linear-gradient(135deg,#171512,#0D0D0E)] p-8 shadow-2xl md:p-14">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C8A96A]">
          Sidra Academy Collaboration
        </p>
        <div className="mt-5 grid gap-8 lg:grid-cols-[1.45fr_.8fr] lg:items-end">
          <div>
            <h2 className="max-w-4xl font-serif text-4xl leading-tight md:text-6xl">
              Bring your students into the Sidra partner ecosystem.
            </h2>
            <p className="mt-5 max-w-3xl text-sm leading-7 text-[#D8D0C2] md:text-base">
              Selected academies receive a dedicated partner dashboard, referral tracking,
              downloadable agreement and certificate, renewable six-month collaboration
              and CMS-governed partnership resources.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link
              href="/academy-partnership"
              className="rounded-full bg-[#C8A96A] px-6 py-3 text-sm font-semibold text-black transition hover:brightness-110"
            >
              Explore Academy Partnership
            </Link>
            <Link
              href="/academy/register"
              className="rounded-full border border-[#C8A96A]/45 px-6 py-3 text-sm font-semibold text-[#F6F0E5] transition hover:bg-[#C8A96A]/10"
            >
              Activate Invitation
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
