"use client";

import { CONTACT_LINKS } from "@/config/contact.config";
import { SocialIcon } from "@/components/identity/SocialIcon";
import styles from "./ContactCard.module.css";

export function ContactCard() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>~/contact</div>
      <div className={styles.grid}>
        {CONTACT_LINKS.map((c, i) => (
          <a
            key={c.label}
            href={c.href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.tile}
            style={{ animationDelay: `${i * 70}ms` }}
            aria-label={c.label}
          >
            <span className={styles.icon}>
              <SocialIcon name={c.icon} size={26} />
            </span>
            <span className={styles.label}>{c.label}</span>
          </a>
        ))}
      </div>
      <p className={styles.hint}>Click a logo to open it in a new tab.</p>
    </div>
  );
}
