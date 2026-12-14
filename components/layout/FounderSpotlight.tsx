import { SidraLogo } from "@/components/layout/SidraLogo";
import Link from "next/link";
import { sidraBrandIdentity as brand } from "@/config/brandIdentity";
import { ContactActions } from "@/components/layout/ContactActions";

export function FounderSpotlight({ about = false }: { readonly about?: boolean }): React.JSX.Element {
  return (
    <section id="founder" aria-labelledby="founder-title" className="sidra-founder-section">
      <div className="sidra-founder">
        <div className="sidra-founder-emblem" aria-hidden="true">
          <div className="sidra-founder-ring">
            <span className="sidra-founder-ring-label">SIDRA JEWELS</span>
            <SidraLogo size={104} decorative className="sidra-founder-logo" />
            <span className="sidra-founder-monogram sidra-founder-initials">SAK</span>
            <span className="sidra-founder-ring-label">FOUNDER &amp; OWNER</span>
          </div>
          <span className="sidra-founder-emblem-caption">KHADRI GROUP OF INDUSTRIES</span>
        </div>
        <div className="sidra-founder-content">
          <p className="sidra-feature-kicker">The people behind Sidra · Founder &amp; Owner</p>
          <h2 id="founder-title">{brand.founder}</h2>
          <p className="sidra-founder-organization">{brand.name} · {brand.parentOrganization}</p>
          <p className="sidra-founder-description">Sidra Jewels is part of {brand.parentOrganization}, created to connect independent resin artists and customers through professional online Studios, handcrafted collections and bespoke creations.</p>
          {!about ? <Link href="/about#founder" className="sidra-founder-more">Discover our story <span aria-hidden="true">↗</span></Link> : null}
          <div className="sidra-founder-contact"><ContactActions /></div>
        </div>
      </div>
    </section>
  );
}
