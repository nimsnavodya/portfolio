"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useProjectTransition } from "@/components/project-transition-context";

const TRANSITION_DURATION_MS = 780;
const MOBILE_BREAKPOINT = 760;
const DEVICE_ENTER_MARGIN_PX = 140;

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

// Responsive ease-out cubic-bezier(0.22, 1, 0.36, 1) — immediate motion on Back with a silky settle.
function easeTransition(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const x1 = 0.22;
  const y1 = 1;
  const x2 = 0.36;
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

function getDocumentTop(element: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    const parent = node.offsetParent as HTMLElement | null;
    if (parent) top += parent.clientTop;
    node = parent;
  }
  return top;
}

function computeTargetScrollY(mediaEl: HTMLElement, returnScrollY?: number | null): number {
  if (typeof returnScrollY === "number") return returnScrollY;
  return Math.max(
    0,
    getDocumentTop(mediaEl) - Math.max(110, (window.innerHeight - mediaEl.offsetHeight) / 2 - 20),
  );
}

type ReverseRun = {
  id: number;
  mediaEl: HTMLElement;
  copyEl: HTMLElement | null;
  laptopEl: HTMLElement | null;
  phoneEl: HTMLElement | null;
  startScale: number;
  dx: number;
  dy: number;
  laptopBaseX: number;
  phoneBaseX: number;
  laptopStartDx: number;
  phoneStartDx: number;
  heroWasOffscreen: boolean;
  startTime: number;
};

