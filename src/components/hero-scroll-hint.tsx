"use client";

import { useEffect, useState } from "react";

let hasDismissedScrollHint = false;

export function HeroScrollHint() {
  const [dismissed, setDismissed] = useState<boolean>(() => hasDismissedScrollHint);

  useEffect(() => {
    if (hasDismissedScrollHint) return;

    const dismiss = () => {
      if (hasDismissedScrollHint) return;
      hasDismissedScrollHint = true;
      setDismissed(true);
      window.removeEventListener("scroll", onScroll);
    };

    const onScroll = () => {
      if (window.scrollY > 2) {
        dismiss();
      }
    };

    const frameId = window.requestAnimationFrame(() => {
      if (window.scrollY > 2) {
        dismiss();
      }
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      className={`hero-scroll-hint${dismissed ? " is-hidden" : ""}`}
      aria-hidden="true"
    >
      <svg
        className="hero-scroll-mouse"
        viewBox="0 0 24 38"
        width="22"
        height="35"
        fill="none"
        focusable="false"
      >
        <rect
          x="1.25"
          y="1.25"
          width="21.5"
          height="35.5"
          rx="10.75"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle
          className="hero-scroll-wheel"
          cx="12"
          cy="11"
          r="2.4"
          fill="#991b1b"
        />
      </svg>
      <span className="hero-scroll-label">Scroll</span>
    </div>
  );
}
