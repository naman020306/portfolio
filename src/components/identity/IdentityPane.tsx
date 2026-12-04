"use client";

import { IDENTITY } from "@/config/identity.config";
import { CONTACT_LINKS } from "@/config/contact.config";
import { ContributionGraph } from "./ContributionGraph";
import { SocialIcon } from "./SocialIcon";
import { ProjectGallery } from "@/components/terminal/ProjectGallery";
import styles from "./IdentityPane.module.css";

export function IdentityPane() {
  return (
    <div className={styles.pane}>
      <div className={styles.avatar}>
        <ProjectGallery
          images={IDENTITY.photos.map((p) => p.src)}
          alt={IDENTITY.name}
          sizes="160px"
          holdMs={IDENTITY.photoHoldMs}
          fadeMs={IDENTITY.photoFadeMs}
        />
      </div>
      <div className={styles.name}>{IDENTITY.name}</div>
      <div className={styles.title}>{IDENTITY.title}</div>
      <div className={styles.tagline}>{IDENTITY.tagline}</div>
      <div className={styles.socials}>
        {CONTACT_LINKS.filter((c) => c.primary).map((c) => (
          <a
            key={c.label}
            href={c.href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialIcon}
            aria-label={c.label}
            title={c.label}
          >
            <SocialIcon name={c.icon} size={20} />
          </a>
        ))}
      </div>
      <div className={styles.contribGraph}>
        <ContributionGraph />
      </div>
    </div>
  );
}
