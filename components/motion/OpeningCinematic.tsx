"use client";

import { useEffect, useRef, useState } from "react";

const DURATION_MS = 10000;
const FILM = "/media/sidra/opening/sidra-quiet-luxury.mp4";
const PORTRAIT_FILM = "/media/sidra/opening/sidra-quiet-luxury-mobile.mp4";
const ORIGINAL_FILM = "/media/sidra/opening/sidra-opening.mp4";
const SEEN_KEY = "sidra-quiet-luxury-seen-v1";

export function OpeningCinematic(): React.JSX.Element | null {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [src, setSrc] = useState(FILM);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch { /* private browsing */ }
    setSrc(window.matchMedia("(max-aspect-ratio: 3/4)").matches ? PORTRAIT_FILM : FILM);
    setVisible(true);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timeout = window.setTimeout(() => setVisible(false), DURATION_MS + 1500);
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setVisible(false); };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const video = videoRef.current;
    if (video) void video.play().catch(() => setVisible(false));
  }, [visible, src]);

  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-ivory-100" aria-label="Sidra Jewels opening film">
      <video ref={videoRef} src={src} className="h-full w-full object-contain" autoPlay muted playsInline preload="auto" controls={false}
        onEnded={() => setVisible(false)}
        onTimeUpdate={(event) => { if (event.currentTarget.currentTime >= 10) setVisible(false); }}
        onError={() => { if (src !== ORIGINAL_FILM) setSrc(ORIGINAL_FILM); else setVisible(false); }}
      />
      <button type="button" onClick={() => setVisible(false)} className="absolute right-4 top-4 rounded-full border border-[var(--color-deep-plum)] bg-ivory-100 px-5 py-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--color-deep-plum)] sm:right-8 sm:top-8">Skip</button>
    </div>
  );
}
