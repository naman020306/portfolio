"use client";

import { useEffect, useState } from "react";

const BOOT_LINES = [
  "booting naman@portfolio...",
  "$ whoami",
  "naman",
  "$ loading modules...",
  "modules loaded.",
];

const LINE_DELAY_MS = 300;
const FINAL_DELAY_MS = 400;

export function BootSequence({ onComplete }: { onComplete: () => void }) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (visibleCount >= BOOT_LINES.length) {
      const timer = setTimeout(onComplete, FINAL_DELAY_MS);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setVisibleCount((c) => c + 1), LINE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [visibleCount, onComplete]);

  return (
    <div>
      {BOOT_LINES.slice(0, visibleCount).map((line, i) => (
        <div key={i}>{line}</div>
      ))}
    </div>
  );
}
