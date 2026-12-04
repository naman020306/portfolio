import type { ReactNode } from "react";

/** Icon set for contact/social links — inline SVG, no external requests. */
export type SocialIconName =
  | "email"
  | "github"
  | "linkedin"
  | "leetcode"
  | "codolio";

// Feather-style outline glyphs (viewBox 0 0 24 24, stroked). Brand marks for
// github/linkedin; an outline take on the LeetCode bracket mark; a code glyph
// for Codolio (a coding-profile aggregator).
const PATHS: Record<SocialIconName, ReactNode> = {
  email: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 6-10 7L2 6" />
    </>
  ),
  github: (
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  ),
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  leetcode: (
    <>
      <path d="M13.5 2.5 5.7 10.3a2.4 2.4 0 0 0 0 3.4l4.6 4.6a2.4 2.4 0 0 0 3.4 0l2.3-2.3" />
      <path d="M13.7 6 16 8.3" />
      <path d="M9.5 12H20" />
    </>
  ),
  codolio: (
    <>
      <polyline points="8 7 3 12 8 17" />
      <polyline points="16 7 21 12 16 17" />
      <line x1="13.5" y1="5" x2="10.5" y2="19" />
    </>
  ),
};

export function SocialIcon({ name, size = 18 }: { name: SocialIconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
