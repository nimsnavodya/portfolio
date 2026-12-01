"use client";

import { Fragment, useEffect, useRef } from "react";

type HeadingSegment = {
  text: string;
  accent?: boolean;
  breakBefore?: boolean;
};

type ScrollSplitHeadingProps = {
  as: "h1" | "h2";
  segments: HeadingSegment[];
  className?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// Set below 1 for a tighter spread, or above 1 to let letters extend past the heading container.
const SPREAD_FACTOR = 1;
// Increase this value to make the staggered vertical parallax more pronounced.
const PARALLAX_PIXELS = 8;
const LERP_FACTOR = 0.16;

export function ScrollSplitHeading({ as: Tag, segments, className = "" }: ScrollSplitHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const characterRefs = useRef<HTMLSpanElement[]>([]);
  const textSignature = segments.map(({ text, accent, breakBefore }) => `${breakBefore ? "|" : ""}${accent ? "~" : ""}${text}`).join("");
  const accessibleText = segments.map(({ text }) => text).join(" ");

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const characters = characterRefs.current.filter(Boolean);
    if (reducedMotion.matches || characters.length === 0) {
      characters.forEach((character) => { character.style.transform = "translate3d(0, 0, 0)"; });
      return;
    }

    let isVisible = false;
    let frame = 0;
    let targetProgress = 0;
    let currentProgress = 0;
    let containerWidth = 0;
    let headingDocumentTop = 0;
    let lines: Array<Array<{ element: HTMLSpanElement; left: number; width: number }>> = [];

    const measure = () => {
      const bounds = heading.getBoundingClientRect();
      containerWidth = bounds.width;
      headingDocumentTop = bounds.top + window.scrollY;

      const lineMap = new Map<number, Array<{ element: HTMLSpanElement; left: number; width: number }>>();
      characters.forEach((element) => {
        element.style.transform = "translate3d(0, 0, 0)";
        const charBounds = element.getBoundingClientRect();
        const lineKey = Math.round(charBounds.top * 2) / 2;
        const line = lineMap.get(lineKey) ?? [];
        line.push({ element, left: charBounds.left - bounds.left, width: charBounds.width });
        lineMap.set(lineKey, line);
      });
      lines = Array.from(lineMap.values());
      updateTarget();
    };

    const renderFrame = () => {
      currentProgress += (targetProgress - currentProgress) * LERP_FACTOR;
      if (Math.abs(targetProgress - currentProgress) < 0.001) currentProgress = targetProgress;

      lines.forEach((line) => {
        const lastIndex = Math.max(1, line.length - 1);
        line.forEach(({ element, left, width }, index) => {
          const targetLeft = (index / lastIndex) * Math.max(0, containerWidth * SPREAD_FACTOR - width);
          const x = (targetLeft - left) * currentProgress;
          const y = Math.sin((index / lastIndex) * Math.PI * 2) * PARALLAX_PIXELS * currentProgress;
          element.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        });
      });

      if (Math.abs(targetProgress - currentProgress) >= 0.001) {
        frame = window.requestAnimationFrame(renderFrame);
      } else {
        frame = 0;
      }
    };

    function scheduleFrame() {
      if (!frame) frame = window.requestAnimationFrame(renderFrame);
    }

    function updateTarget() {
      if (!isVisible) return;
      const travel = Math.max(1, window.innerHeight * 0.72);
      const start = Math.max(0, headingDocumentTop - window.innerHeight * 0.72);
      targetProgress = clamp((window.scrollY - start) / travel, 0, 1);
      scheduleFrame();
    }

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) updateTarget();
    }, { rootMargin: "80px 0px 80px 0px" });

    const handleResize = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      currentProgress = targetProgress;
      measure();
    };

    observer.observe(heading);
    window.addEventListener("scroll", updateTarget, { passive: true });
    window.addEventListener("resize", handleResize);
    measure();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateTarget);
      window.removeEventListener("resize", handleResize);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [textSignature]);

  let characterIndex = 0;

  return (
    <Tag ref={headingRef} className={`scroll-split-heading ${className}`} aria-label={accessibleText}>
      {segments.map((segment, segmentIndex) => (
        <Fragment key={`${segmentIndex}-${segment.text}`}>
          {segment.breakBefore ? <br aria-hidden="true" /> : null}
          <span className={segment.accent ? "scroll-split-accent" : undefined}>
            {Array.from(segment.text).map((character) => {
              const index = characterIndex++;
              return <span className="scroll-split-character" aria-hidden="true" key={index} ref={(element) => { if (element) characterRefs.current[index] = element; }}>{character}</span>;
            })}
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
