import Link from "next/link";
import { sidraBrandIdentity as brand } from "@/config/brandIdentity";

export function BrandIdentity({ footer = false }: { readonly footer?: boolean }): React.JSX.Element {
  return (
    <div className={footer ? "mt-6 space-y-2 text-sm leading-6 text-white/80" : "space-y-4 text-sm leading-7"}>
      <p><strong>Sidra Jewels</strong> is part of <strong>{brand.parentOrganization}</strong>.</p>
      <p>Founder &amp; Owner: <strong>{brand.founder}</strong></p>
      <p>Business email: <a className="break-all underline underline-offset-4" href={`mailto:${brand.email}`}>{brand.email}</a></p>
      <p>WhatsApp: <a className="underline underline-offset-4" href={brand.whatsappUrl}>{brand.whatsappDisplay}</a></p>
      {footer ? <Link className="underline underline-offset-4" href="/about#founder">About Sidra Jewels</Link> : null}
    </div>
  );
}
