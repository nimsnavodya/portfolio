"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { FEATURED_PANEL_PROJECTS } from "@/data/projects";

export type TransitionRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type DepartingLaptopSnapshot = {
  rect: TransitionRect;
  exitDx: number;
  screenDataUrl: string | null;
};

export type DepartingPhoneSnapshot = {
  rect: TransitionRect;
  exitDx: number;
  phoneScale: number;
};

export type DepartingDevicesSnapshot = {
  laptop: DepartingLaptopSnapshot | null;
  phone: DepartingPhoneSnapshot | null;
};

export type ExitingHeadingSnapshot = {
  title: string;
  subtitle: string;
  rect: TransitionRect;
};

type PhoneExitStyle = CSSProperties & {
  "--phone-scale"?: string;
};

type DetailPageSnapshot = {
  pathname: string;
  scrollY: number;
  heroRect: TransitionRect | null;
  heroRestingTop: number;
  headingRect: TransitionRect | null;
};

const MOBILE_BREAKPOINT = 760;
const DEVICE_EXIT_MARGIN_PX = 140;

function captureDepartingHomeDevices(): DepartingDevicesSnapshot | null {
  if (typeof window === "undefined") return null;
  if (window.innerWidth <= MOBILE_BREAKPOINT) return null;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;

  const vw = document.documentElement.clientWidth || window.innerWidth;
  const laptopEl = document.querySelector<HTMLElement>(".device-hero .laptop-device");
  const phoneEl = document.querySelector<HTMLElement>(".device-hero .phone-device");

  let laptop: DepartingLaptopSnapshot | null = null;
  if (laptopEl) {
    const r = laptopEl.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.right > 0 && r.left < vw) {
      let screenDataUrl: string | null = null;
      try {
        const iframe = laptopEl.querySelector<HTMLIFrameElement>("iframe.s2w-screen-iframe");
        const canvas = iframe?.contentDocument?.querySelector<HTMLCanvasElement>("canvas");
        if (canvas && canvas.width > 0 && canvas.height > 0) {
          screenDataUrl = canvas.toDataURL("image/png");
        }
      } catch {
        screenDataUrl = null;
      }
      laptop = {
        rect: { left: r.left, top: r.top, width: r.width, height: r.height },
        exitDx: -(r.right + DEVICE_EXIT_MARGIN_PX),
        screenDataUrl,
      };
    }
  }

  let phone: DepartingPhoneSnapshot | null = null;
  if (phoneEl) {
    const r = phoneEl.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.left < vw && r.right > 0) {
      phone = {
        rect: { left: r.left, top: r.top, width: r.width, height: r.height },
        exitDx: vw - r.left + DEVICE_EXIT_MARGIN_PX,
        phoneScale: r.width / 716,
      };
    }
  }

  if (!laptop && !phone) return null;
  return { laptop, phone };
}

function readDetailPageSnapshot(currentPathname: string): DetailPageSnapshot | null {
  const mediaEl = document.querySelector<HTMLElement>(".project-case-media");
  if (!mediaEl) return null;
  const mr = mediaEl.getBoundingClientRect();
  if (mr.width <= 0 || mr.height <= 0) return null;
  const headerEl = document.querySelector<HTMLElement>(".site-header");
  const headerH = headerEl ? headerEl.getBoundingClientRect().height : 78;
  const headingEl = document.querySelector<HTMLElement>(".project-case-heading-group");
  const hr = headingEl?.getBoundingClientRect();
  const headingRect =
    hr && hr.width > 0 && hr.height > 0
      ? { left: hr.left, top: hr.top, width: hr.width, height: hr.height }
      : null;

  return {
    pathname: currentPathname,
    scrollY: window.scrollY,
    heroRect: { left: mr.left, top: mr.top, width: mr.width, height: mr.height },
    heroRestingTop: headerH + 24,
    headingRect,
  };
}

