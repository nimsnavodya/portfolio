"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useProjectTransition } from "@/components/project-transition-context";
import { ProjectDetailsSection } from "@/components/project-details-section";

const TRANSITION_DURATION_MS = 900;
const CAMPUSPOTHA_REPO_URL = "https://github.com/nimsnavodya/sri-lanka-uni-course-finder";
const CAMPUSPOTHA_LIVE_URL = "https://campuspotha.live";

function cubicBezierSample(a: number, b: number, t: number): number {
  const c = 3 * a;
  const d = 3 * (b - a) - c;
  const e = 1 - c - d;
  return ((e * t + d) * t + c) * t;
}

function cubicBezierDerivative(a: number, b: number, t: number): number {
  const c = 3 * a;
  const d = 3 * (b - a) - c;
  const e = 1 - c - d;
  return (3 * e * t + 2 * d) * t + c;
}

function easeTransition(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const x1 = 0.28;
  const y1 = 0.08;
  const x2 = 0.2;
  const y2 = 1;
  let t = x;
  for (let i = 0; i < 6; i++) {
    const err = cubicBezierSample(x1, x2, t) - x;
    const deriv = cubicBezierDerivative(x1, x2, t);
    if (Math.abs(err) < 1e-6 || Math.abs(deriv) < 1e-6) break;
    t -= err / deriv;
  }
  t = Math.max(0, Math.min(1, t));
  return cubicBezierSample(y1, y2, t);
}

type ActiveRun = {
  id: number;
  startScale: number;
  dx: number;
  dy: number;
  startRevealY: number;
  startTime: number | null;
};

const websiteScreens = [
  {
    id: "landing",
    caption: "Landing overview",
    src: "/images/campuspotha/01_landing.webp",
    width: 2560,
    height: 1600,
    alt: "CampusPotha landing page summarizing 258 active courses, 20 universities, 6 A/L streams, and 25 districts with Find My Courses button",
  },
  {
    id: "finder-setup",
    caption: "Eligibility & stream filter",
    src: "/images/campuspotha/02_finder_setup.webp",
    width: 2560,
    height: 1600,
    alt: "CampusPotha Finder form populated with Colombo district, Physical Science stream, Z-score 1.85, Maths + Physics + Chemistry preset, and KPI cards",
  },
  {
    id: "finder-results",
    caption: "Course results table",
    src: "/images/campuspotha/03_finder_results.webp",
    width: 2560,
    height: 1600,
    alt: "CampusPotha live course results table showing 76 eligible programmes with Uni-Codes, emerald Z-score cut-offs, margins, and O/L flags",
  },
  {
    id: "course-detail-modal",
    caption: "25-district detail modal",
    src: "/images/campuspotha/04_course_detail_modal.webp",
    width: 2560,
    height: 1600,
    alt: "CampusPotha course detail modal for 096T Information Systems showing A/L and O/L requirements and the 25-district cut-off comparison grid",
  },
  {
    id: "preference-list",
    caption: "My preference list & PDF export",
    src: "/images/campuspotha/05_preference_list.webp",
    width: 2560,
    height: 1600,
    alt: "CampusPotha My Preference List drawer showing 3 ranked courses with reorder arrows, Copy Uni-Codes, and Save PDF actions",
  },
  {
    id: "universities-hub",
    caption: "Universities SEO directory",
    src: "/images/campuspotha/06_universities_hub.webp",
    width: 2560,
    height: 1600,
    alt: "CampusPotha static SEO directory hub listing Sri Lanka's 20 state universities and institutes in dark mode",
  },
];