function applyReverseProgress(run: ReverseRun, eased: number) {
  const inv = 1 - eased;
  const scale = 1 + (run.startScale - 1) * inv;
  run.mediaEl.style.transform = `translate3d(${(run.dx * inv).toFixed(2)}px, ${(run.dy * inv).toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;

  if (run.heroWasOffscreen) {
    const heroOpacity = Math.min(1, eased / 0.22);
    run.mediaEl.style.opacity = heroOpacity.toFixed(4);
  }

  if (run.copyEl) {
    const copyProgress = Math.max(0, Math.min(1, (eased - 0.32) / 0.68));
    run.copyEl.style.opacity = copyProgress.toFixed(4);
    run.copyEl.style.transform = `translate3d(0, ${(26 * (1 - copyProgress)).toFixed(2)}px, 0)`;
  }

  const deviceOpacity = Math.min(1, eased / 0.48);
  const deviceOpacityStr = deviceOpacity.toFixed(4);
  if (run.laptopEl && run.laptopStartDx !== 0) {
    const liveBaseX = parseFloat(run.laptopEl.style.getPropertyValue("--scroll-x"));
    const baseX = Number.isFinite(liveBaseX) ? liveBaseX : run.laptopBaseX;
    run.laptopEl.style.transform = `translate3d(${(baseX + run.laptopStartDx * inv).toFixed(2)}px, -50%, 0)`;
    run.laptopEl.style.opacity = deviceOpacityStr;
  }
  if (run.phoneEl && run.phoneStartDx !== 0) {
    const liveBaseX = parseFloat(run.phoneEl.style.getPropertyValue("--scroll-x"));
    const baseX = Number.isFinite(liveBaseX) ? liveBaseX : run.phoneBaseX;
    run.phoneEl.style.transform = `translate3d(${(baseX + run.phoneStartDx * inv).toFixed(2)}px, -45%, 0)`;
    run.phoneEl.style.opacity = deviceOpacityStr;
  }
}

function clearReverseStyles(run: ReverseRun) {
  run.mediaEl.style.transform = "";
  run.mediaEl.style.opacity = "";
  run.mediaEl.style.willChange = "";
  if (run.copyEl) {
    run.copyEl.style.transform = "";
    run.copyEl.style.opacity = "";
    run.copyEl.style.willChange = "";
  }
  if (run.laptopEl) {
    run.laptopEl.style.transform = "";
    run.laptopEl.style.opacity = "";
    run.laptopEl.style.willChange = "";
  }
  if (run.phoneEl) {
    run.phoneEl.style.transform = "";
    run.phoneEl.style.opacity = "";
    run.phoneEl.style.willChange = "";
  }
  delete document.documentElement.dataset.reverseTransition;
}

export function HomeReverseTransitionController() {
  const { transition, markAnimating, updateReverseGhost, finishTransition } = useProjectTransition();
  const activeRunRef = useRef<ReverseRun | null>(null);
  const rafIdRef = useRef<number>(0);
  const mountedRef = useRef(true);

  const startTickLoop = useRef((run: ReverseRun) => {
    void run;
  });

  useEffect(() => {
    startTickLoop.current = (run: ReverseRun) => {
      if (rafIdRef.current) return;
      const tick = (now: number) => {
        if (activeRunRef.current?.id !== run.id) {
          rafIdRef.current = 0;
          return;
        }
        const elapsed = Math.max(0, now - run.startTime);
        const linear = Math.min(1, elapsed / TRANSITION_DURATION_MS);
        const eased = easeTransition(linear);
        applyReverseProgress(run, eased);
        updateReverseGhost(run.id, eased);

        if (linear < 1) {
          rafIdRef.current = window.requestAnimationFrame(tick);
        } else {
          rafIdRef.current = 0;
          activeRunRef.current = null;
          clearReverseStyles(run);
          finishTransition(run.id);
          window.dispatchEvent(new Event("portfolio:device-snap"));
        }
      };
      rafIdRef.current = window.requestAnimationFrame(tick);
    };
  }, [finishTransition, updateReverseGhost]);

  // Step 0: Before paint, snap scroll and promote/conceal target layers while navigating handoff covers viewport.
  useLayoutEffect(() => {
    if (!transition || transition.direction !== "backward" || transition.phase !== "navigating") {
      return;
    }

    document.documentElement.dataset.reverseTransition = "true";

    const sectionEl = document.querySelector<HTMLElement>(
      `.home-project-showcase[data-project-id="${transition.projectId}"]`,
    );
    const mediaEl = sectionEl?.querySelector<HTMLElement>(".home-project-media") ?? null;
    const copyEl = sectionEl?.querySelector<HTMLElement>(".home-project-copy") ?? null;
    if (!mediaEl) return;

    const targetScrollY = computeTargetScrollY(mediaEl, transition.returnScrollY);
    window.scrollTo({ top: targetScrollY, behavior: "instant" });

    mediaEl.style.willChange = "transform, opacity";
    if (copyEl) {
      copyEl.style.willChange = "transform, opacity";
      copyEl.style.opacity = "0";
    }

    if (window.innerWidth > MOBILE_BREAKPOINT) {
      const laptopEl = document.querySelector<HTMLElement>(".device-hero .laptop-device");
      const phoneEl = document.querySelector<HTMLElement>(".device-hero .phone-device");
      if (laptopEl) {
        laptopEl.style.willChange = "transform, opacity";
        laptopEl.style.opacity = "0";
      }
      if (phoneEl) {
        phoneEl.style.willChange = "transform, opacity";
        phoneEl.style.opacity = "0";
      }
    }
  }, [transition]);

  // Step 1 & 2: Immediately after Next.js ScrollAndFocusHandler + DeviceShowcaseMotion mount (zero extra rAF delay),
  // measure settled geometry, prime frame 0, and launch the GPU-composited 900ms animation right away.
  useEffect(() => {
    if (!transition || transition.direction !== "backward" || transition.phase !== "navigating") {
      return;
    }
    if (activeRunRef.current?.id === transition.id) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      delete document.documentElement.dataset.reverseTransition;
      finishTransition(transition.id);
      return;
    }

    const sectionEl = document.querySelector<HTMLElement>(
      `.home-project-showcase[data-project-id="${transition.projectId}"]`,
    );
    const mediaEl = sectionEl?.querySelector<HTMLElement>(".home-project-media") ?? null;
    const imgEl = sectionEl?.querySelector<HTMLImageElement>(".home-project-hero-img") ?? null;
    const copyEl = sectionEl?.querySelector<HTMLElement>(".home-project-copy") ?? null;
    const isDesktop = window.innerWidth > MOBILE_BREAKPOINT;
    const laptopEl = isDesktop
      ? document.querySelector<HTMLElement>(".device-hero .laptop-device")
      : null;
    const phoneEl = isDesktop
      ? document.querySelector<HTMLElement>(".device-hero .phone-device")
      : null;

    if (!mediaEl) {
      delete document.documentElement.dataset.reverseTransition;
      finishTransition(transition.id);
      return;
    }

    let cancelled = false;

    const targetScrollY = computeTargetScrollY(mediaEl, transition.returnScrollY);
    if (Math.abs(window.scrollY - targetScrollY) > 1) {
      window.scrollTo({ top: targetScrollY, behavior: "instant" });
    }
    window.dispatchEvent(new Event("portfolio:device-snap"));

    mediaEl.style.transform = "";
    mediaEl.style.opacity = "";
    if (laptopEl) laptopEl.style.transform = "";
    if (phoneEl) phoneEl.style.transform = "";

    const toRect = mediaEl.getBoundingClientRect();
    const { fromRect, id } = transition;
    if (toRect.width <= 0 || toRect.height <= 0 || fromRect.width <= 0) {
      if (copyEl) {
        copyEl.style.opacity = "";
        copyEl.style.willChange = "";
      }
      if (laptopEl) {
        laptopEl.style.opacity = "";
        laptopEl.style.willChange = "";
      }
      if (phoneEl) {
        phoneEl.style.opacity = "";
        phoneEl.style.willChange = "";
      }
      mediaEl.style.willChange = "";
      delete document.documentElement.dataset.reverseTransition;
      finishTransition(id);
      return;
    }

    const vw = document.documentElement.clientWidth || window.innerWidth;
    let laptopBaseX = 0;
    let phoneBaseX = 0;
    let laptopStartDx = 0;
    let phoneStartDx = 0;

    if (laptopEl) {
      laptopBaseX = parseFloat(laptopEl.style.getPropertyValue("--scroll-x")) || 0;
      const lr = laptopEl.getBoundingClientRect();
      if (lr.width > 0 && lr.right > 0) {
        laptopStartDx = -(lr.right + DEVICE_ENTER_MARGIN_PX);
      }
    }
    if (phoneEl) {
      phoneBaseX = parseFloat(phoneEl.style.getPropertyValue("--scroll-x")) || 0;
      const pr = phoneEl.getBoundingClientRect();
      if (pr.width > 0 && pr.left < vw) {
        phoneStartDx = vw - pr.left + DEVICE_ENTER_MARGIN_PX;
      }
    }

    const startScale = fromRect.width / toRect.width;
    const dx = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
    const dy = fromRect.top - toRect.top;

    const launchAnimation = () => {
      if (cancelled || activeRunRef.current?.id === id) return;

      const run: ReverseRun = {
        id,
        mediaEl,
        copyEl,
        laptopEl,
        phoneEl,
        startScale,
        dx,
        dy,
        laptopBaseX,
        phoneBaseX,
        laptopStartDx,
        phoneStartDx,
        heroWasOffscreen: Boolean(transition.heroWasOffscreen),
        startTime: performance.now() - 8,
      };
      activeRunRef.current = run;

      mediaEl.style.willChange = "transform, opacity";
      if (copyEl) copyEl.style.willChange = "transform, opacity";
      if (laptopEl) laptopEl.style.willChange = "transform, opacity";
      if (phoneEl) phoneEl.style.willChange = "transform, opacity";

      applyReverseProgress(run, 0);
      updateReverseGhost(id, 0);
      markAnimating(id);
      startTickLoop.current(run);
    };

    if (!imgEl || (imgEl.complete && imgEl.naturalWidth > 0)) {
      launchAnimation();
    } else {
      imgEl.loading = "eager";
      let launched = false;
      const go = () => {
        if (launched) return;
        launched = true;
        window.clearTimeout(fallbackTimer);
        launchAnimation();
      };
      const fallbackTimer = window.setTimeout(go, 120);
      imgEl.decode().catch(() => undefined).finally(go);
    }

    return () => {
      cancelled = true;
    };
  }, [finishTransition, markAnimating, transition, updateReverseGhost]);

  // Strict Mode safety: resume tick loop if a dev Strict Mode remount paused rAF while phase is animating.
  useEffect(() => {
    if (!transition || transition.direction !== "backward" || transition.phase !== "animating") {
      return;
    }
    const run = activeRunRef.current;
    if (run && run.id === transition.id && !rafIdRef.current) {
      startTickLoop.current(run);
    }
  }, [transition]);

  // Cleanup on true unmount (while surviving React Strict Mode synchronous remount cleanly).
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (rafIdRef.current) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
      queueMicrotask(() => {
        if (mountedRef.current) return;
        if (activeRunRef.current) {
          clearReverseStyles(activeRunRef.current);
          activeRunRef.current = null;
        } else {
          delete document.documentElement.dataset.reverseTransition;
        }
      });
    };
  }, []);

  return null;
}
