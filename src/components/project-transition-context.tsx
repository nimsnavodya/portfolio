"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export type TransitionRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type TransitionSource = "panel" | "home";

export type ActiveProjectTransition = {
  id: number;
  projectId: string;
  href: string;
  source: TransitionSource;
  phase: "navigating" | "animating";
  fromRect: TransitionRect;
  imageSrc: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
};

type StartTransitionPayload = {
  projectId: string;
  href: string;
  source: TransitionSource;
  fromRect: TransitionRect;
  imageSrc: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
};

type ProjectTransitionContextValue = {
  transition: ActiveProjectTransition | null;
  startTransition: (payload: StartTransitionPayload) => void;
  markAnimating: (id: number) => void;
  finishTransition: (id: number) => void;
  clearTransition: () => void;
};

const ProjectTransitionContext = createContext<ProjectTransitionContextValue | null>(null);

export function ProjectTransitionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [transition, setTransition] = useState<ActiveProjectTransition | null>(null);
  const nextIdRef = useRef(1);
  const safetyTimerRef = useRef<number | null>(null);

  const clearSafetyTimer = useCallback(() => {
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const clearTransition = useCallback(() => {
    clearSafetyTimer();
    setTransition(null);
  }, [clearSafetyTimer]);

  const startTransition = useCallback(
    (payload: StartTransitionPayload) => {
      window.dispatchEvent(new CustomEvent("portfolio:phone-popout-close", { detail: { immediate: true } }));
      clearSafetyTimer();
      const id = nextIdRef.current++;
      setTransition({
        id,
        projectId: payload.projectId,
        href: payload.href,
        source: payload.source,
        phase: "navigating",
        fromRect: payload.fromRect,
        imageSrc: payload.imageSrc,
        imageAlt: payload.imageAlt,
        imageWidth: payload.imageWidth,
        imageHeight: payload.imageHeight,
      });
      // Safety fallback in case navigation is aborted before destination claims handoff.
      safetyTimerRef.current = window.setTimeout(() => {
        setTransition((current) => (current?.id === id && current.phase === "navigating" ? null : current));
      }, 2500);
    },
    [clearSafetyTimer],
  );

  const markAnimating = useCallback(
    (id: number) => {
      clearSafetyTimer();
      setTransition((current) =>
        current && current.id === id ? { ...current, phase: "animating" } : current,
      );
    },
    [clearSafetyTimer],
  );

  const finishTransition = useCallback((id: number) => {
    setTransition((current) => (current && current.id === id ? null : current));
  }, []);

  useEffect(() => clearSafetyTimer, [clearSafetyTimer]);

  useEffect(() => {
    if (!transition || transition.phase !== "animating" || pathname === transition.href) {
      return;
    }
    const frame = window.requestAnimationFrame(() => clearTransition());
    return () => window.cancelAnimationFrame(frame);
  }, [clearTransition, pathname, transition]);

  return (
    <ProjectTransitionContext.Provider
      value={{
        transition,
        startTransition,
        markAnimating,
        finishTransition,
        clearTransition,
      }}
    >
      {children}
      {transition?.source === "home" && transition.phase === "navigating" && (
        <div className="project-handoff-stage" aria-hidden="true">
          <figure
            className="project-handoff-frame"
            style={{
              left: `${transition.fromRect.left}px`,
              top: `${transition.fromRect.top}px`,
              width: `${transition.fromRect.width}px`,
              height: `${transition.fromRect.height}px`,
            }}
          >
            <Image
              src={transition.imageSrc}
              alt={transition.imageAlt}
              width={transition.imageWidth}
              height={transition.imageHeight}
              quality={95}
              loading="eager"
              decoding="sync"
              sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1550px) 76vw, calc(118vw - 650px)"
              className="project-handoff-img"
            />
          </figure>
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
