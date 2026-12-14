"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navigation } from "@/components/layout/Navigation";
import { OpeningCinematic } from "@/components/motion/OpeningCinematic";

const standalonePrefixes = [
  "/login",
  "/register",
  "/forgot-password",
  "/verify-email",
  "/not-authorized",
  "/account",
  "/admin",
  "/studio-admin",
  "/academy",
] as const;

function isStandaloneRoute(pathname: string) {
  return standalonePrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const standalone = isStandaloneRoute(pathname);

  const publicAuth = ["/login", "/register", "/forgot-password", "/verify-email", "/not-authorized", "/academy/login", "/academy/register"].includes(pathname);
  if (standalone) return publicAuth
    ? <div className="sidra-public-content min-h-dvh">{children}</div>
    : <>{children}</>;

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-porcelain)]">
      {pathname === "/" ? <OpeningCinematic /> : null}
      <Navigation />
      <div className={pathname === "/" ? "flex-1" : "sidra-public-content flex-1"} data-site-header={pathname === "/" ? undefined : "true"}>{children}</div>
      <Footer />
    </div>
  );
}
