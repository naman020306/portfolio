"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import styles from "./ProjectGallery.module.css";

// Default cadence for project screenshot galleries. Callers (e.g. the avatar)
// can override — the avatar holds far longer so it switches only occasionally.
const DEFAULT_HOLD_MS = 2200;
const DEFAULT_FADE_MS = 700;

interface ProjectGalleryProps {
  images: string[];
  alt: string;
  sizes?: string;
  holdMs?: number; // how long each frame stays before crossfading
  fadeMs?: number; // crossfade duration
  // "cover" fills/crops (site previews); "contain" shows the whole image
  // (portrait phone screenshots — the full app screen, not just the top).
  objectFit?: "cover" | "contain";
}

/**
 * Auto-cycling crossfade of images — the same "hold, fade to next" motion as the
 * lanyard badge. Two stacked layers: a `base` holding the previous frame fully
 * opaque, and a `top` holding the current frame that fades in over it. Because
 * the base never drops out, the dark background never shows through mid-fade; and
 * because the top remounts (keyed on `active`) it re-runs its fade-in every time,
 * so the animation works even with just two images (avatar <-> photo). One image
 * shows statically; reduced-motion holds the current frame. Callers only mount
 * this with >= 1 image; the empty-state fallback lives in the parent.
 */
export function ProjectGallery({
  images,
  alt,
  sizes = "(max-width: 720px) 100vw, 45vw",
  holdMs = DEFAULT_HOLD_MS,
  fadeMs = DEFAULT_FADE_MS,
  objectFit = "cover",
}: ProjectGalleryProps) {
  const [{ active, prev }, setFrame] = useState({ active: 0, prev: 0 });
  // Contain (full phone screen) is centred; cover (site preview) anchors to the top.
  const objectPosition = objectFit === "contain" ? "center" : "top center";

  useEffect(() => {
    if (images.length < 2) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = window.setInterval(() => {
      setFrame((f) => ({ prev: f.active, active: (f.active + 1) % images.length }));
    }, holdMs + fadeMs);
    return () => window.clearInterval(id);
  }, [images.length, holdMs, fadeMs]);

  return (
    <div className={styles.gallery}>
      {/* Previous frame, held opaque beneath so nothing shows through the fade. */}
      <Image
        src={images[prev]}
        alt=""
        fill
        sizes={sizes}
        aria-hidden
        className={styles.base}
        style={{ objectFit, objectPosition }}
      />
      {/* Current frame, re-keyed so its fade-in restarts on every change. */}
      <Image
        key={active}
        src={images[active]}
        alt={alt}
        fill
        sizes={sizes}
        className={styles.top}
        style={{ objectFit, objectPosition, animationDuration: `${fadeMs}ms` }}
      />
    </div>
  );
}
