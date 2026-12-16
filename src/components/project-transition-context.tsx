"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export type TransitionRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type ActiveProjectTransition = {
  id: number;
  projectId: string;
  href: string;
  phase: "navigating" | "animating";
  fromRect: TransitionRect;
};

type ProjectTransitionContextValue = {
  transition: ActiveProjectTransition | null;
  startTransition: (payload: { projectId: string; href: string; fromRect: TransitionRect }) => void;
  markAnimating: (id: number) => void;
  finishTransition: (id: number) => void;
  clearTransition: () => void;
};

const ProjectTransitionContext = createContext<ProjectTransitionContextValue | null>(null);

export function ProjectTransitionProvider({ children }: { children: React.ReactNode }) {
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
    (payload: { projectId: string; href: string; fromRect: TransitionRect }) => {
      clearSafetyTimer();
      const id = nextIdRef.current++;
      setTransition({
        id,
        projectId: payload.projectId,
        href: payload.href,
        phase: "navigating",
        fromRect: payload.fromRect,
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
