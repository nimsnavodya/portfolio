"use client";

import { useEffect, useRef, type ReactNode } from "react";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const TRAVEL_PIXELS = 190;
const SCROLL_DISTANCE = 650;

export function DeviceShowcaseMotion({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const laptop = stage?.querySelector<HTMLElement>(".laptop-device");
    const phone = stage?.querySelector<HTMLElement>(".phone-device");
    if (!stage || !laptop || !phone || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let visible = false;
    let frame = 0;
    let targetProgress = 0;

    const render = () => {
      const progress = targetProgress;
      laptop.style.setProperty("--scroll-x", `${(-TRAVEL_PIXELS * progress).toFixed(1)}px`);
      phone.style.setProperty("--scroll-x", `${(TRAVEL_PIXELS * progress).toFixed(1)}px`);
      frame = 0;
    };

    const update = () => {
      if (!visible) return;
      targetProgress = clamp(window.scrollY / SCROLL_DISTANCE);
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) update();
    });
    observer.observe(stage);
    window.addEventListener("scroll", update, { passive: true });
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div className="device-stage" ref={stageRef}>{children}</div>;
}
