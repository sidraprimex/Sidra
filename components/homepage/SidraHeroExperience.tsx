"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { SIDRA_HERO_IMAGES } from "@/components/homepage/sidraMediaManifest";
import { useAuth } from "@/hooks/useAuth";

interface SidraHeroExperienceProps {
  readonly eyebrow: string;
  readonly headline: string;
  readonly subhead: string;
  readonly primaryCtaLabel: string;
  readonly primaryCtaHref: string;
  readonly secondaryCtaLabel: string;
  readonly secondaryCtaHref: string;
  readonly videoUrl?: string;
  readonly images?: readonly string[];
}

const LAST_HERO_KEY = "sidra-last-hero-image";

function safeHref(value: string, fallback: string): string {
  return value.startsWith("/") ? value : fallback;
}

function resolveFirstName(
  fullName?: string | null,
  displayName?: string | null,
  email?: string | null,
): string | null {
  const value =
    fullName?.trim() ||
    displayName?.trim() ||
    email?.split("@")[0]?.trim();

  return value?.split(/\s+/)[0] || null;
}

function chooseNextImage(images: readonly string[]): string {
  let previous = "";

  try {
    previous = window.localStorage.getItem(LAST_HERO_KEY) ?? "";
  } catch {
    previous = "";
  }

  const candidates = images.filter(
    (image) => image !== previous,
  );

  const pool =
    candidates.length > 0 ? candidates : images;

  const values = new Uint32Array(1);
  window.crypto.getRandomValues(values);

  const selected = pool[values[0] % pool.length];

  try {
    window.localStorage.setItem(LAST_HERO_KEY, selected);
  } catch {
    // Storage may be unavailable.
  }

  return selected;
}

export function SidraHeroExperience({
  eyebrow,
  headline,
  subhead,
  primaryCtaLabel,
  primaryCtaHref,
  secondaryCtaLabel,
  secondaryCtaHref,
  videoUrl = "",
  images = [],
}: SidraHeroExperienceProps): React.JSX.Element {
  const imagePool = images.length > 0 ? images : SIDRA_HERO_IMAGES;
  const fallbackImage: string =
    imagePool[0];

  const [selectedImage, setSelectedImage] =
    useState<string>(fallbackImage);

  const [ready, setReady] = useState(false);
  const { loading, profile, user } = useAuth();

  useEffect(() => {
    setSelectedImage(chooseNextImage(imagePool));
    setReady(true);
  }, [imagePool]);

  const greeting = useMemo(() => {
    const name = resolveFirstName(
      profile?.fullName,
      user?.displayName,
      user?.email,
    );

    return !loading && name ? `Hello, ${name}` : eyebrow;
  }, [
    eyebrow,
    loading,
    profile?.fullName,
    user?.displayName,
    user?.email,
  ]);

  return (
    <section className="bg-ivory-100 pt-20 text-[var(--color-deep-onyx)] sm:pt-28">
      <div className="mx-auto grid max-w-7xl items-center gap-7 px-5 pb-10 sm:px-8 md:grid-cols-[1fr_1.08fr] md:gap-12 lg:pb-16">
        <div className="order-2 min-w-0 py-4 md:order-1 md:py-14">
          <p className="text-xs font-semibold uppercase tracking-[.22em] text-[var(--color-deep-plum)]">{greeting}</p>
          <div className="mt-4 h-px w-14 bg-[var(--color-dusty-rose)]" />
          <h1 className="mt-5 max-w-[17ch] break-words font-display text-[clamp(3rem,7vw,6.4rem)] leading-[.98] tracking-[-.035em] text-[var(--color-deep-plum)]">{headline}</h1>
          <p className="mt-6 max-w-xl text-base leading-8 sm:text-lg">{subhead}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={safeHref(primaryCtaHref, "/studios")} className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[var(--color-deep-plum)] px-6 py-3 text-sm font-semibold text-[var(--color-porcelain)]">{primaryCtaLabel}<span className="ml-3" aria-hidden="true">→</span></Link>
            <Link href={safeHref(secondaryCtaHref, "/collections")} className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[var(--color-deep-plum)] px-6 py-3 text-sm font-semibold text-[var(--color-deep-plum)]">{secondaryCtaLabel}</Link>
          </div>
          <p className="mt-7 text-xs uppercase tracking-[.15em] text-[var(--color-deep-plum)]">Independent artists · Handcrafted collections</p>
        </div>
        <div className="relative order-1 aspect-[4/3] overflow-hidden rounded-lg border border-[rgba(59,30,53,.15)] bg-ivory-100 md:order-2 md:aspect-[4/5] lg:aspect-[5/6]">
          <motion.div key={selectedImage} initial={{opacity:0.7,scale:1.03}} animate={{opacity:ready?1:0.85,scale:1}} transition={{duration:0.9}} className="absolute inset-0">
            {videoUrl ? <video src={videoUrl} poster={selectedImage} autoPlay muted loop playsInline className="h-full w-full object-cover object-center"/> : <Image src={selectedImage} alt="Luxury handcrafted resin artwork" fill priority sizes="(max-width: 767px) 100vw, 50vw" className="object-cover object-center"/>}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
