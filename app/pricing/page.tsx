import type { Metadata } from "next";
import { SellerPricingSection } from "@/components/homepage/SellerPricingSection";

export const metadata: Metadata = {
  title: "Seller Pricing",
  description: "Explore Sidra Jewels Free and paid Studio plans, marketplace commission and seller onboarding.",
  alternates: { canonical: "/pricing" },
};

export const revalidate = 60;

export default function PricingPage(): React.JSX.Element {
  return <main><SellerPricingSection standalone /></main>;
}
