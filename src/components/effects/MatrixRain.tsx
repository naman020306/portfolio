"use client";

import { useEffect, useState } from "react";
import styles from "./MatrixRain.module.css";

interface Column {
  left: number;
  duration: number;
  delay: number;
  chars: string;
}

function randomChars(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += Math.random() < 0.5 ? "0" : "1";
    out += "\n";
  }
  return out;
}

function buildColumns(count: number): Column[] {
  return Array.from({ length: count }, (_, i) => ({
    left: (i * 100) / count,
    duration: 8 + Math.random() * 6,
    delay: Math.random() * 8,
    chars: randomChars(20),
  }));
}

/** Purely decorative, low-opacity falling-binary backdrop. */
export function MatrixRain() {
  // Randomized content must never render during SSR/first paint (would mismatch
  // the client's own random values on hydration) — start empty, populate after mount.
  const [columns, setColumns] = useState<Column[]>([]);

  useEffect(() => {
    const isNarrow = window.innerWidth < 768;
    // Deliberately client-only: this is the standard fix for randomized
    // decorative content that must never appear in SSR output (see above).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setColumns(buildColumns(isNarrow ? 20 : 50));
  }, []);

  return (
    <div className={styles.matrixContainer} aria-hidden="true">
      {columns.map((col, i) => (
        <div
          key={i}
          className={styles.matrixColumn}
          style={{
            left: `${col.left}%`,
            animationDuration: `${col.duration}s`,
            animationDelay: `${col.delay}s`,
          }}
        >
          {col.chars}
        </div>
      ))}
    </div>
  );
}