const keyFeatures = [
  {
    number: "01",
    title: "UGC handbook data pipeline",
    description:
      "Python (PyMuPDF) script parses rotated Section 9 cut-off tables, joins Section 5 Uni-Codes, O/L requirements, and aptitude flags, and verifies 100% Uni-Code integrity across 258 active programmes.",
  },
  {
    number: "02",
    title: "Subject-combination eligibility engine",
    description:
      "Structured client-side matching across all 6 A/L streams, 1-click presets, a Custom 3 Subjects picker, and all 4 official UGC Arts baskets with live rule validation.",
  },
  {
    number: "03",
    title: "Real-time filtering & 25-district comparison",
    description:
      "Filter by Eligible, customizable margins (+0.05 / +0.10 / +0.20), NQC, university, aptitude (#), and all-island merit (*), with a 25-district cut-off comparison modal for every degree.",
  },
  {
    number: "04",
    title: "Ranked preference list & A4 PDF export",
    description:
      "Bookmark programmes locally, reorder priorities, copy formatted Uni-Codes, and export an XSS-safe light-themed A4 printable PDF report directly from the browser.",
  },
  {
    number: "05",
    title: "Zero-backend speed & 68 static SEO pages",
    description:
      "React 19 + Vite manual chunk splitting keeps initial loads fast, paired with 68 indexable university, stream, district, and category pages, JSON-LD schema, and Vercel Web Analytics.",
  },
];

