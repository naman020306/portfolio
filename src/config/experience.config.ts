/**
 * Hand-written education and certifications for the landing page's timeline
 * section. Edit directly. Add work experience here too (same shape) once you
 * have some — entries render in the order listed.
 */
export interface Experience {
  role: string;
  org: string;
  period: string;
  points: string[];
}

export const EXPERIENCE: Experience[] = [
  {
    role: "B.Tech, Computer Science & Engineering",
    org: "SRM University, Uttar Pradesh",
    period: "Jun 2024 – May 2028",
    points: ["CGPA: 8.31"],
  },
  {
    role: "Senior Secondary (CBSE)",
    org: "Dayawati Modi Public School, Uttar Pradesh",
    period: "Apr 2023 – May 2024",
    points: ["Score: 73%"],
  },
  {
    role: "Secondary School (CBSE)",
    org: "Shiksha International School, Uttar Pradesh",
    period: "Apr 2021 – May 2022",
    points: ["Score: 72%"],
  },
  {
    role: "Certifications",
    org: "HackerRank · SAP · Deloitte",
    period: "2025 – 2026",
    points: [
      "Java Developer — HackerRank (Apr 2025)",
      "Data Analyst Cloud — SAP (Apr 2026)",
      "Data Analytics Job Simulation — Deloitte (Jun 2026)",
    ],
  },
];
