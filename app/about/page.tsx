import Link from "next/link";
import { sidraBrandIdentity as brand } from "@/config/brandIdentity";

export const metadata = { title: "About Sidra Jewels", description: "Meet Sidra Jewels, founded by Syed Afshar Khadri and part of Khadri Group of Industries." };

const principles = [
  ["Curated, never crowded.", "Selected resin artists and meaningful collections deserve space, context and attention."],
  ["Craft before commerce.", "Every Studio preserves the maker’s story, material process and artistic identity."],
  ["Luxury through restraint.", "Thoughtful presentation gives handcrafted products the attention they deserve."],
  ["Founder-controlled trust.", "Seller access, moderation, customer care and marketplace standards remain centrally governed."],
] as const;

export default function AboutPage(): React.JSX.Element {
  return <main className="min-h-screen bg-ivory-100 text-[var(--color-deep-onyx)]">
    <section className="border-b border-gold-500/40 px-5 pb-14 pt-32 sm:px-8 lg:pb-20"><div className="mx-auto max-w-6xl">
      <p className="text-xs font-semibold uppercase tracking-[.2em] text-[var(--color-deep-plum)]">Our story</p>
      <h1 className="mt-4 font-display text-[clamp(3rem,9vw,7rem)] leading-none text-[var(--color-deep-plum)]">About Sidra Jewels</h1>
      <p className="mt-6 max-w-3xl text-lg leading-8">A premium digital marketplace created to give resin artists, independent makers and handcrafted products the presentation, trust and commercial infrastructure they deserve.</p>
      <a href="#founder" className="mt-5 inline-block font-semibold text-[var(--color-deep-plum)] underline underline-offset-4">Meet our founder</a>
    </div></section>
    <section id="founder" aria-labelledby="founder-title" className="mx-auto max-w-6xl scroll-mt-28 px-5 py-12 sm:px-8 lg:py-16">
      <div className="overflow-hidden rounded-xl bg-[var(--color-deep-plum)] p-7 text-[var(--color-porcelain)] shadow-card sm:p-12 lg:p-16">
        <p className="text-xs font-semibold uppercase tracking-[.22em] text-[var(--color-dusty-rose)]">Founder &amp; Owner</p>
        <h2 id="founder-title" className="mt-5 font-display text-[clamp(2.8rem,7vw,5.5rem)] leading-[1.04]">{brand.founder}</h2>
        <p className="mt-4 text-xl font-semibold text-[var(--color-dusty-rose)]">Sidra Jewels · {brand.parentOrganization}</p>
        <p className="mt-6 max-w-3xl text-base leading-8 sm:text-lg">Sidra Jewels is part of Khadri Group of Industries. Founded by Syed Afshar Khadri, Sidra brings independent artists and customers together through professional online Studios, product discovery, custom orders and a connected selling experience.</p>
        <div className="mt-8 grid gap-5 border-t border-gold-500/40 pt-7 sm:grid-cols-2">
          <div><p className="text-sm font-semibold text-[var(--color-dusty-rose)]">Official business email</p><a className="mt-2 block break-all text-lg font-semibold underline underline-offset-4" href={`mailto:${brand.email}`}>{brand.email}</a></div>
          <div><p className="text-sm font-semibold text-[var(--color-dusty-rose)]">Business WhatsApp</p><a className="mt-2 block text-lg font-semibold underline underline-offset-4" href={brand.whatsappUrl}>{brand.whatsappDisplay}</a></div>
        </div>
      </div>
    </section>
    <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 lg:pb-20">
      <h2 className="font-display text-4xl text-[var(--color-deep-plum)] sm:text-5xl">More than a marketplace.</h2>
      <div className="mt-5 max-w-4xl space-y-5 text-base leading-8 sm:text-lg">
        <p>Every approved artist receives a dedicated Studio with their own collections, visual storytelling, custom-order tools and a complete commerce journey.</p>
        <p>Customers can discover artists, understand their process, explore their work, request custom pieces and continue the relationship through orders, reviews, support and Studio following.</p>
      </div>
    </section>
    <section className="border-y border-gold-500/40 bg-[rgba(217,167,176,.2)] px-5 py-14 sm:px-8"><div className="mx-auto max-w-6xl">
      <h2 className="font-display text-4xl text-[var(--color-deep-plum)] sm:text-5xl">The Sidra standard</h2>
      <div className="mt-7 grid gap-4 sm:grid-cols-2">{principles.map(([title, body], index) => <article key={title} className="rounded-lg border border-gold-500 bg-ivory-100 p-6 sm:p-8"><p className="text-xs font-semibold text-[var(--color-deep-plum)]">0{index + 1}</p><h3 className="mt-3 font-display text-3xl text-[var(--color-deep-plum)]">{title}</h3><p className="mt-3 text-base leading-7">{body}</p></article>)}</div>
    </div></section>
    <section className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-2">
      <div><h2 className="font-display text-4xl text-[var(--color-deep-plum)]">For artists</h2><p className="mt-4 text-base leading-8">Build a digital boutique with your own products, collections, customer relationships and performance tools.</p><Link href="/pricing" className="mt-6 inline-flex rounded-lg bg-[var(--color-deep-plum)] px-6 py-3 font-semibold text-[var(--color-porcelain)]">View seller pricing</Link></div>
      <div><h2 className="font-display text-4xl text-[var(--color-deep-plum)]">For customers</h2><p className="mt-4 text-base leading-8">Explore verified Studios, discover handcrafted collections and commission personalised pieces.</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/studios" className="rounded-lg border border-[var(--color-deep-plum)] px-6 py-3 font-semibold">Explore Studios</Link><Link href="/custom-orders" className="rounded-lg border border-[var(--color-deep-plum)] px-6 py-3 font-semibold">Custom orders</Link></div></div>
    </section>
  </main>;
}
