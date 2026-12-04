"use client";

import rawPortfolioData from "@/data/generated/portfolio-data.json";
import type { PortfolioData } from "@/types/portfolio";
import { getEnrichedProjects } from "@/lib/terminal/projects";
import styles from "./StatsPanel.module.css";

const portfolioData = rawPortfolioData as unknown as PortfolioData;

// GitHub reports some non-languages; hide the obvious noise from the chart.
const LANGUAGE_DENYLIST = new Set(["Rich Text Format", "Roff", "Text"]);
const MAX_BARS = 8;

// Sequential green ramp (magnitude encoding): darker = fewer, brighter = more.
const RAMP_LOW: [number, number, number] = [0x16, 0x65, 0x34];
const RAMP_HIGH: [number, number, number] = [0x86, 0xef, 0xac];

function rampColor(t: number): string {
  const c = RAMP_LOW.map((lo, i) => Math.round(lo + (RAMP_HIGH[i] - lo) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

interface Tile {
  label: string;
  value: number;
  accent: string;
}

export function StatsPanel() {
  const { totalPublicRepos, distinctLanguages, totalStars, reposByLanguage } = portfolioData.stats;

  const tiles: Tile[] = [
    { label: "Public repos", value: totalPublicRepos, accent: "#22c55e" },
    { label: "Languages", value: distinctLanguages, accent: "#2dd4bf" },
    { label: "Featured projects", value: getEnrichedProjects().length, accent: "#fbbf24" },
    { label: "Total stars", value: totalStars, accent: "#a78bfa" },
  ];

  const languages = Object.entries(reposByLanguage)
    .filter(([name]) => !LANGUAGE_DENYLIST.has(name))
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_BARS);
  const maxCount = languages.length ? languages[0][1] : 1;

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>~/stats</div>

      <div className={styles.tiles}>
        {tiles.map((tile, i) => (
          <div key={tile.label} className={styles.tile} style={{ animationDelay: `${i * 80}ms` }}>
            <div className={styles.tileValue} style={{ color: tile.accent }}>
              {tile.value}
            </div>
            <div className={styles.tileLabel}>{tile.label}</div>
          </div>
        ))}
      </div>

      <div className={styles.chart}>
        <div className={styles.chartTitle}>Repos by primary language</div>
        {languages.map(([name, count], i) => {
          const t = languages.length > 1 ? 1 - i / (languages.length - 1) : 1;
          return (
            <div
              key={name}
              className={styles.row}
              style={{ animationDelay: `${(tiles.length + i) * 60}ms` }}
              title={`${count} repo${count === 1 ? "" : "s"} in ${name}`}
            >
              <span className={styles.rowLabel}>{name}</span>
              <span className={styles.track}>
                <span
                  className={styles.bar}
                  style={{ width: `${(count / maxCount) * 100}%`, backgroundColor: rampColor(t) }}
                />
              </span>
              <span className={styles.rowCount}>{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
