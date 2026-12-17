"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useProjectTransition } from "@/components/project-transition-context";

const TRANSITION_DURATION_MS = 900;

// Exact cubic-bezier(0.28, 0.08, 0.2, 1) solver for slow, smooth coordinated easing.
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

const keyFeatures = [
  {
    number: "01",
    title: "Health dashboard",
    description:
      "Home overview with a personalized greeting, reminder completion status, report uploads via M vault, and quick access to nearby hospitals.",
  },
  {
    number: "02",
    title: "Doctor directory",
    description: "Dedicated directory to browse and locate doctors within the app.",
  },
  {
    number: "03",
    title: "Reminders",
    description: "Reminder tracking and status updates to help users stay on schedule.",
  },
  {
    number: "04",
    title: "Aura assistant chat",
    description: "Built-in \u201cAsk Aura\u201d chat interface for health-related assistance.",
  },
  {
    number: "05",
    title: "Emergency SOS",
    description: "Prominent quick-access Emergency SOS button positioned directly on the dashboard.",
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

export function AuraCareDetailView() {
  const { transition, markAnimating, finishTransition } = useProjectTransition();
  const mediaRef = useRef<HTMLElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const activeRunRef = useRef<ActiveRun | null>(null);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("portfolio:phone-popout-close", { detail: { immediate: true } }));
  }, []);

  // Step 1: Synchronously measure final resting geometry and set frame 0 before paint.
  useLayoutEffect(() => {
    if (!transition || transition.projectId !== "auracare" || transition.phase !== "navigating") {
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
  }, [finishTransition, markAnimating, transition]);

  // Step 2: Drive the synchronized 900ms animation cleanly across Strict Mode mount/remount.
  useEffect(() => {
    if (!transition || transition.projectId !== "auracare" || transition.phase !== "animating") {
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
  }, [finishTransition, transition]);

  return (
    <article className="project-case-page">
      <div className="project-case-inner">
        <header className="project-case-hero">
          <figure ref={mediaRef} className="project-case-media">
            <Image
              ref={heroImgRef}
              src="/images/auracare-hero-transparent.png"
              alt="AuraCare healthcare mobile application home dashboard displaying Hello, Nimsara!, reminder status, quick actions, and Emergency SOS"
              width={3344}
              height={1882}
              quality={95}
              preload
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1550px) 76vw, calc(118vw - 650px)"
              className="project-case-hero-img"
            />
          </figure>
        </header>

        <div ref={revealRef} className="project-case-reveal">
          <div className="project-case-heading-group">
            <h1 className="project-case-title">AuraCare</h1>
            <p className="project-case-subtitle">Healthcare mobile application</p>
          </div>

          <section className="project-case-overview" aria-labelledby="auracare-overview-heading">
            <p className="eyebrow" id="auracare-overview-heading">
              Overview
            </p>
            <p>
              AuraCare is a collaborative healthcare mobile application built with Flutter and Dart to help people
              manage health-related information and access care tools in one place. Its interface brings together a
              central health dashboard with personalized status greetings, report uploads through M vault, nearby
              hospital access, a doctor directory, health reminders, the Ask Aura assistant chat, and Emergency SOS.
            </p>
          </section>

          <section className="project-case-meta" aria-label="Project details">
            <div className="project-case-meta-item">
              <span className="detail-label">Role</span>
              <p>Collaborative project</p>
            </div>
            <div className="project-case-meta-item">
              <span className="detail-label">Technologies</span>
              <p>Flutter · Dart</p>
            </div>
            <div className="project-case-meta-item">
              <span className="detail-label">Key features</span>
              <p>Health dashboard, Doctor directory, Reminders, Aura assistant chat, Emergency SOS</p>
            </div>
          </section>

          <section className="project-case-features" aria-labelledby="auracare-features-heading">
            <p className="eyebrow" id="auracare-features-heading">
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

          <nav className="project-case-nav" aria-label="Project navigation">
            <Link className="text-link" href="/">
              <span aria-hidden="true">←</span> Back to home
            </Link>
            <a
              className="text-link"
              href="https://github.com/nimsnavodya/AuraCare-App"
              target="_blank"
              rel="noreferrer"
            >
              View AuraCare repository <span aria-hidden="true">↗</span>
            </a>
          </nav>
        </div>
      </div>
    </article>
  );
}
