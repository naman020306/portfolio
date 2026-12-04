"use client";

import rawPortfolioData from "@/data/generated/portfolio-data.json";
import type { PortfolioData } from "@/types/portfolio";
import styles from "./ContributionGraph.module.css";

const portfolioData = rawPortfolioData as unknown as PortfolioData;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Green ramp matching the terminal theme: dark (empty) -> bright green (busiest).
const LEVEL_COLORS = ["#0e1a12", "#14532d", "#15803d", "#22c55e", "#86efac"];

export function ContributionGraph() {
  const data = portfolioData.contributions;
  if (!data || data.weeks.length === 0) return null;

  // A month label sits on the first week whose month differs from the week
  // before it (i.e. the week where a new month begins).
  const monthOf = (week: (typeof data.weeks)[number]): number =>
    week[0] ? new Date(`${week[0].date}T00:00:00`).getMonth() : -1;
  const monthLabels = data.weeks.map((week, i) => {
    const month = monthOf(week);
    if (month < 0) return "";
    const prevMonth = i > 0 ? monthOf(data.weeks[i - 1]) : -1;
    return month !== prevMonth ? MONTHS[month] : "";
  });

  return (
    <div className={styles.container}>
      <div className={styles.scroll}>
        <div className={styles.chart}>
          <div className={styles.months}>
            {monthLabels.map((label, i) => (
              <span key={i} className={styles.monthLabel}>
                {label}
              </span>
            ))}
          </div>
          <div className={styles.grid}>
            {data.weeks.map((week, wi) => (
              <div key={wi} className={styles.week} style={{ animationDelay: `${wi * 14}ms` }}>
                {week.map((day) => (
                  <div
                    key={day.date}
                    className={styles.cell}
                    style={{ backgroundColor: LEVEL_COLORS[day.level] }}
                    title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.footer}>
        <span>{data.totalContributions.toLocaleString()} contributions in the last year</span>
        <div className={styles.legend}>
          <span>Less</span>
          {LEVEL_COLORS.map((color, i) => (
            <span key={i} className={styles.legendCell} style={{ backgroundColor: color }} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
