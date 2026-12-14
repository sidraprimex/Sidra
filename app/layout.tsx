import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { sidraBrandIdentity, sidraOrganizationSchema } from "@/config/brandIdentity";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { RoleClaimRefreshBridge } from "@/components/auth/RoleClaimRefreshBridge";
import { SiteFrame } from "@/components/layout/SiteFrame";
import { RuntimeThemeProvider } from "@/components/runtime/RuntimeThemeProvider";
import { RuntimeContentProvider } from "@/components/runtime/RuntimeContentProvider";

export const metadata: Metadata = {
  metadataBase: new URL(sidraBrandIdentity.url),
  title: { default: "Sidra Jewels | Handmade & Resin Art Marketplace", template: "%s · Sidra Jewels" },
  description: "Sidra Jewels, founded by Syed Afshar Khadri, is part of Khadri Group of Industries. Discover handcrafted goods, resin art and independent seller Studios.",
  applicationName: sidraBrandIdentity.name,
  openGraph: { siteName: sidraBrandIdentity.name, type: "website", locale: "en_IN", images: [{ url: "/brand/logo.png", width: 320, height: 320, alt: "Sidra Jewels official logo" }] },
  twitter: { card: "summary", images: ["/brand/logo.png"] },
  manifest: "/manifest.webmanifest",
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#3B1E35",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(sidraOrganizationSchema).replace(/</g, "\\u003c") }} />
        <RuntimeThemeProvider>
          <RuntimeContentProvider>
          <AuthProvider>
            <RoleClaimRefreshBridge />
            <SiteFrame>{children}</SiteFrame>
          </AuthProvider>
          </RuntimeContentProvider>
        </RuntimeThemeProvider>
      </body>
    </html>
  );
}
