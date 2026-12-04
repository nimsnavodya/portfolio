"use client";

import { useEffect, useRef, type ReactNode } from "react";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const SCROLL_DISTANCE = 700;

export function DeviceShowcaseMotion({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const track = stage?.closest<HTMLElement>(".device-scroll-track");
    const laptop = stage?.querySelector<HTMLElement>(".laptop-device");
    const phone = stage?.querySelector<HTMLElement>(".phone-device");
    if (!stage || !track || !laptop || !phone || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let visible = false;
    let frame = 0;
    let targetProgress = 0;
    let laptopTravel = 0;
    let phoneTravel = 0;

    const measure = () => {
      laptop.style.setProperty("--scroll-x", "0px");
      phone.style.setProperty("--scroll-x", "0px");
      const laptopBounds = laptop.getBoundingClientRect();
      const phoneBounds = phone.getBoundingClientRect();
      laptopTravel = Math.max(0, laptopBounds.left + laptopBounds.width / 2 + Math.min(48, window.innerWidth * 0.035)) + 110;
      phoneTravel = Math.max(0, window.innerWidth - 39 - phoneBounds.right);
      update();
    };

    const render = () => {
      laptop.style.setProperty("--scroll-x", `${(-laptopTravel * targetProgress).toFixed(1)}px`);
      phone.style.setProperty("--scroll-x", `${(phoneTravel * targetProgress).toFixed(1)}px`);
      frame = 0;
    };

    const update = () => {
      if (!visible) return;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      targetProgress = clamp((window.scrollY - trackTop) / SCROLL_DISTANCE);
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) update();
    });
    observer.observe(stage);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    measure();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div className="device-stage" ref={stageRef}>{children}</div>;
}
