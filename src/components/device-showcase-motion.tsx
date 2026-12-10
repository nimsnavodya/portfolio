"use client";

import { useEffect, useRef, type ReactNode } from "react";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const SMOOTHING = 0.14;

export function DeviceShowcaseMotion({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const track = stage?.closest<HTMLElement>(".device-scroll-track");
    const laptop = stage?.querySelector<HTMLElement>(".laptop-device");
    const phone = stage?.querySelector<HTMLElement>(".phone-device");
    const about = track?.querySelector<HTMLElement>(".home-about-screen");
    const aboutIntro = about?.querySelector<HTMLElement>(".home-about-intro");
    if (!stage || !track || !laptop || !phone) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      about?.style.setProperty("--transition-text-color", "var(--ink)");
      about?.style.setProperty("--transition-y", "0px");
      return;
    }

    about?.style.setProperty("--transition-text-color", "color-mix(in srgb, var(--paper) 100%, var(--ink))");
    about?.style.setProperty("--transition-y", "24px");

    let visible = false;
    let frame = 0;
    let targetProgress = 0;
    let currentProgress = 0;
    let targetAboutReveal = 0;
    let currentAboutReveal = 0;
    let laptopTravel = 0;
    let phoneTravel = 0;

    const measure = () => {
      laptop.style.setProperty("--scroll-x", "0px");
      phone.style.setProperty("--scroll-x", "0px");
      const laptopBounds = laptop.getBoundingClientRect();
      const phoneBounds = phone.getBoundingClientRect();
      laptopTravel = Math.max(0, laptopBounds.left + laptopBounds.width / 2 + Math.min(48, window.innerWidth * 0.035)) + 110;
      phoneTravel = Math.max(0, window.innerWidth - 34 - phoneBounds.right);
      update();
    };

    const render = () => {
      currentProgress += (targetProgress - currentProgress) * SMOOTHING;
      if (Math.abs(targetProgress - currentProgress) < 0.001) currentProgress = targetProgress;
      currentAboutReveal += (targetAboutReveal - currentAboutReveal) * SMOOTHING;
      if (Math.abs(targetAboutReveal - currentAboutReveal) < 0.001) currentAboutReveal = targetAboutReveal;

      laptop.style.setProperty("--scroll-x", `${(-laptopTravel * currentProgress).toFixed(1)}px`);
      phone.style.setProperty("--scroll-x", `${(phoneTravel * currentProgress).toFixed(1)}px`);
      about?.style.setProperty(
        "--transition-text-color",
        `color-mix(in srgb, var(--paper) ${((1 - currentAboutReveal) * 100).toFixed(1)}%, var(--ink))`,
      );
      about?.style.setProperty("--transition-y", `${((1 - currentAboutReveal) * 24).toFixed(1)}px`);
      frame = 0;
      if (visible && (currentProgress !== targetProgress || currentAboutReveal !== targetAboutReveal)) {
        frame = window.requestAnimationFrame(render);
      }
    };

    const update = () => {
      if (!visible) return;
      const introBounds = aboutIntro?.getBoundingClientRect();
      const introCenter = introBounds
        ? introBounds.top + introBounds.height / 2
        : (about?.getBoundingClientRect().top ?? window.innerHeight) + window.innerHeight / 2;
      const scrollEnd = Math.max(1, window.scrollY + introCenter - window.innerHeight / 2);
      targetProgress = clamp(window.scrollY / scrollEnd);
      targetAboutReveal = about
        ? clamp((window.innerHeight - about.getBoundingClientRect().top) / (window.innerHeight * 0.2))
        : 1;
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) update();
      else if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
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
