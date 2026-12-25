"use client";

import { useEffect, useRef } from "react";
import { PORTFOLIO_PROJECTS, formatProjectCount } from "@/data/projects";

const TOTAL_PROJECTS = PORTFOLIO_PROJECTS.length;
const FORMATTED_TOTAL_PROJECTS = formatProjectCount(TOTAL_PROJECTS);

type StatItem =
  | {
      id: string;
      kind: "ordinal";
      target: number;
      sizerText: string;
      finalText: string;
      description: string;
    }
  | {
      id: string;
      kind: "padded";
      target: number;
      sizerText: string;
      finalText: string;
      description: string;
    }
  | {
      id: string;
      kind: "scramble";
      sizerText: string;
      finalText: string;
      description: string;
    };

const STAT_ITEMS: StatItem[] = [
  {
    id: "year",
    kind: "ordinal",
    target: 3,
    sizerText: "0nd",
    finalText: "3rd",
    description: "Year CIS undergraduate at SUSL",
  },
  {
    id: "projects",
    kind: "padded",
    target: TOTAL_PROJECTS,
    sizerText: "0".repeat(Math.max(2, FORMATTED_TOTAL_PROJECTS.length)),
    finalText: FORMATTED_TOTAL_PROJECTS,
    description: "Total Projects",
  },
  {
    id: "focus",
    kind: "padded",
    target: 3,
    sizerText: "00",
    finalText: "03",
    description: "Data · Mobile · Fullstack",
  },
  {
    id: "data",
    kind: "scramble",
    sizerText: "DATA",
    finalText: "DATA",
    description: "Data Analytics & engineering",
  },
  {
    id: "mobile",
    kind: "scramble",
    sizerText: "MOBILE",
    finalText: "MOBILE",
    description: "Flutter",
  },
  {
    id: "fullstack",
    kind: "scramble",
    sizerText: "FULLSTACK",
    finalText: "FULLSTACK",
    description: "Web applications",
  },
];

const ANIMATION_DURATION_MS = 1000;
const SCRAMBLE_INTERVAL_MS = 40;
const LETTERS = "ABCDEFGHKLNOPQRSTUVXYZ";

function formatOrdinal(value: number): string {
  if (value === 1) return "1st";
  if (value === 2) return "2nd";
  if (value === 3) return "3rd";
  return `${value}th`;
}

function randomUppercaseWord(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += LETTERS[Math.floor(Math.random() * LETTERS.length)];
  }
  return out;
}

function initialResetText(item: StatItem): string {
  if (item.kind === "ordinal") return "0th";
  if (item.kind === "padded") return "0".repeat(item.sizerText.length);
  return randomUppercaseWord(item.finalText.length);
}

export function AboutStatsGrid() {
  const gridRef = useRef<HTMLDivElement>(null);
  const valueRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return;

    const aboutEl = gridEl.closest<HTMLElement>(".home-about-screen");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frameId = 0;
    let isIntersecting = false;
    let isActive = false;

    const isRevealed = () => !aboutEl || aboutEl.dataset.aboutVisible !== "false";

    const setFinalValues = () => {
      STAT_ITEMS.forEach((item, index) => {
        const el = valueRefs.current[index];
        if (el) el.textContent = item.finalText;
      });
    };

    const resetValues = () => {
      STAT_ITEMS.forEach((item, index) => {
        const el = valueRefs.current[index];
        if (el) el.textContent = initialResetText(item);
      });
    };

    const stopAnimation = () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    const runAnimations = () => {
      stopAnimation();
      resetValues();

      let startTime = 0;
      let lastScrambleStep = -1;

      const step = (now: number) => {
        if (!startTime) startTime = now;
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / ANIMATION_DURATION_MS);

        if (progress >= 1) {
          setFinalValues();
          frameId = 0;
          return;
        }

        const scrambleStep = Math.floor(elapsed / SCRAMBLE_INTERVAL_MS);
        const shouldScramble = scrambleStep !== lastScrambleStep;
        if (shouldScramble) lastScrambleStep = scrambleStep;

        STAT_ITEMS.forEach((item, index) => {
          const el = valueRefs.current[index];
          if (!el) return;

          if (item.kind === "ordinal") {
            const current = Math.min(item.target, Math.floor(progress * item.target));
            el.textContent = formatOrdinal(current);
          } else if (item.kind === "padded") {
            const current = Math.min(item.target, Math.floor(progress * item.target));
            el.textContent = String(current).padStart(item.sizerText.length, "0");
          } else if (shouldScramble) {
            const resolvedCount = Math.floor(progress * item.finalText.length);
            let output = "";
            for (let i = 0; i < item.finalText.length; i++) {
              output += i < resolvedCount
                ? item.finalText[i]
                : LETTERS[Math.floor(Math.random() * LETTERS.length)];
            }
            el.textContent = output;
          }
        });

        frameId = window.requestAnimationFrame(step);
      };

      frameId = window.requestAnimationFrame(step);
    };

    const syncVisibility = () => {
      const nowActive = isIntersecting && isRevealed();

      if (reducedMotionQuery.matches) {
        stopAnimation();
        setFinalValues();
        isActive = nowActive;
        return;
      }

      if (nowActive && !isActive) {
        isActive = true;
        runAnimations();
      } else if (!nowActive) {
        isActive = false;
        stopAnimation();
        resetValues();
      }
    };

    if (reducedMotionQuery.matches) {
      setFinalValues();
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = Boolean(entry?.isIntersecting);
        syncVisibility();
      },
      { threshold: 0.05 },
    );

    observer.observe(gridEl);

    const mutationObserver = aboutEl
      ? new MutationObserver(() => syncVisibility())
      : null;
    mutationObserver?.observe(aboutEl!, {
      attributes: true,
      attributeFilter: ["data-about-visible"],
    });

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        stopAnimation();
        setFinalValues();
      } else if (isIntersecting && isRevealed()) {
        isActive = true;
        runAnimations();
      } else {
        isActive = false;
        resetValues();
      }
    };

    reducedMotionQuery.addEventListener("change", handleMotionChange);

    return () => {
      observer.disconnect();
      mutationObserver?.disconnect();
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
      stopAnimation();
    };
  }, []);

  return (
    <div ref={gridRef} className="home-about-grid">
      {STAT_ITEMS.map((item, index) => (
        <div key={item.id} className="home-about-stat">
          <div className="home-about-value-slot">
            <h2
              className={`home-about-value ${item.kind === "scramble" ? "is-word" : "is-number"}`}
            >
              <span className="sr-only">{item.finalText}</span>
              <span className="home-about-value-sizer" aria-hidden="true">
                {item.sizerText}
              </span>
              <span
                className="home-about-value-live"
                ref={(node) => {
                  valueRefs.current[index] = node;
                }}
                aria-hidden="true"
              >
                {item.finalText}
              </span>
            </h2>
          </div>
          <p className="home-about-label">{item.description}</p>
        </div>
      ))}
    </div>
  );
}
