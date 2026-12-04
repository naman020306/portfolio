/** Hand-written contact links. Edit directly. */
import type { SocialIconName } from "@/components/identity/SocialIcon";

export interface ContactLink {
  label: string;
  href: string; // full URL, or mailto: for email
  icon: SocialIconName;
  primary?: boolean; // shown as an icon in the left identity pane
}

export const CONTACT_LINKS: ContactLink[] = [
  { label: "Email", href: "mailto:sharmanaman031@gmail.com", icon: "email", primary: true },
  { label: "GitHub", href: "https://github.com/naman020306", icon: "github", primary: true },
  { label: "LeetCode", href: "https://leetcode.com/u/n236/", icon: "leetcode", primary: true },
  { label: "Codolio", href: "https://codolio.com/profile/N236", icon: "codolio", primary: true },
  // LinkedIn: add your profile URL here, e.g.
  // { label: "LinkedIn", href: "https://www.linkedin.com/in/<your-handle>", icon: "linkedin", primary: true },
];