function applyRunProgress(
  mediaEl: HTMLElement,
  revealEl: HTMLElement,
  run: ActiveRun,
  eased: number,
) {
  const inv = 1 - eased;
  const scale = 1 + (run.startScale - 1) * inv;
  mediaEl.style.transform = `translate3d(${(run.dx * inv).toFixed(2)}px, ${(run.dy * inv).toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
  revealEl.style.transform = `translate3d(0, ${(run.startRevealY * inv).toFixed(2)}px, 0)`;
  revealEl.style.opacity = eased.toFixed(4);
}

function clearInlineStyles(mediaEl: HTMLElement, revealEl: HTMLElement) {
  mediaEl.style.transform = "";
  mediaEl.style.willChange = "";
  revealEl.style.transform = "";
  revealEl.style.opacity = "";
  revealEl.style.willChange = "";
}

export function CampusPothaDetailView() {
  const { transition, markAnimating, updateTransitionProgress, finishTransition } =
    useProjectTransition();
  const mediaRef = useRef<HTMLElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const activeRunRef = useRef<ActiveRun | null>(null);
  const [activeScreenIndex, setActiveScreenIndex] = useState<number | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const activeScreen = activeScreenIndex !== null ? websiteScreens[activeScreenIndex] : null;

  const closeLightbox = useCallback(() => {
    setActiveScreenIndex(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const stepLightbox = useCallback((delta: number) => {
    setActiveScreenIndex((current) => {
      if (current === null) return null;
      return (current + delta + websiteScreens.length) % websiteScreens.length;
    });
  }, []);

  useEffect(() => {
    if (activeScreenIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeScreenIndex, closeLightbox, stepLightbox]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("portfolio:phone-popout-close", { detail: { immediate: true } }),
    );
  }, []);

  // Step 1: Synchronously measure final resting geometry and set frame 0 before paint.
  useLayoutEffect(() => {
    if (
      !transition ||
      transition.direction !== "forward" ||
      transition.projectId !== "campuspotha" ||
      transition.phase !== "navigating"
    ) {
      return;
    }
    if (activeRunRef.current?.id === transition.id) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishTransition(transition.id);
      return;
    }

    const mediaEl = mediaRef.current;
    const revealEl = revealRef.current;
    const imgEl = heroImgRef.current;
    if (!mediaEl || !revealEl) {
      finishTransition(transition.id);
      return;
    }

    window.scrollTo({ top: 0, behavior: "instant" });
    clearInlineStyles(mediaEl, revealEl);

    const toRect = mediaEl.getBoundingClientRect();
    const { fromRect, id } = transition;
    if (toRect.width <= 0 || toRect.height <= 0 || fromRect.width <= 0) {
      finishTransition(id);
      return;
    }

    const startScale = fromRect.width / toRect.width;
    const dx = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
    const dy = fromRect.top - toRect.top;
    const extraImageDrop = Math.max(0, fromRect.top + fromRect.height - (toRect.top + toRect.height));
    const startRevealY = extraImageDrop + 40;

    const run: ActiveRun = {
      id,
      startScale,
      dx,
      dy,
      startRevealY,
      startTime: null,
    };
    activeRunRef.current = run;

    const primeAndHandoff = () => {
      if (activeRunRef.current?.id !== id) return;
      mediaEl.style.willChange = "transform";
      revealEl.style.willChange = "transform, opacity";
      applyRunProgress(mediaEl, revealEl, run, 0);
      updateTransitionProgress(id, 0);
      markAnimating(id);
    };

    if (!imgEl || (imgEl.complete && imgEl.naturalWidth > 0)) {
      primeAndHandoff();
    } else {
      imgEl
        .decode()
        .catch(() => undefined)
        .finally(primeAndHandoff);
    }
  }, [finishTransition, markAnimating, transition, updateTransitionProgress]);

  // Step 2: Drive the synchronized 900ms animation cleanly across Strict Mode mount/remount.
  useEffect(() => {
    if (
      !transition ||
      transition.direction !== "forward" ||
      transition.projectId !== "campuspotha" ||
      transition.phase !== "animating"
    ) {
      return;
    }
    const run = activeRunRef.current;
    const mediaEl = mediaRef.current;
    const revealEl = revealRef.current;
    if (!run || run.id !== transition.id || !mediaEl || !revealEl) {
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (activeRunRef.current?.id !== run.id) return;
      if (run.startTime === null) {
        run.startTime = now;
      }
      const elapsed = now - run.startTime;
      const linear = Math.min(1, elapsed / TRANSITION_DURATION_MS);
      const eased = easeTransition(linear);
      applyRunProgress(mediaEl, revealEl, run, eased);
      updateTransitionProgress(run.id, eased);

      if (linear < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        activeRunRef.current = null;
        clearInlineStyles(mediaEl, revealEl);
        finishTransition(run.id);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [finishTransition, transition, updateTransitionProgress]);

  return (
    <article className="project-case-page">
      <div className="project-case-inner">
        <header className="project-case-hero">
          <figure ref={mediaRef} className="project-case-media">
            <Image
              ref={heroImgRef}
              src="/images/campuspotha-hero.webp"
              alt="CampusPotha hero showing the printed UGC Sri Lanka university admissions handbook digitized into the live Course Finder web interface"
              width={3344}
              height={1882}
              quality={95}
              preload
              decoding="sync"
              sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1550px) 76vw, calc(118vw - 650px)"
              className="project-case-hero-img is-artwork"
            />
          </figure>
        </header>

        <div ref={revealRef} className="project-case-reveal">
          <div className="project-case-heading-group">
            <h1 className="project-case-title">CampusPotha</h1>
            <p className="project-case-subtitle">Sri Lanka state university course finder</p>
            <div className="project-case-heading-links">
              <a
                className="project-case-github-icon"
                href={CAMPUSPOTHA_LIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open CampusPotha live website in a new tab"
                title="campuspotha.live"
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18" />
                  <path d="M12 3a14 14 0 0 1 0 18" />
                  <path d="M12 3a14 14 0 0 0 0 18" />
                </svg>
              </a>
              <a
                className="project-case-github-icon"
                href={CAMPUSPOTHA_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open CampusPotha GitHub repository in a new tab"
                title="CampusPotha on GitHub"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                </svg>
              </a>
            </div>
          </div>

          <section className="project-case-overview" aria-labelledby="campuspotha-overview-heading">
            <p className="eyebrow" id="campuspotha-overview-heading">
              Overview
            </p>
            <p>
              CampusPotha helps Sri Lankan G.C.E. (A/L) students, parents, and career advisors
              explore State University degree programmes and historical Z-score cut-offs in
              seconds. Built on the 2025/2026 UGC Student Handbook and 2024/2025 Section 9
              cut-offs, it replaces manual table lookups with an instant, zero-backend guidance
              tool.
            </p>
          </section>

          <section className="project-case-gallery is-web" aria-labelledby="campuspotha-screens-heading">
            <p className="eyebrow" id="campuspotha-screens-heading">
              Website screens
            </p>
            <div className="project-case-gallery-grid">
              {websiteScreens.map((item, index) => (
                <figure key={item.id} className="project-case-gallery-item">
                  <button
                    type="button"
                    className="project-case-gallery-trigger"
                    aria-label={`View ${item.caption} screenshot larger`}
                    onClick={(event) => {
                      lastTriggerRef.current = event.currentTarget;
                      setActiveScreenIndex(index);
                    }}
                  >
                    <span className="project-case-gallery-frame">
                      <Image
                        src={item.src}
                        alt={item.alt}
                        width={item.width}
                        height={item.height}
                        quality={95}
                        sizes="(max-width: 760px) calc(100vw - 40px), 1080px"
                        className="project-case-gallery-img"
                      />
                    </span>
                  </button>
                  <figcaption className="project-case-gallery-caption">{item.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>

          <ProjectDetailsSection
            role="Solo developer — built the Python handbook pipeline, eligibility engine, React UI, static SEO hub, and Vercel deployment."
            technologies={"React\u00a019, Vite\u00a06, Tailwind\u00a0CSS\u00a04, Lucide\u00a0React, Vitest, Python\u00a0(PyMuPDF), Vercel, Vercel\u00a0Web\u00a0Analytics"}
            keyFeatures={"258 active courses, A/L subject eligibility rules, 25\u2011district cut\u2011off modal, Preference list & A4 PDF export, 68 static SEO pages"}
            liveUrl={CAMPUSPOTHA_LIVE_URL}
            liveLabel="campuspotha.live"
            repositoryUrl={CAMPUSPOTHA_REPO_URL}
          />

          <section className="project-case-features" aria-labelledby="campuspotha-features-heading">
            <p className="eyebrow" id="campuspotha-features-heading">
              Key features
            </p>
            <ol className="project-case-feature-list">
              {keyFeatures.map((feature) => (
                <li key={feature.number} className="project-case-feature-item">
                  <span className="project-case-feature-number">{feature.number}</span>
                  <div>
                    <h2>{feature.title}</h2>
                    <p>{feature.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      {activeScreen &&
        activeScreenIndex !== null &&
        createPortal(
          <div
            className="project-case-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeScreen.caption} website screenshot preview`}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeLightbox();
              }
            }}
          >
            <button
              ref={closeButtonRef}
              type="button"
              className="project-case-lightbox-close"
              onClick={closeLightbox}
              aria-label="Close enlarged screenshot"
            >
              ×
            </button>

            <button
              type="button"
              className="project-case-lightbox-nav is-prev"
              onClick={() => stepLightbox(-1)}
              aria-label="Previous screenshot"
            >
              ‹
            </button>
            <button
              type="button"
              className="project-case-lightbox-nav is-next"
              onClick={() => stepLightbox(1)}
              aria-label="Next screenshot"
            >
              ›
            </button>

            <figure className="project-case-lightbox-figure">
              <Image
                src={activeScreen.src}
                alt={activeScreen.alt}
                width={activeScreen.width}
                height={activeScreen.height}
                quality={95}
                loading="eager"
                sizes="(max-width: 760px) 100vw, 1920px"
                className="project-case-lightbox-img is-web"
              />
              <figcaption className="project-case-lightbox-caption">
                {activeScreen.caption} ({activeScreenIndex + 1} / {websiteScreens.length})
              </figcaption>
            </figure>
          </div>,
          document.body,
        )}
    </article>
  );
}
