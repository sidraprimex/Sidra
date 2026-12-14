import Link from "next/link";
import { getPublicSellerPricing } from "@/lib/server/publicSellerPricing";
import { sidraBrandIdentity } from "@/config/brandIdentity";

const inr = (paise: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(paise / 100);

export async function SellerPricingSection({ standalone = false }: { readonly standalone?: boolean } = {}): Promise<React.JSX.Element> {
  const { settings, usingDefaults } = await getPublicSellerPricing();
  return (
    <section id="seller-pricing" aria-labelledby="seller-pricing-title" className={standalone ? "scroll-mt-24 px-5 pb-16 pt-28 sm:px-8 lg:pb-24 lg:pt-32" : "scroll-mt-24 px-5 py-16 sm:px-8 lg:py-24"} style={{ background: "radial-gradient(circle at top right, rgba(217,167,176,.18), transparent 45%), var(--color-porcelain)" }}>
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold uppercase tracking-[.22em] text-[var(--color-deep-plum)]">For independent artists</p>
        {standalone ? <h1 id="seller-pricing-title" className="mt-4 font-display text-5xl text-[var(--color-deep-plum)] sm:text-6xl">Choose your Studio plan.</h1> : <h2 id="seller-pricing-title" className="mt-4 font-display text-5xl text-[var(--color-deep-plum)] sm:text-6xl">Choose your Studio plan.</h2>}
        <p className="mt-4 max-w-3xl text-base leading-7">Start with the Free monthly plan or choose a paid plan for a lower marketplace commission. Commission applies to the product selling price after seller discounts, excluding separately charged delivery fees — not your profit.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {settings.plans.filter((plan) => plan.enabled).map((plan) => {
            const custom = plan.id === "custom";
            return <article key={plan.id} className="flex min-w-0 flex-col rounded-lg border border-gold-500 bg-ivory-100 p-6 shadow-card">
              <h3 className="font-display text-3xl text-[var(--color-deep-plum)]">{plan.label}</h3>
              {!custom && plan.originalMonthlyFeePaise > plan.monthlyFeePaise ? <p className="mt-3 text-sm text-gray-700 line-through">{inr(plan.originalMonthlyFeePaise)}/month</p> : null}
              <p className="mt-4 font-display text-4xl text-[var(--color-deep-plum)]">{custom ? "Let's talk" : inr(plan.monthlyFeePaise)}{!custom ? <span className="ml-1 font-body text-sm">/ month</span> : null}</p>
              <p className="mt-4 text-sm font-semibold">{custom ? "Individually agreed commission" : `${plan.commissionMode === "range" ? "Up to " : ""}${plan.commissionBasisPoints / 100}% product-price commission`}</p>
              <p className="mt-4 text-base leading-7">{plan.description}</p>
              <p className="mt-6 border-t border-gold-500/40 pt-4 text-sm font-semibold text-[var(--color-deep-plum)]">Included benefits</p>
              <ul className="mt-3 grid gap-2 text-base leading-7">{(Array.isArray(plan.benefits) ? plan.benefits : []).map((benefit, index) => <li key={index}>✓ {benefit}</li>)}</ul>
              <Link href={custom ? sidraBrandIdentity.whatsappUrl : "/sell-on-sidra"} className="mt-auto pt-6"><span className="block rounded-md bg-[var(--color-deep-plum)] px-4 py-3 text-center text-sm font-semibold text-white">{custom ? "Discuss a custom plan" : "Open your Studio"}</span></Link>
            </article>;
          })}
        </div>
        <p className="mt-6 text-sm leading-6 text-gray-700">A separate one-time seller onboarding fee of {inr(settings.onboardingFeePaise)} applies under the seller onboarding terms. The Free plan means no monthly subscription fee; it does not waive onboarding. Paid plans are activated after payment verification. Existing sellers can manage their plan in <Link className="underline" href="/studio-admin/subscription">Studio subscription settings</Link>.</p>
        {usingDefaults ? <p className="mt-2 text-xs text-gray-700">Standard plan rates shown. Confirm current pricing during activation.</p> : null}
      </div>
    </section>
  );
}
