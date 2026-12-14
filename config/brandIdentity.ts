export const sidraBrandIdentity = {
  name: "Sidra Jewels",
  logoPath: "/brand/sidra-logo.webp",
  logoUrl: "https://www.sidrajewels.in/brand/logo.png",
  url: "https://www.sidrajewels.in",
  parentOrganization: "Khadri Group of Industries",
  founder: "Syed Afshar Khadri",
  email: "sidraprimex@gmail.com",
  whatsappDisplay: "+91 90192 54743",
  whatsappUrl: "https://wa.me/919019254743",
} as const;

export const sidraOrganizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": sidraBrandIdentity.url + "/#organization",
  name: sidraBrandIdentity.name,
  alternateName: "Sidra",
  logo: { "@type": "ImageObject", url: sidraBrandIdentity.logoUrl, width: 320, height: 320 },
  url: sidraBrandIdentity.url,
  description: "A curated marketplace for resin art and handcrafted goods, part of Khadri Group of Industries.",
  parentOrganization: { "@type": "Organization", name: sidraBrandIdentity.parentOrganization },
  founder: { "@type": "Person", name: sidraBrandIdentity.founder },
  email: sidraBrandIdentity.email,
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "business enquiries",
    telephone: "+91-9019254743",
    email: sidraBrandIdentity.email,
    url: sidraBrandIdentity.whatsappUrl,
  },
} as const;
