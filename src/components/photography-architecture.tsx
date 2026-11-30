import type { ReactNode } from "react";
import Link from "next/link";
import { ArchBarReveal, ArchStripEdge } from "@/components/photography-architecture-bar";
import { PhotographyMobileNav } from "@/components/photography-mobile-nav";
import styles from "./photography-architecture.module.css";

// Shared frame for the experimental "Architecture Style" photography pages.
// The moving column and fixed contents live in photography-architecture-scroller.tsx.

// Trial layouts sharing these pages. A and B differ on phones only (wide screens are the
// same); C fits the design into the rest of the website, using the site's own header.
export type ArchVariant = "a" | "b" | "c";

const variantClass = { a: styles.rootA, b: styles.rootB, c: styles.rootC };

export function ArchRoot({ children, variant = "a" }: { children: ReactNode; variant?: ArchVariant }) {
  return (
    <main className={`${styles.root} ${variantClass[variant]}`} id="top">
      {children}
    </main>
  );
}

// Page furniture, fixed while the page scrolls, at the corners of the text side
// (columns 1–2): top left holds Return in galleries and the name on the index; in galleries
// the name moves top right. Counter bottom left (rendered by the scroller), contact bottom
// right. Nothing sits above the photos.
// `backLabel` names where Return goes ("Collections" in galleries); it defaults to "Return".
export function ArchFurniture({ back, backLabel = "Return" }: { back?: string; backLabel?: string }) {
  return (
    <nav className={styles.furniture} aria-label="Primary navigation">
      {back ? (
        <Link className={`${styles.back} ${styles.furnitureBack}`} href={back}>
          <svg width="13" height="12" viewBox="0 0 13 12" fill="none" aria-hidden="true">
            <path
              d="M12 6H1m0 0 4.5-4.5M1 6l4.5 4.5"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {backLabel}
        </Link>
      ) : null}
      {/* With a Return link (galleries) the name takes the top right; otherwise (index) it
          keeps the top left. */}
      <Link className={back ? styles.furnitureName : styles.furnitureBack} href="/">
        Gabriel Demargne
      </Link>
      <Link className={styles.furnitureContact} href="/contact">Contact</Link>
    </nav>
  );
}

// Class names for the fixed contents' intro, set by the (server) pages.
// Layout C on wide screens: "Contact me" as a plain link at the end of the side column,
// below the photo count (the header's button is hidden). Phones leave it to the site menu.
export function ArchContactLink() {
  return (
    <Link className={styles.contactLink} href="/contact">
      Contact me
    </Link>
  );
}

export const archText = { title: styles.title, muted: styles.muted };

// Layout C. Wide screens: the portfolio section's top strip (its classes unchanged):
// "← Home" (or "← Photography" in galleries) on the left, the name on the right, a line
// below, fixed at the top. Phones: the site's bar with the menu, hiding while scrolling.
export function ArchSiteHeader({ backHref, backLabel }: { backHref: string; backLabel: string }) {
  return (
    <>
      <PhotographyMobileNav />
      <ArchBarReveal />
      <ArchStripEdge />
      <header className={`ux-portfolio-workspace__header ${styles.topBar}`}>
        <Link href={backHref} className="ux-portfolio-workspace__back-link" aria-label={`Go to ${backLabel.toLowerCase()}`}>
          <svg width="13" height="12" viewBox="0 0 13 12" fill="none" aria-hidden="true">
            <path
              d="M12 6H1m0 0 4.5-4.5M1 6l4.5 4.5"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{backLabel}</span>
        </Link>
        <span className="design-portfolio-plan__header-name">Gabriel Demargne</span>
      </header>
    </>
  );
}
