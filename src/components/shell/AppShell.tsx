"use client";

import { useState } from "react";
import { Terminal } from "@/components/terminal/Terminal";
import { IdentityPane } from "@/components/identity/IdentityPane";
import { FuturisticLanding } from "@/components/landing/FuturisticLanding";
import styles from "./AppShell.module.css";

type View = "terminal" | "closing" | "home" | "opening";

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

export function AppShell() {
  const [hasInteracted, setHasInteracted] = useState(false);
  const [view, setView] = useState<View>("home");

  if (view === "home") {
    return <FuturisticLanding onOpenTerminal={() => setView(prefersReducedMotion() ? "terminal" : "opening")} />;
  }

  const animClass = view === "closing" ? styles.closing : view === "opening" ? styles.opening : "";

  return (
    <div
      className={`${styles.appShell} ${animClass}`}
      onAnimationEnd={(e) => {
        // Ignore animations bubbling up from inside the terminal (boot, pills…).
        if (e.target !== e.currentTarget) return;
        setView(view === "closing" ? "home" : "terminal");
      }}
    >
      <div className={styles.mainContentArea}>
        <section
          className={`${styles.identityPane} ${hasInteracted ? styles.hideOnMobile : ""}`}
          aria-label="Developer identity"
        >
          <IdentityPane />
        </section>
        <section className={styles.terminalPane}>
          <Terminal
            onFirstCommand={() => setHasInteracted(true)}
            onClose={() => setView(prefersReducedMotion() ? "home" : "closing")}
          />
        </section>
      </div>
    </div>
  );
}
