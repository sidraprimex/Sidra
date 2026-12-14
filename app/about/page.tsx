import Link from "next/link";
import { FounderSpotlight } from "@/components/layout/FounderSpotlight";

export const metadata = { title: "About Sidra Jewels", description: "Meet Sidra Jewels, founded by Syed Afshar Khadri and part of Khadri Group of Industries." };

const principles = [
  ["Curated, never crowded.", "Selected resin artists and meaningful collections deserve space, context and attention."],
  ["Craft before commerce.", "Every Studio preserves the maker’s story, material process and artistic identity."],
  ["Luxury through restraint.", "Thoughtful presentation gives handcrafted products the attention they deserve."],
  ["Founder-controlled trust.", "Seller access, moderation, customer care and marketplace standards remain centrally governed."],
] as const;

export default function AboutPage(): React.JSX.Element {
  return <main className="min-h-screen sidra-page">
    <section className="border-b border-gold-500/40 px-5 pb-14 pt-32 sm:px-8 lg:pb-20"><div className="mx-auto max-w-6xl">
      <p className="text-xs font-semibold uppercase tracking-[.2em] text-[var(--color-deep-plum)]">Our story</p>
      <h1 className="mt-4 font-display text-[clamp(3rem,9vw,7rem)] leading-none text-[var(--color-deep-plum)]">About Sidra Jewels</h1>
      <p className="mt-6 max-w-3xl text-lg leading-8">A premium digital marketplace created to give resin artists, independent makers and handcrafted products the presentation, trust and commercial infrastructure they deserve.</p>
      <a href="#founder" className="mt-5 inline-block font-semibold text-[var(--color-deep-plum)] underline underline-offset-4">Meet our founder</a>
    </div></section>
    <FounderSpotlight about />
    <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 lg:pb-20">
      <h2 className="font-display text-4xl text-[var(--color-deep-plum)] sm:text-5xl">More than a marketplace.</h2>
      <div className="mt-5 max-w-4xl space-y-5 text-base leading-8 sm:text-lg">
        <p>Every approved artist receives a dedicated Studio with their own collections, visual storytelling, custom-order tools and a complete commerce journey.</p>
        <p>Customers can discover artists, understand their process, explore their work, request custom pieces and continue the relationship through orders, reviews, support and Studio following.</p>
      </div>
    </section>
    <section className="border-y border-gold-500/40 sidra-page-band px-5 py-14 sm:px-8"><div className="mx-auto max-w-6xl">
      <h2 className="font-display text-4xl text-[var(--color-deep-plum)] sm:text-5xl">The Sidra standard</h2>
      <div className="sidra-surface sidra-editorial-grid mt-7">{principles.map(([title, body], index) => <article key={title} className="sidra-editorial-item"><p className="sidra-index-orb">0{index + 1}</p><h3 className="mt-3 font-display text-3xl text-[var(--color-deep-plum)]">{title}</h3><p className="mt-3 text-base leading-7">{body}</p></article>)}</div>
    </div></section>
    <section className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-2">
      <div><h2 className="font-display text-4xl text-[var(--color-deep-plum)]">For artists</h2><p className="mt-4 text-base leading-8">Build a digital boutique with your own products, collections, customer relationships and performance tools.</p><Link href="/pricing" className="mt-6 inline-flex rounded-lg bg-[var(--color-deep-plum)] px-6 py-3 font-semibold text-[var(--color-porcelain)]">View seller pricing</Link></div>
      <div><h2 className="font-display text-4xl text-[var(--color-deep-plum)]">For customers</h2><p className="mt-4 text-base leading-8">Explore verified Studios, discover handcrafted collections and commission personalised pieces.</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/studios" className="rounded-lg border border-[var(--color-deep-plum)] px-6 py-3 font-semibold">Explore Studios</Link><Link href="/custom-orders" className="rounded-lg border border-[var(--color-deep-plum)] px-6 py-3 font-semibold">Custom orders</Link></div></div>
    </section>
  </main>;
}
