"use client";

import { useProjectTransition } from "@/components/project-transition-context";

export function LaptopSquareToWheel() {
  const { transition } = useProjectTransition();
  const deferIframe = transition?.direction === "backward";

  return (
    <div className="laptop-screen-layer">
      <div
        className="laptop-screen s2w-laptop-screen"
        role="img"
        aria-label="Square-to-Wheel minimalist monochrome animation"
      >
        {deferIframe ? (
          <div className="project-exit-laptop-fallback" aria-hidden="true" />
        ) : (
          <iframe
            src="/square-to-wheel.html?mode=laptop"
            className="s2w-screen-iframe"
            title="Square-to-Wheel animation"
            tabIndex={-1}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}
