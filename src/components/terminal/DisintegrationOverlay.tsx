"use client";

import { useEffect, useRef, type RefObject } from "react";
import { buildField, type ParticleField } from "./disintegration";
import styles from "./Disintegration.module.css";

// Phase timeline (ms from mount). Freeze -> energy -> crack -> dust -> remaining.
const T_ENERGY = 220; // energy pulse + glow + shake begin
const T_CRACK = 560; // particles built, content dissolves, fragments hold then drift
const T_DUST = 1200; // earliest the field may be considered "done"
const T_SAFETY = 5200; // hard stop so the terminal always comes back

export type ClearPhase = "idle" | "energize" | "dissolve";

interface DisintegrationOverlayProps {
  /** The content element to sample and dissolve (sized to fill the terminal). */
  targetRef: RefObject<HTMLElement | null>;
  /** Phase signal — the parent applies the matching CSS class to the content. */
  onPhase: (phase: ClearPhase) => void;
  /** Called once the last dust particle has faded — restore the fresh terminal. */
  onComplete: () => void;
}

/**
 * Reusable snapshot-free disintegration overlay. Samples `targetRef`'s live DOM
 * into a ParticleField and drives the 6-phase collapse on a single rAF loop. It
 * reports phase transitions via onPhase so the parent (not this component) owns
 * the CSS class on the content — keeping React the source of truth so a mid-
 * animation re-render can't wipe the effect. Skips entirely under prefers-
 * reduced-motion; only the parent resets terminal state, in onComplete.
 */
export function DisintegrationOverlay({ targetRef, onPhase, onComplete }: DisintegrationOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = targetRef.current;
    const canvas = canvasRef.current;
    if (!target || !canvas) {
      onComplete();
      return;
    }
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      onComplete();
      return;
    }

    const rect = target.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      onComplete();
      return;
    }
    ctx.scale(dpr, dpr);

    let field: ParticleField | null = null;
    let built = false;
    let dissolved = false;
    let done = false;
    let raf = 0;

    const t0 = performance.now();
    let last = t0;

    const energyTimer = window.setTimeout(() => onPhase("energize"), T_ENERGY);

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      onComplete();
    };

    const loop = (now: number) => {
      const elapsed = now - t0;
      const dt = Math.min(50, now - last);
      last = now;

      if (!built && elapsed >= T_CRACK) {
        built = true;
        field = buildField(target); // sample the still-visible content
      }
      if (!dissolved && elapsed >= T_CRACK) {
        dissolved = true;
        onPhase("dissolve"); // real content fades out as the dust takes over
      }

      ctx.clearRect(0, 0, rect.width, rect.height);
      if (field) {
        field.update(dt);
        field.draw(ctx);
      }

      const emptied = field !== null && field.alive === 0 && elapsed > T_DUST;
      if (emptied || elapsed >= T_SAFETY) {
        finish();
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(energyTimer);
    };
  }, [targetRef, onPhase, onComplete]);

  return (
    <div className={styles.overlay} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
      <div className={styles.pulse} />
      <div className={styles.scanlines} />
      <div className={styles.crt} />
      <div className={styles.vignette} />
    </div>
  );
}
