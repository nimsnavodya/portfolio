"use client";

import { useEffect, useRef, type ReactNode } from "react";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const SMOOTHING = 0.14;
const MOBILE_BREAKPOINT = 760;
const LAPTOP_VISIBLE_RIGHT_RATIO = 0.905;
const LAPTOP_TEXT_GAP = 5;
const MIN_PHONE_TEXT_GAP = 14;
const MAX_PHONE_TEXT_GAP = 22;

const getLayoutRectInViewport = (element: HTMLElement) => {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    const parent = node.offsetParent as HTMLElement | null;
    if (parent) top += parent.clientTop;
    node = parent;
  }
  return {
    top: top - window.scrollY,
    height: element.offsetHeight,
  };
};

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

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const applyReducedMotionState = () => {
      laptop.style.setProperty("--scroll-x", "0px");
      phone.style.setProperty("--scroll-x", "0px");
      about?.style.setProperty("--about-text-opacity", "1");
      about?.style.setProperty("--about-text-scale", "1");
      about?.style.removeProperty("--about-safe-left");
      about?.style.removeProperty("--about-safe-right");
    };

    if (reducedMotionQuery.matches) {
      applyReducedMotionState();
      return;
    }

    let visible = true;
    let initialized = false;
    let frame = 0;
    let targetProgress = 0;
    let currentProgress = 0;
    let targetAboutReveal = 0;
    let currentAboutReveal = 0;
    let targetAboutScale = 0;
    let currentAboutScale = 0;
    let laptopTravel = 0;
    let phoneTravel = 0;

    const applyStyles = () => {
      laptop.style.setProperty("--scroll-x", `${(-laptopTravel * currentProgress).toFixed(1)}px`);
      phone.style.setProperty("--scroll-x", `${(phoneTravel * currentProgress).toFixed(1)}px`);
      about?.style.setProperty("--about-text-opacity", currentAboutReveal.toFixed(3));
      about?.style.setProperty("--about-text-scale", (0.5 + 0.5 * currentAboutScale).toFixed(4));
    };

    const computeTargets = () => {
      const viewportHeight = Math.max(1, window.innerHeight);
      const introBounds = aboutIntro ? getLayoutRectInViewport(aboutIntro) : null;
      const introTop = introBounds
        ? introBounds.top
        : (about ? getLayoutRectInViewport(about).top : viewportHeight);
      const introCenter = introBounds
        ? introBounds.top + introBounds.height / 2
        : introTop + viewportHeight / 2;

      const scrollEnd = Math.max(1, window.scrollY + introCenter - viewportHeight / 2);
      targetProgress = clamp(window.scrollY / scrollEnd);

      const fadeDistance = Math.max(1, viewportHeight * 0.3);
      targetAboutReveal = aboutIntro || about
        ? clamp((viewportHeight - introTop) / fadeDistance)
        : 1;

      const scaleDistance = Math.max(1, viewportHeight * 0.25);
      targetAboutScale = aboutIntro || about
        ? clamp((viewportHeight - introTop) / scaleDistance)
        : 1;
    };

    const render = () => {
      currentProgress += (targetProgress - currentProgress) * SMOOTHING;
      if (Math.abs(targetProgress - currentProgress) < 0.001) currentProgress = targetProgress;
      currentAboutReveal += (targetAboutReveal - currentAboutReveal) * SMOOTHING;
      if (Math.abs(targetAboutReveal - currentAboutReveal) < 0.001) currentAboutReveal = targetAboutReveal;
      currentAboutScale += (targetAboutScale - currentAboutScale) * SMOOTHING;
      if (Math.abs(targetAboutScale - currentAboutScale) < 0.001) currentAboutScale = targetAboutScale;

      applyStyles();
      frame = 0;
      if (
        visible &&
        (currentProgress !== targetProgress ||
          currentAboutReveal !== targetAboutReveal ||
          currentAboutScale !== targetAboutScale)
      ) {
        frame = window.requestAnimationFrame(render);
      }
    };

    const update = () => {
      if (!visible && initialized) return;
      computeTargets();
      if (!initialized) {
        initialized = true;
        currentProgress = targetProgress;
        currentAboutReveal = targetAboutReveal;
        currentAboutScale = targetAboutScale;
        applyStyles();
        return;
      }
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    const measure = () => {
      laptop.style.setProperty("--scroll-x", "0px");
      phone.style.setProperty("--scroll-x", "0px");

      const laptopBounds = laptop.getBoundingClientRect();
      const phoneBounds = phone.getBoundingClientRect();
      laptopTravel =
        Math.max(0, laptopBounds.left + laptopBounds.width / 2 + Math.min(48, window.innerWidth * 0.035)) + 110;
      phoneTravel = Math.max(0, window.innerWidth - 34 - phoneBounds.right);

      if (about) {
        if (window.innerWidth > MOBILE_BREAKPOINT) {
          const layoutWidth = document.documentElement.clientWidth || window.innerWidth;
          const laptopImg = laptop.querySelector<HTMLElement>("img");
          const laptopImgBounds = laptopImg?.getBoundingClientRect();
          const laptopVisualRightAtRest = laptopImgBounds
            ? laptopImgBounds.left + laptopImgBounds.width * LAPTOP_VISIBLE_RIGHT_RATIO
            : laptopBounds.right;
          const laptopFinalRight = Math.max(0, laptopVisualRightAtRest - laptopTravel);

          const phoneChassis = phone.querySelector<HTMLElement>(".phone-chassis");
          const phoneVisualLeftAtRest = (phoneChassis ?? phone).getBoundingClientRect().left;
          const phoneFinalLeft = Math.min(layoutWidth, phoneVisualLeftAtRest + phoneTravel);

          const rightGutter = Math.min(
            MAX_PHONE_TEXT_GAP,
            Math.max(MIN_PHONE_TEXT_GAP, Math.round(layoutWidth * 0.014)),
          );
          const safeLeft = `${Math.max(16, Math.round(laptopFinalRight + LAPTOP_TEXT_GAP))}px`;
          const safeRight = `${Math.max(16, Math.ceil(layoutWidth - phoneFinalLeft + rightGutter))}px`;

          if (about.style.getPropertyValue("--about-safe-left") !== safeLeft) {
            about.style.setProperty("--about-safe-left", safeLeft);
          }
          if (about.style.getPropertyValue("--about-safe-right") !== safeRight) {
            about.style.setProperty("--about-safe-right", safeRight);
          }
        } else {
          about.style.removeProperty("--about-safe-left");
          about.style.removeProperty("--about-safe-right");
        }
      }

      if (initialized) applyStyles();
      update();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) update();
      else if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    observer.observe(track);

    const resizeObserver = new ResizeObserver(() => measure());
    resizeObserver.observe(stage);
    if (aboutIntro) resizeObserver.observe(aboutIntro);

    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        if (frame) {
          window.cancelAnimationFrame(frame);
          frame = 0;
        }
        applyReducedMotionState();
      } else {
        initialized = false;
        measure();
      }
    };

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    reducedMotionQuery.addEventListener("change", handleMotionPreferenceChange);
    document.fonts?.ready.then(() => measure());
    measure();

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
      reducedMotionQuery.removeEventListener("change", handleMotionPreferenceChange);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div className="device-stage" ref={stageRef}>{children}</div>;
}
