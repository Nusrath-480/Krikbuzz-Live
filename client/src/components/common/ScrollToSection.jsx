import { useEffect } from "react";

import { useLocation } from "react-router-dom";

export default function ScrollToSection() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    let observer;
    let timeout;
    let frame;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const behavior = reducedMotion
      ? "instant"
      : "smooth";

    // Normal page navigation
    if (!hash) {
      window.scrollTo({
        top: 0,
        behavior: "instant",
      });

      return;
    }

    let sectionId;

    try {
      sectionId = decodeURIComponent(
        hash.substring(1)
      );
    } catch {
      return;
    }

    const scrollToTarget = () => {
      const element =
        document.getElementById(sectionId);

      if (!element) return false;

      frame = requestAnimationFrame(() => {
        element.scrollIntoView({
          behavior,
          block: "start",
        });
      });

      return true;
    };

    // Scroll immediately if the section exists
    if (!scrollToTarget()) {

      // Wait for asynchronously loaded sections
      observer = new MutationObserver(() => {
        if (scrollToTarget()) {
          observer.disconnect();
          clearTimeout(timeout);
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });

      // Prevent the observer from running indefinitely
      timeout = setTimeout(() => {
        observer.disconnect();
      }, 20000);
    }

    return () => {
      observer?.disconnect();
      clearTimeout(timeout);

      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
    };

  }, [pathname, hash]);

  return null;
}