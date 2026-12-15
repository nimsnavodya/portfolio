"use client";

import { useEffect, useRef, type ReactNode } from "react";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const SMOOTHING = 0.1;
const MOBILE_BREAKPOINT = 760;
const LAPTOP_VISIBLE_RIGHT_RATIO = 0.902;
const DEVICE_TEXT_GAP = 5;
const REVEAL_START_GAP_RATIO = 0.37;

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
    const aboutInner = about?.querySelector<HTMLElement>(".home-about-inner");
    const aboutIntro = about?.querySelector<HTMLElement>(".home-about-intro");
    if (!stage || !track || !laptop || !phone) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let aboutLockedFull = false;

    const applyReducedMotionState = () => {
      aboutLockedFull = false;
      laptop.style.setProperty("--scroll-x", "0px");
      phone.style.setProperty("--scroll-x", "0px");
      track.style.removeProperty("--about-safe-left");
      track.style.removeProperty("--about-safe-right");
      track.style.removeProperty("--about-title-offset-x");
      track.style.removeProperty("--about-content-width");
      about?.style.setProperty("--about-text-opacity", "1");
      about?.style.setProperty("--about-text-scale", "1");
      about?.style.removeProperty("--about-safe-left");
      about?.style.removeProperty("--about-safe-right");
      about?.style.removeProperty("--about-title-offset-x");
      about?.style.removeProperty("--about-origin-x");
      if (about) about.dataset.aboutVisible = "true";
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
    let directAboutProgress = 0;
    let laptopTravel = 0;
    let phoneTravel = 0;
    let laptopVisualRightAtRest = 0;
    let phoneVisualLeftAtRest = 0;
    let finalGap = 1;

    const applyDirectScale = () => {
      about?.style.setProperty(
        "--about-text-scale",
        aboutLockedFull ? "1" : (0.5 + 0.5 * directAboutProgress).toFixed(4),
      );
    };

    const applyStyles = () => {
      laptop.style.setProperty("--scroll-x", `${(-laptopTravel * currentProgress).toFixed(1)}px`);
      phone.style.setProperty("--scroll-x", `${(phoneTravel * currentProgress).toFixed(1)}px`);

      if (window.innerWidth > MOBILE_BREAKPOINT) {
        const liveLaptopRight = laptopVisualRightAtRest - laptopTravel * currentProgress;
        const livePhoneLeft = phoneVisualLeftAtRest + phoneTravel * currentProgress;
        const openRatio = (livePhoneLeft - liveLaptopRight) / Math.max(1, finalGap);
        const revealSpan = 1 - REVEAL_START_GAP_RATIO;
        const gapReveal = clamp((openRatio - REVEAL_START_GAP_RATIO) / revealSpan);
        const revealOpacity = Math.min(gapReveal, currentAboutReveal);

        if (!aboutLockedFull && directAboutProgress >= 0.999 && revealOpacity >= 0.995) {
          aboutLockedFull = true;
        }

        about?.style.setProperty(
          "--about-text-opacity",
          aboutLockedFull ? "1" : (0.5 + 0.5 * revealOpacity).toFixed(3),
        );
        if (about) {
          about.dataset.aboutVisible = aboutLockedFull || revealOpacity > 0.02 ? "true" : "false";
        }
      } else {
        if (!aboutLockedFull && directAboutProgress >= 0.999 && currentAboutReveal >= 0.995) {
          aboutLockedFull = true;
        }

        about?.style.setProperty(
          "--about-text-opacity",
          aboutLockedFull ? "1" : (0.5 + 0.5 * currentAboutReveal).toFixed(3),
        );
        if (about) {
          delete about.dataset.aboutVisible;
        }
      }

      applyDirectScale();
    };

    const computeTargets = () => {
      const viewportHeight = Math.max(1, window.innerHeight);
      const introBounds = aboutIntro ? getLayoutRectInViewport(aboutIntro) : null;
      const introTop = introBounds
        ? introBounds.top
        : (about ? getLayoutRectInViewport(about).top : viewportHeight);
      if (introTop >= viewportHeight) {
        aboutLockedFull = false;
      }
      const innerBounds = aboutInner
        ? getLayoutRectInViewport(aboutInner)
        : introBounds;
      const innerCenterDoc = window.scrollY + (
        innerBounds
          ? innerBounds.top + innerBounds.height / 2
          : viewportHeight * 1.5
      );
      const deviceScrollEnd = Math.max(1, innerCenterDoc - viewportHeight / 2);
      targetProgress = clamp(window.scrollY / deviceScrollEnd);

      const revealStartScroll = Math.max(0, window.scrollY + introTop - viewportHeight);
      const isDesktop = window.innerWidth > MOBILE_BREAKPOINT;
      const fadeDistance = isDesktop
        ? Math.max(viewportHeight * 0.6, deviceScrollEnd - revealStartScroll)
        : Math.max(1, viewportHeight * 0.6);
      targetAboutReveal = aboutIntro || about
        ? clamp((viewportHeight - introTop) / fadeDistance)
        : 1;

      if (isDesktop) {
        const targetOpenRatio =
          (phoneVisualLeftAtRest +
            phoneTravel * targetProgress -
            (laptopVisualRightAtRest - laptopTravel * targetProgress)) /
          Math.max(1, finalGap);
        const targetGapReveal = clamp(
          (targetOpenRatio - REVEAL_START_GAP_RATIO) / (1 - REVEAL_START_GAP_RATIO),
        );
        directAboutProgress = Math.min(targetGapReveal, targetAboutReveal);
      } else {
        directAboutProgress = targetAboutReveal;
      }
    };

    const render = () => {
      currentProgress += (targetProgress - currentProgress) * SMOOTHING;
      if (Math.abs(targetProgress - currentProgress) < 0.001) currentProgress = targetProgress;
      currentAboutReveal += (targetAboutReveal - currentAboutReveal) * SMOOTHING;
      if (Math.abs(targetAboutReveal - currentAboutReveal) < 0.001) currentAboutReveal = targetAboutReveal;

      applyStyles();
      frame = 0;
      if (visible && (currentProgress !== targetProgress || currentAboutReveal !== targetAboutReveal)) {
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
        applyStyles();
        return;
      }
      applyDirectScale();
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

      const layoutWidth = document.documentElement.clientWidth || window.innerWidth;
      const laptopImg = laptop.querySelector<HTMLElement>("img");
      const laptopImgBounds = laptopImg?.getBoundingClientRect();
      laptopVisualRightAtRest = laptopImgBounds
        ? laptopImgBounds.left + laptopImgBounds.width * LAPTOP_VISIBLE_RIGHT_RATIO
        : laptopBounds.right;

      const phoneChassis = phone.querySelector<HTMLElement>(".phone-chassis");
      phoneVisualLeftAtRest = (phoneChassis ?? phone).getBoundingClientRect().left;

      const laptopFinalRight = Math.max(0, laptopVisualRightAtRest - laptopTravel);
      const phoneFinalLeft = Math.min(layoutWidth, phoneVisualLeftAtRest + phoneTravel);
      finalGap = Math.max(1, phoneFinalLeft - laptopFinalRight);

      if (window.innerWidth > MOBILE_BREAKPOINT) {
        const safeLeftPx = Math.max(8, Math.ceil(laptopFinalRight + DEVICE_TEXT_GAP));
        const safeRightPx = Math.max(8, Math.ceil(layoutWidth - phoneFinalLeft + DEVICE_TEXT_GAP));
        const safeLeft = `${safeLeftPx}px`;
        const safeRight = `${safeRightPx}px`;

        const wordmark = document.querySelector<HTMLElement>(".site-header .wordmark");
        const wordmarkRect = wordmark?.getBoundingClientRect();
        const headerCenterX = wordmarkRect
          ? wordmarkRect.left + wordmarkRect.width / 2
          : layoutWidth / 2;
        const innerCenterX = safeLeftPx + (layoutWidth - safeLeftPx - safeRightPx) / 2;
        const titleOffsetX = `${(headerCenterX - innerCenterX).toFixed(1)}px`;
        const aboutContentWidth = `${Math.max(0, layoutWidth - safeLeftPx - safeRightPx)}px`;

        if (track.style.getPropertyValue("--about-safe-left") !== safeLeft) {
          track.style.setProperty("--about-safe-left", safeLeft);
        }
        if (track.style.getPropertyValue("--about-safe-right") !== safeRight) {
          track.style.setProperty("--about-safe-right", safeRight);
        }
        if (track.style.getPropertyValue("--about-title-offset-x") !== titleOffsetX) {
          track.style.setProperty("--about-title-offset-x", titleOffsetX);
        }
        if (track.style.getPropertyValue("--about-content-width") !== aboutContentWidth) {
          track.style.setProperty("--about-content-width", aboutContentWidth);
        }

        if (about) {
          const originX = `${(headerCenterX - safeLeftPx).toFixed(1)}px`;

          about.style.removeProperty("--about-safe-left");
          about.style.removeProperty("--about-safe-right");
          about.style.removeProperty("--about-title-offset-x");
          if (about.style.getPropertyValue("--about-origin-x") !== originX) {
            about.style.setProperty("--about-origin-x", originX);
          }
        }
      } else {
        track.style.removeProperty("--about-safe-left");
        track.style.removeProperty("--about-safe-right");
        track.style.removeProperty("--about-title-offset-x");
        track.style.removeProperty("--about-content-width");
        about?.style.removeProperty("--about-safe-left");
        about?.style.removeProperty("--about-safe-right");
        about?.style.removeProperty("--about-title-offset-x");
        about?.style.removeProperty("--about-origin-x");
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