export type TransitionSource = "panel" | "home" | "back";
export type TransitionDirection = "forward" | "backward";

export type ActiveProjectTransition = {
  id: number;
  direction: TransitionDirection;
  projectId: string;
  href: string;
  source: TransitionSource;
  phase: "navigating" | "animating";
  fromRect: TransitionRect;
  imageSrc: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  imageQuality?: 75 | 85 | 95;
  isArtwork?: boolean;
  devices?: DepartingDevicesSnapshot | null;
  returnScrollY?: number | null;
  heroWasOffscreen?: boolean;
  exitingHeading?: ExitingHeadingSnapshot | null;
};

type StartTransitionPayload = {
  projectId: string;
  href: string;
  source: "panel" | "home";
  fromRect: TransitionRect;
  imageSrc: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  imageQuality?: 75 | 85 | 95;
  isArtwork?: boolean;
};

type ProjectTransitionContextValue = {
  transition: ActiveProjectTransition | null;
  startTransition: (payload: StartTransitionPayload) => void;
  markAnimating: (id: number) => void;
  updateTransitionProgress: (id: number, eased: number) => void;
  updateReverseGhost: (id: number, eased: number) => void;
  finishTransition: (id: number) => void;
  clearTransition: () => void;
};

const ProjectTransitionContext = createContext<ProjectTransitionContextValue | null>(null);

