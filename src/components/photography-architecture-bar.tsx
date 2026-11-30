"use client";

import { useEffect } from "react";

// Layout C on phones: the site's top bar slides away while the reader scrolls down and
// comes back once they scroll up a little. It only sets a flag on <html>
// (data-arch-bar="hidden"); the styles do the rest, so the site's own bar component is
// unchanged. The bar stays while its menu is open and near the top of the page.

const SHOW_AFTER_UP = 12; // px scrolled up before the bar returns
const HIDE_AFTER = 64; // the bar's height: never hide it before it could scroll away

export function ArchBarReveal() {
  useEffect(() => {
    const root = document.documentElement;
    let lastY = Math.max(window.scrollY, 0);
    let upDistance = 0;
    let frame = 0;

    const setHidden = (hidden: boolean) => {
      if (hidden) root.dataset.archBar = "hidden";
      else delete root.dataset.archBar;
    };

    const update = () => {
      frame = 0;
      // Clamped to the page, so the iPhone's bounce past either end never counts as a
      // scroll (bouncing back from the bottom would otherwise bring the bar back).
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), Math.max(maxY, 0));
      const delta = y - lastY;
      lastY = y;

      const menuOpen = document.querySelector('.photography-mobile-nav [aria-expanded="true"]');
      if (y <= HIDE_AFTER || menuOpen) {
        upDistance = 0;
        setHidden(false);
        return;
      }

      if (delta > 0) {
        upDistance = 0;
        setHidden(true);
      } else if (delta < 0) {
        upDistance -= delta;
        if (upDistance >= SHOW_AFTER_UP) setHidden(false);
      }
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      delete root.dataset.archBar;
    };
  }, []);

  return null;
}
