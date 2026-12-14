import Image from "next/image";
import Link from "next/link";
import { sidraBrandIdentity } from "@/config/brandIdentity";

export function SidraLogo({ size = 48, decorative = false, className = "" }: {
  readonly size?: number;
  readonly decorative?: boolean;
  readonly className?: string;
}): React.JSX.Element {
  return <Image
    src={sidraBrandIdentity.logoPath}
    width={size}
    height={size}
    alt={decorative ? "" : "Sidra Jewels official logo"}
    unoptimized
    className={`sidra-official-logo ${className}`}
  />;
}

export function SidraBrandLink({ size = 44, tone = "dark", compact = false, onClick }: {
  readonly size?: number;
  readonly tone?: "light" | "dark";
  readonly compact?: boolean;
  readonly onClick?: () => void;
}): React.JSX.Element {
  return <Link href="/" aria-label="Sidra Jewels home" onClick={onClick}
    className={`sidra-brand-link sidra-brand-${tone} ${compact ? "sidra-brand-compact" : ""}`}>
    <SidraLogo size={size} decorative />
    <span className="sidra-brand-word">SIDRA<span>JEWELS</span></span>
  </Link>;
}
