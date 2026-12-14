"use client";

import { SidraLogo } from "@/components/layout/SidraLogo";
import Link from "next/link";
import { useEffect, useState } from "react";
import { foundationContent } from "@/cms/foundationContent";
import { getFooterContent } from "@/services/cmsService";
import { sidraBrandIdentity as brand } from "@/config/brandIdentity";
import { ContactActions } from "@/components/layout/ContactActions";
import type { FooterContent } from "@/types/content";

export function Footer(): React.JSX.Element {
  const [content, setContent] = useState<FooterContent>(foundationContent.footer);
  useEffect(() => {
    let active = true;
    getFooterContent().then((next) => { if (active) setContent(next); }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  return (
    <footer className="sidra-footer" aria-label="Sidra website footer">
      <div className="sidra-footer-inner">
        <div className="sidra-footer-top">
          <div className="sidra-footer-brand">
            <Link href="/" className="sidra-footer-lockup" aria-label="Sidra Jewels home"><SidraLogo size={86} decorative /><span className="sidra-wordmark">SIDRA<span>JEWELS</span></span></Link>
            <p>{content.brandLine}</p>
            <p className="sidra-footer-parent">Part of {brand.parentOrganization}</p>
          </div>
          <div className="sidra-footer-contact">
            <h2>Let’s connect.</h2>
            <ContactActions />
          </div>
        </div>
        <nav aria-label="Footer navigation" className="sidra-footer-groups">
          {content.groups.map((group) => (
            <div key={group.id} className="sidra-footer-group">
              <h2>{group.title}</h2>
              <ul className="sidra-footer-links">
                {group.links.map((link) => (
                  <li key={link.id}><Link href={link.href} className="sidra-footer-pill">
                    <span>{link.label}</span><span className="sidra-link-orb" aria-hidden="true">↗</span>
                  </Link></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="sidra-footer-bottom"><p>{content.legalLine}</p><Link href="/about">Discover Sidra <span aria-hidden="true">↗</span></Link></div>
      </div>
    </footer>
  );
}
