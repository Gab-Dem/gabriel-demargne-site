import type { ReactNode } from "react";
import Link from "next/link";
import { ArchBarReveal } from "@/components/photography-architecture-bar";
import { PhotographyMobileNav } from "@/components/photography-mobile-nav";
import { SiteDesktopIdentity } from "@/components/site-desktop-identity";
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

// Layout C: the website's own header, as on the live photography pages (components and
// classes unchanged; its Back link is hidden by layout C's styles). Wide screens: the name
// on the left, "Contact me" on the right; it scrolls away with the page. Phones: the
// site's fixed bar with the menu.
export function ArchSiteHeader({ backHref }: { backHref: string }) {
  return (
    <>
      <PhotographyMobileNav />
      <ArchBarReveal />
      <header className={`photography-index__header ${styles.siteHeader}`}>
        <SiteDesktopIdentity identityClassName="photography-index__identity" backHref={backHref} />
        <nav className="photography-index__nav" aria-label="Primary navigation">
          <Link className="site-top-contact" href="/contact">
            Contact me
          </Link>
        </nav>
      </header>
    </>
  );
}
