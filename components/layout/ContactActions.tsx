import { sidraBrandIdentity as brand } from "@/config/brandIdentity";

export function ContactActions(): React.JSX.Element {
  return <div className="sidra-contact-actions">
    <a className="sidra-contact-link" href={`mailto:${brand.email}`} aria-label={`Email Sidra Jewels at ${brand.email}`}>
      <span className="sidra-contact-orb" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></span>
      <span className="sidra-contact-copy"><span>Email us</span><strong>{brand.email}</strong></span><span className="sidra-contact-arrow" aria-hidden="true">↗</span>
    </a>
    <a className="sidra-contact-link" href={brand.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label={`Chat with Sidra Jewels on WhatsApp at ${brand.whatsappDisplay}`}>
      <span className="sidra-contact-orb" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 11.5a8 8 0 0 1-8 8 8.2 8.2 0 0 1-3.6-.85L4 20l1.3-4.4A8 8 0 1 1 20 11.5Z"/><path d="M9 8c-.8 1 .2 3.1 1.8 4.7s3.6 2.5 4.6 1.7l.9-1-2.3-1.3-1 1a6 6 0 0 1-2.8-2.8l1-1L9.9 7Z"/></svg></span>
      <span className="sidra-contact-copy"><span>WhatsApp</span><strong>{brand.whatsappDisplay}</strong></span><span className="sidra-contact-arrow" aria-hidden="true">↗</span>
    </a>
  </div>;
}