export function ProjectTransitionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [transition, setTransition] = useState<ActiveProjectTransition | null>(null);
  const pathnameRef = useRef(pathname);
  const transitionRef = useRef<ActiveProjectTransition | null>(null);
  const laptopExitRef = useRef<HTMLElement | null>(null);
  const phoneExitRef = useRef<HTMLElement | null>(null);
  const reverseHeadingGhostRef = useRef<HTMLDivElement | null>(null);
  const lastHomeScrollByProjectRef = useRef<Record<string, number>>({});
  const lastDetailSnapshotRef = useRef<DetailPageSnapshot | null>(null);
  const nextIdRef = useRef(1);
  const safetyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    transitionRef.current = transition;
  }, [transition]);

  // Keep "/" prefetched and track live detail hero geometry while viewing a project detail page.
  useEffect(() => {
    const project = FEATURED_PANEL_PROJECTS.find((p) => p.href === pathname);
    if (!project) {
      lastDetailSnapshotRef.current = null;
      return;
    }

    router.prefetch("/");

    let snapshotRaf = 0;
    const syncSnapshot = () => {
      snapshotRaf = 0;
      if (transitionRef.current?.direction === "backward") return;
      const snap = readDetailPageSnapshot(pathname);
      if (snap) lastDetailSnapshotRef.current = snap;
    };

    const scheduleSnapshot = () => {
      if (!snapshotRaf) {
        snapshotRaf = window.requestAnimationFrame(syncSnapshot);
      }
    };

    const raf1 = window.requestAnimationFrame(syncSnapshot);
    const timer = window.setTimeout(syncSnapshot, 950);
    window.addEventListener("scroll", scheduleSnapshot, { passive: true });
    window.addEventListener("resize", scheduleSnapshot, { passive: true });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (snapshotRaf) window.cancelAnimationFrame(snapshotRaf);
      window.clearTimeout(timer);
      window.removeEventListener("scroll", scheduleSnapshot);
      window.removeEventListener("resize", scheduleSnapshot);
    };
  }, [pathname, router]);

  const clearSafetyTimer = useCallback(() => {
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const clearTransition = useCallback(() => {
    clearSafetyTimer();
    transitionRef.current = null;
    setTransition(null);
  }, [clearSafetyTimer]);

  const startTransition = useCallback(
    (payload: StartTransitionPayload) => {
      window.dispatchEvent(new CustomEvent("portfolio:phone-popout-close", { detail: { immediate: true } }));
      clearSafetyTimer();
      const id = nextIdRef.current++;
      if (payload.source === "home") {
        lastHomeScrollByProjectRef.current[payload.projectId] = window.scrollY;
      }
      const devices = payload.source === "home" ? captureDepartingHomeDevices() : null;
      const next: ActiveProjectTransition = {
        id,
        direction: "forward",
        projectId: payload.projectId,
        href: payload.href,
        source: payload.source,
        phase: "navigating",
        fromRect: payload.fromRect,
        imageSrc: payload.imageSrc,
        imageAlt: payload.imageAlt,
        imageWidth: payload.imageWidth,
        imageHeight: payload.imageHeight,
        imageQuality: payload.imageQuality,
        isArtwork: payload.isArtwork,
        devices,
      };
      transitionRef.current = next;
      setTransition(next);
      // Safety fallback in case navigation is aborted before destination claims handoff.
      safetyTimerRef.current = window.setTimeout(() => {
        setTransition((current) => {
          if (current?.id === id && current.phase === "navigating") {
            transitionRef.current = null;
            return null;
          }
          return current;
        });
      }, 2500);
    },
    [clearSafetyTimer],
  );

  // Intercept Browser Back from any project detail page -> "/" to run the exact reverse transition.
  useEffect(() => {
    const handlePopState = () => {
      const leavingPath = pathnameRef.current;
      const project = FEATURED_PANEL_PROJECTS.find((p) => p.href === leavingPath);
      if (!project) return;
      if (window.location.pathname !== "/" || window.location.hash) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const liveSnap = readDetailPageSnapshot(leavingPath);
      const cachedSnap =
        lastDetailSnapshotRef.current?.pathname === leavingPath
          ? lastDetailSnapshotRef.current
          : null;

      // Prefer the cached snapshot if browser auto-scroll already shifted scrollY before popstate.
      const snap =
        liveSnap &&
        (!cachedSnap || Math.abs(liveSnap.scrollY - cachedSnap.scrollY) <= 8)
          ? liveSnap
          : (cachedSnap ?? liveSnap);
      if (!snap?.heroRect) return;

      const vh = window.innerHeight;
      const heroVisible = snap.heroRect.top + snap.heroRect.height > 0 && snap.heroRect.top < vh;
      const fromRect: TransitionRect = heroVisible
        ? snap.heroRect
        : {
            left: snap.heroRect.left,
            top: snap.heroRestingTop,
            width: snap.heroRect.width,
            height: snap.heroRect.height,
          };

      const exitingHeading: ExitingHeadingSnapshot | null =
        heroVisible &&
        snap.headingRect &&
        snap.headingRect.top < vh &&
        snap.headingRect.top + snap.headingRect.height > 0
          ? {
              title: project.title,
              subtitle: project.subtitle,
              rect: snap.headingRect,
            }
          : null;

      clearSafetyTimer();
      const id = nextIdRef.current++;
      const savedScrollY = lastHomeScrollByProjectRef.current[project.id];
      const next: ActiveProjectTransition = {
        id,
        direction: "backward",
        projectId: project.id,
        href: "/",
        source: "back",
        phase: "navigating",
        fromRect,
        imageSrc: project.imageSrc,
        imageAlt: project.imageAlt,
        imageWidth: project.imageWidth,
        imageHeight: project.imageHeight,
        imageQuality: project.imageQuality,
        isArtwork: project.id === "sharevel" || project.id === "campuspotha",
        returnScrollY: typeof savedScrollY === "number" ? savedScrollY : null,
        heroWasOffscreen: !heroVisible,
        exitingHeading,
      };
      transitionRef.current = next;
      setTransition(next);

      safetyTimerRef.current = window.setTimeout(() => {
        setTransition((current) => {
          if (current?.id === id && current.phase === "navigating") {
            transitionRef.current = null;
            return null;
          }
          return current;
        });
      }, 2500);
    };

    window.addEventListener("popstate", handlePopState, true);
    return () => {
      window.removeEventListener("popstate", handlePopState, true);
    };
  }, [clearSafetyTimer]);

  const markAnimating = useCallback(
    (id: number) => {
      clearSafetyTimer();
      setTransition((current) => {
        if (current && current.id === id) {
          const updated: ActiveProjectTransition = { ...current, phase: "animating" };
          transitionRef.current = updated;
          return updated;
        }
        return current;
      });
    },
    [clearSafetyTimer],
  );

  const updateTransitionProgress = useCallback((id: number, eased: number) => {
    const active = transitionRef.current;
    if (!active || active.id !== id || !active.devices) return;
    const progress = Math.max(0, Math.min(1, eased));
    const opacity = progress <= 0.5 ? 1 : Math.max(0, 1 - (progress - 0.5) / 0.45);
    const opacityStr = opacity.toFixed(4);

    if (active.devices.laptop && laptopExitRef.current) {
      const x = active.devices.laptop.exitDx * progress;
      laptopExitRef.current.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      laptopExitRef.current.style.opacity = opacityStr;
    }
    if (active.devices.phone && phoneExitRef.current) {
      const x = active.devices.phone.exitDx * progress;
      phoneExitRef.current.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      phoneExitRef.current.style.opacity = opacityStr;
    }
  }, []);

  const updateReverseGhost = useCallback((id: number, eased: number) => {
    const active = transitionRef.current;
    const ghostEl = reverseHeadingGhostRef.current;
    if (!active || active.id !== id || !ghostEl) return;
    const progress = Math.max(0, Math.min(1, eased));
    const fade = Math.max(0, 1 - progress / 0.38);
    const dy = 34 * Math.min(1, progress / 0.45);
    ghostEl.style.opacity = fade.toFixed(4);
    ghostEl.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0)`;
  }, []);

  const finishTransition = useCallback((id: number) => {
    setTransition((current) => {
      if (current && current.id === id) {
        transitionRef.current = null;
        return null;
      }
      return current;
    });
  }, []);

  useEffect(() => clearSafetyTimer, [clearSafetyTimer]);

  useEffect(() => {
    if (!transition || transition.phase !== "animating" || pathname === transition.href) {
      return;
    }
    const frame = window.requestAnimationFrame(() => clearTransition());
    return () => window.cancelAnimationFrame(frame);
  }, [clearTransition, pathname, transition]);

  const showNavigatingHandoff =
    transition !== null &&
    transition.phase === "navigating" &&
    (transition.source === "home" || transition.direction === "backward");

  const showReverseHeadingGhost =
    transition !== null &&
    transition.direction === "backward" &&
    transition.phase === "animating" &&
    Boolean(transition.exitingHeading);

  return (
    <ProjectTransitionContext.Provider
      value={{
        transition,
        startTransition,
        markAnimating,
        updateTransitionProgress,
        updateReverseGhost,
        finishTransition,
        clearTransition,
      }}
    >
      {children}
      {showNavigatingHandoff && transition && (
        <div className="project-handoff-stage" aria-hidden="true">
          <figure
            className="project-handoff-frame"
            style={{
              left: `${transition.fromRect.left}px`,
              top: `${transition.fromRect.top}px`,
              width: `${transition.fromRect.width}px`,
              height: `${transition.fromRect.height}px`,
              opacity: transition.heroWasOffscreen ? 0 : 1,
            }}
          >
            <Image
              src={transition.imageSrc}
              alt={transition.imageAlt}
              width={transition.imageWidth}
              height={transition.imageHeight}
              quality={transition.imageQuality ?? 85}
              loading="eager"
              decoding="sync"
              sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1550px) 76vw, calc(118vw - 650px)"
              className={`project-handoff-img${transition.isArtwork ? " is-artwork" : ""}`}
            />
          </figure>
          {transition.direction === "backward" && transition.exitingHeading && (
            <div
              className="project-handoff-heading"
              style={{
                left: `${transition.exitingHeading.rect.left}px`,
                top: `${transition.exitingHeading.rect.top}px`,
                width: `${transition.exitingHeading.rect.width}px`,
              }}
            >
              <div className="project-case-title">{transition.exitingHeading.title}</div>
              <p className="project-case-subtitle">{transition.exitingHeading.subtitle}</p>
            </div>
          )}
        </div>
      )}
      {showReverseHeadingGhost && transition?.exitingHeading && (
        <div className="project-reverse-ghost-layer" aria-hidden="true">
          <div
            ref={reverseHeadingGhostRef}
            className="project-handoff-heading"
            style={{
              left: `${transition.exitingHeading.rect.left}px`,
              top: `${transition.exitingHeading.rect.top}px`,
              width: `${transition.exitingHeading.rect.width}px`,
            }}
          >
            <div className="project-case-title">{transition.exitingHeading.title}</div>
            <p className="project-case-subtitle">{transition.exitingHeading.subtitle}</p>
          </div>
        </div>
      )}
      {transition?.direction === "forward" && transition.source === "home" && transition.devices && (
        <div className="project-device-exit-layer" aria-hidden="true">
          {transition.devices.laptop && (
            <figure
              ref={laptopExitRef}
              className="project-exit-laptop"
              style={{
                left: `${transition.devices.laptop.rect.left}px`,
                top: `${transition.devices.laptop.rect.top}px`,
                width: `${transition.devices.laptop.rect.width}px`,
                height: `${transition.devices.laptop.rect.height}px`,
              }}
            >
              <Image
                src="/images/laptop-device-orange.webp"
                alt=""
                width={1384}
                height={904}
                quality={85}
                loading="eager"
                decoding="sync"
                sizes="(max-width: 1120px) 84vw, 900px"
                className="project-exit-laptop-frame"
              />
              <div className="laptop-screen-layer">
                <div className="laptop-screen s2w-laptop-screen">
                  {transition.devices.laptop.screenDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- synchronous snapshot from live same-origin canvas
                    <img
                      src={transition.devices.laptop.screenDataUrl}
                      alt=""
                      className="project-exit-laptop-canvas"
                    />
                  ) : (
                    <div className="project-exit-laptop-fallback" />
                  )}
                </div>
              </div>
            </figure>
          )}
          {transition.devices.phone && (
            <figure
              ref={phoneExitRef}
              className="project-exit-phone"
              style={
                {
                  left: `${transition.devices.phone.rect.left}px`,
                  top: `${transition.devices.phone.rect.top}px`,
                  width: `${transition.devices.phone.rect.width}px`,
                  height: `${transition.devices.phone.rect.height}px`,
                  "--phone-scale": transition.devices.phone.phoneScale.toFixed(6),
                } as PhoneExitStyle
              }
            >
              <div className="phone-screen-stage">
                <div className="phone-screen-warp">
                  <div className="phone-screen-static">
                    <Image
                      src="/images/phone-profile-screen.webp"
                      alt=""
                      width={856}
                      height={1896}
                      quality={85}
                      loading="eager"
                      decoding="sync"
                      sizes="(max-width: 760px) 170px, 230px"
                      className="phone-screen-image"
                    />
                  </div>
                </div>
              </div>
              <Image
                src="/images/phone-device-purple.webp"
                alt=""
                width={716}
                height={1384}
                quality={85}
                loading="eager"
                decoding="sync"
                sizes="(max-width: 760px) 190px, 268px"
                className="phone-frame-image"
              />
            </figure>
          )}
        </div>
      )}
    </ProjectTransitionContext.Provider>
  );
}

export function useProjectTransition() {
  const ctx = useContext(ProjectTransitionContext);
  if (!ctx) {
    throw new Error("useProjectTransition must be used within ProjectTransitionProvider");
  }
  return ctx;
}
