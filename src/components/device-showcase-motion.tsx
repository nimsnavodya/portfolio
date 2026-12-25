"use client";

import { useEffect, useRef, type ReactNode } from "react";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const SMOOTHING = 0.1;
const MOBILE_BREAKPOINT = 760;
const LAPTOP_VISIBLE_RIGHT_RATIO = 0.9819;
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

const measureCharEdge = (
  element: Element | null,
  charIndex: number,
  edge: "left" | "right",
): number | null => {
  if (!element) return null;
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNode = walker.nextNode();
  const text = textNode?.textContent ?? "";
  if (!textNode || !text.length) return null;
  const index = charIndex < 0 ? text.length + charIndex : charIndex;
  if (index < 0 || index >= text.length) return null;
  const range = document.createRange();
  range.setStart(textNode, index);
  range.setEnd(textNode, index + 1);
  const rect = range.getBoundingClientRect();
  return rect.width > 0 ? rect[edge] : null;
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
    const aboutGrid = about?.querySelector<HTMLElement>(".home-about-grid");
    const projectSections = track
      ? Array.from(track.querySelectorAll<HTMLElement>(".home-project-showcase")).map((section) => ({
          section,
          media: section.querySelector<HTMLElement>(".home-project-media"),
        }))
      : [];
    const bioBackdrop = document.querySelector<HTMLElement>(".home-bio-backdrop");
    const contactBackdrop = document.querySelector<HTMLElement>(".home-contact-backdrop");
    const bioAbout = document.querySelector<HTMLElement>(".home-bio-about");
    const bioAboutInner = bioAbout?.querySelector<HTMLElement>(".home-bio-inner") ?? null;
    const homeContact = document.querySelector<HTMLElement>(".home-contact-section");
    const homeContactInner = homeContact?.querySelector<HTMLElement>(".home-contact-inner") ?? null;
    const lastProject = projectSections[projectSections.length - 1] ?? null;
    const lastProjectCopy = lastProject?.section.querySelector<HTMLElement>(".home-project-copy") ?? null;
    if (!stage || !track || !laptop || !phone) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const HEADER_CLEARANCE = 78;
    let aboutLockedFull = false;

    const getPopoutSectionEligibility = () => {
      const viewportHeight = Math.max(1, window.innerHeight);
      const projectTargets = Array.from(
        track.querySelectorAll<HTMLElement>(".home-project-media, .home-project-showcase"),
      );
      const hasProjectStarted = projectTargets.some((el) => {
        if (el.classList.contains("home-project-showcase") && el.querySelector(".home-project-media")) {
          return false;
        }
        return getLayoutRectInViewport(el).top < viewportHeight;
      });

      const aboutTarget = aboutInner ?? about;
      const aboutBounds = aboutTarget ? getLayoutRectInViewport(aboutTarget) : null;
      const isAboutActive = aboutBounds
        ? aboutBounds.top < viewportHeight && aboutBounds.top + aboutBounds.height > HEADER_CLEARANCE
        : false;

      return { hasProjectStarted, isAboutActive };
    };

    const applyReducedMotionState = () => {
      aboutLockedFull = false;
      laptop.style.setProperty("--scroll-x", "0px");
      phone.style.setProperty("--scroll-x", "0px");
      track.style.removeProperty("--about-safe-left");
      track.style.removeProperty("--about-safe-right");
      track.style.removeProperty("--about-title-offset-x");
      track.style.removeProperty("--about-content-width");
      track.style.removeProperty("--project-edge-left");
      track.style.removeProperty("--project-edge-width");
      about?.style.setProperty("--about-text-opacity", "1");
      about?.style.setProperty("--about-text-scale", "1");
      about?.style.removeProperty("--about-safe-left");
      about?.style.removeProperty("--about-safe-right");
      about?.style.removeProperty("--about-title-offset-x");
      about?.style.removeProperty("--about-origin-x");
      if (about) about.dataset.aboutVisible = "true";
      for (const item of projectSections) {
        item.section.style.setProperty("--project-scroll-scale", "1");
      }
      laptop.style.pointerEvents = "";
      phone.style.pointerEvents = "";
      bioBackdrop?.style.removeProperty("--bio-about-opacity");
      contactBackdrop?.style.removeProperty("--contact-bg-opacity");
      bioAboutInner?.style.removeProperty("--bio-about-opacity");
      homeContactInner?.style.removeProperty("--contact-content-opacity");
      lastProjectCopy?.style.removeProperty("opacity");
      if (bioAbout) {
        const rect = bioAbout.getBoundingClientRect();
        const contactAtHeader = Boolean(homeContact && homeContact.getBoundingClientRect().top <= 48);
        if (rect.top <= 48 && rect.bottom > 48 && !contactAtHeader) {
          document.documentElement.dataset.headerTone = "light";
        } else {
          delete document.documentElement.dataset.headerTone;
        }
      } else {
        delete document.documentElement.dataset.headerTone;
      }
      const phoneRect = phone.getBoundingClientRect();
      const visibleAtRest =
        phoneRect.width > 0 && phoneRect.bottom > 80 && phoneRect.top < window.innerHeight - 40;
      const isDesktop = window.innerWidth > MOBILE_BREAKPOINT;
      const { hasProjectStarted, isAboutActive } = getPopoutSectionEligibility();
      const inAllowedShowcase = isDesktop
        ? !hasProjectStarted && (window.scrollY <= 24 || isAboutActive)
        : !hasProjectStarted && window.scrollY <= 24;
      const enabledAtRest = visibleAtRest && inAllowedShowcase;
      phone.dataset.popoutEnabled = enabledAtRest ? "true" : "false";
      window.dispatchEvent(
        new CustomEvent("portfolio:phone-popout-window", {
          detail: {
            enabled: enabledAtRest,
            mode: isDesktop ? "desktop" : "mobile",
          },
        }),
      );
    };

    if (reducedMotionQuery.matches) {
      const handleReducedSync = () => applyReducedMotionState();
      applyReducedMotionState();
      window.addEventListener("scroll", handleReducedSync, { passive: true });
      window.addEventListener("resize", handleReducedSync);
      window.addEventListener("portfolio:phone-popout-request", handleReducedSync);
      return () => {
        window.removeEventListener("scroll", handleReducedSync);
        window.removeEventListener("resize", handleReducedSync);
        window.removeEventListener("portfolio:phone-popout-request", handleReducedSync);
      };
    }

    let trackVisible = true;
    let bioAboutVisible = false;
    let contactVisible = false;
    let visible = true;
    let initialized = false;
    let frame = 0;
    let targetProgress = 0;
    let currentProgress = 0;
    let targetAboutReveal = 0;
    let currentAboutReveal = 0;
    let directAboutProgress = 0;
    let directExitProgress = 0;
    let directContactProgress = 0;
    const directProjectScaleProgresses = projectSections.map(() => 0);
    let laptopTravel = 0;
    let phoneTravel = 0;
    let laptopExitExtra = 0;
    let phoneExitExtra = 0;
    let laptopVisualRightAtRest = 0;
    let phoneVisualLeftAtRest = 0;
    let finalGap = 1;
    let lastPopoutEnabled: boolean | null = null;
    let lastPopoutMode: "desktop" | "mobile" | null = null;

    const syncPopoutWindow = (force = false) => {
      const viewportHeight = Math.max(1, window.innerHeight);
      const isDesktop = window.innerWidth > MOBILE_BREAKPOINT;
      const mode: "desktop" | "mobile" = isDesktop ? "desktop" : "mobile";

      const isStationary = Math.abs(targetProgress - currentProgress) <= 0.003;
      const isSettledAtStart = currentProgress <= 0.005 && targetProgress <= 0.005;
      const isSettledAtEnd = currentProgress >= 0.995 && targetProgress >= 0.995;

      const phoneRect = phone.getBoundingClientRect();
      const isPhoneVisible =
        visible &&
        phoneRect.width > 0 &&
        phoneRect.bottom > 80 &&
        phoneRect.top < viewportHeight - 40;

      const { hasProjectStarted, isAboutActive } = getPopoutSectionEligibility();

      // Desktop: active only during the settled Hero/profile showcase OR while the About section is active,
      // and never once any homepage project preview starts entering the viewport.
      // Mobile: active only when settled at the top hero (before About slides over the devices) and before projects.
      const enabled = isDesktop
        ? isPhoneVisible &&
          isStationary &&
          !hasProjectStarted &&
          (isSettledAtStart || (isSettledAtEnd && isAboutActive))
        : isPhoneVisible &&
          isStationary &&
          isSettledAtStart &&
          !hasProjectStarted &&
          window.scrollY <= 24;

      if (force || enabled !== lastPopoutEnabled || mode !== lastPopoutMode) {
        lastPopoutEnabled = enabled;
        lastPopoutMode = mode;
        phone.dataset.popoutEnabled = enabled ? "true" : "false";
        window.dispatchEvent(
          new CustomEvent("portfolio:phone-popout-window", {
            detail: { enabled, mode },
          }),
        );
      }
    };

    const applyDeviceTransforms = () => {
      const easedExit = directExitProgress * directExitProgress * (3 - 2 * directExitProgress);
      const easedContact =
        directContactProgress * directContactProgress * (3 - 2 * directContactProgress);
      laptop.style.setProperty(
        "--scroll-x",
        `${(-(laptopTravel * currentProgress + laptopExitExtra * easedExit)).toFixed(1)}px`,
      );
      phone.style.setProperty(
        "--scroll-x",
        `${(phoneTravel * currentProgress + phoneExitExtra * easedExit).toFixed(1)}px`,
      );
      const exiting = directExitProgress > 0.05;
      laptop.style.pointerEvents = exiting ? "none" : "";
      phone.style.pointerEvents = exiting ? "none" : "";
      bioBackdrop?.style.setProperty("--bio-about-opacity", easedExit.toFixed(4));
      contactBackdrop?.style.setProperty("--contact-bg-opacity", easedContact.toFixed(4));
      const aboutContentOpacity = easedExit * (1 - clamp((easedContact - 0.25) / 0.55));
      bioAboutInner?.style.setProperty("--bio-about-opacity", aboutContentOpacity.toFixed(4));
      homeContactInner?.style.setProperty("--contact-content-opacity", easedContact.toFixed(4));
      const copyOpacity = 1 - clamp((easedExit - 0.3) / 0.5);
      lastProjectCopy?.style.setProperty("opacity", copyOpacity.toFixed(4));
      if (easedExit >= 0.45 && easedContact < 0.45) {
        document.documentElement.dataset.headerTone = "light";
      } else {
        delete document.documentElement.dataset.headerTone;
      }
    };

    const applyDirectScale = () => {
      about?.style.setProperty(
        "--about-text-scale",
        aboutLockedFull ? "1" : (0.5 + 0.5 * directAboutProgress).toFixed(4),
      );
      for (let i = 0; i < projectSections.length; i++) {
        projectSections[i].section.style.setProperty(
          "--project-scroll-scale",
          (0.8 + 0.2 * directProjectScaleProgresses[i]).toFixed(4),
        );
      }
      applyDeviceTransforms();
    };

    const applyStyles = () => {
      applyDeviceTransforms();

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
      syncPopoutWindow();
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

      for (let i = 0; i < projectSections.length; i++) {
        const media = projectSections[i].media;
        if (media) {
          const mediaTop = getLayoutRectInViewport(media).top;
          const projectScaleDistance = Math.max(1, viewportHeight / 3);
          directProjectScaleProgresses[i] = clamp((viewportHeight - mediaTop) / projectScaleDistance);
        } else {
          directProjectScaleProgresses[i] = 1;
        }
      }

      if (bioAbout) {
        const bioAboutTop = getLayoutRectInViewport(bioAbout).top;
        const exitDistance = Math.max(1, viewportHeight * 0.65);
        directExitProgress = clamp((viewportHeight - bioAboutTop) / exitDistance);
      } else {
        directExitProgress = 0;
      }

      if (homeContact) {
        const contactTop = getLayoutRectInViewport(homeContact).top;
        const contactDistance = Math.max(1, viewportHeight * 0.65);
        directContactProgress = clamp((viewportHeight - contactTop) / contactDistance);
      } else {
        directContactProgress = 0;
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
      if (!visible && initialized) {
        const prevExit = directExitProgress;
        const prevContact = directContactProgress;
        const viewportHeight = Math.max(1, window.innerHeight);
        if (bioAbout) {
          const bioAboutTop = getLayoutRectInViewport(bioAbout).top;
          const exitDistance = Math.max(1, viewportHeight * 0.65);
          directExitProgress = clamp((viewportHeight - bioAboutTop) / exitDistance);
        }
        if (homeContact) {
          const contactTop = getLayoutRectInViewport(homeContact).top;
          const contactDistance = Math.max(1, viewportHeight * 0.65);
          directContactProgress = clamp((viewportHeight - contactTop) / contactDistance);
        }
        if (directExitProgress !== prevExit || directContactProgress !== prevContact) {
          applyDeviceTransforms();
        }
        return;
      }
      computeTargets();
      if (!initialized) {
        initialized = true;
        currentProgress = targetProgress;
        currentAboutReveal = targetAboutReveal;
        applyStyles();
        return;
      }
      applyDirectScale();
      syncPopoutWindow();
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    const measure = () => {
      laptop.style.setProperty("--scroll-x", "0px");
      phone.style.setProperty("--scroll-x", "0px");

      const laptopBounds = laptop.getBoundingClientRect();
      const phoneChassis = phone.querySelector<HTMLElement>(".phone-chassis");
      const phoneBodyBounds = (phoneChassis ?? phone).getBoundingClientRect();
      laptopTravel =
        Math.max(0, laptopBounds.left + laptopBounds.width / 2 + Math.min(48, window.innerWidth * 0.035)) + 110;
      phoneTravel = Math.max(0, window.innerWidth - 34 - phoneBodyBounds.right);

      const layoutWidth = document.documentElement.clientWidth || window.innerWidth;
      const laptopImg = laptop.querySelector<HTMLElement>("img");
      const laptopImgBounds = laptopImg?.getBoundingClientRect();
      laptopVisualRightAtRest = laptopImgBounds
        ? laptopImgBounds.left + laptopImgBounds.width * LAPTOP_VISIBLE_RIGHT_RATIO
        : laptopBounds.right;

      phoneVisualLeftAtRest = phoneBodyBounds.left;

      const laptopFullRightAtSettled = Math.max(0, (laptopImgBounds?.right ?? laptopBounds.right) - laptopTravel);
      const phoneFullLeftAtSettled = Math.min(layoutWidth, phoneVisualLeftAtRest + phoneTravel);
      laptopExitExtra = laptopFullRightAtSettled + 160;
      phoneExitExtra = Math.max(0, layoutWidth - phoneFullLeftAtSettled) + 160;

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

        const prevAboutScale = about?.style.getPropertyValue("--about-text-scale") ?? "";
        about?.style.setProperty("--about-text-scale", "1");

        const aboutLabels = aboutGrid ? Array.from(aboutGrid.querySelectorAll(".home-about-label")) : [];
        const dataLabel = aboutLabels.find((el) => el.textContent?.includes("Data Analytics")) ?? null;
        const valueSizers = aboutGrid ? Array.from(aboutGrid.querySelectorAll(".home-about-value-sizer")) : [];
        const fullstackSizer = valueSizers.find((el) => el.textContent?.trim() === "FULLSTACK") ?? null;

        const gridRect = aboutGrid?.getBoundingClientRect() ?? null;
        const firstDLeft = measureCharEdge(dataLabel, 0, "left");
        const lastKRight = measureCharEdge(fullstackSizer, -1, "right");

        if (prevAboutScale) {
          about?.style.setProperty("--about-text-scale", prevAboutScale);
        } else {
          about?.style.removeProperty("--about-text-scale");
        }

        const edgeLeftPx = Math.max(0, firstDLeft ?? gridRect?.left ?? safeLeftPx);
        const edgeRightPx = Math.min(layoutWidth, lastKRight ?? gridRect?.right ?? (layoutWidth - safeRightPx));
        const projectEdgeWidthPx = Math.min(layoutWidth, Math.max(0, (edgeRightPx - edgeLeftPx) * 1.1236));
        const projectCenteredLeftPx = Math.max(0, headerCenterX - projectEdgeWidthPx / 2);
        const projectEdgeLeft = `${projectCenteredLeftPx.toFixed(1)}px`;
        const projectEdgeWidth = `${projectEdgeWidthPx.toFixed(1)}px`;

        if (track.style.getPropertyValue("--project-edge-left") !== projectEdgeLeft) {
          track.style.setProperty("--project-edge-left", projectEdgeLeft);
        }
        if (track.style.getPropertyValue("--project-edge-width") !== projectEdgeWidth) {
          track.style.setProperty("--project-edge-width", projectEdgeWidth);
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
        track.style.removeProperty("--project-edge-left");
        track.style.removeProperty("--project-edge-width");
        about?.style.removeProperty("--about-safe-left");
        about?.style.removeProperty("--about-safe-right");
        about?.style.removeProperty("--about-title-offset-x");
        about?.style.removeProperty("--about-origin-x");
      }

      if (initialized) applyStyles();
      update();
    };

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === track) trackVisible = entry.isIntersecting;
        if (entry.target === bioAbout) bioAboutVisible = entry.isIntersecting;
        if (entry.target === homeContact) contactVisible = entry.isIntersecting;
      }
      visible = trackVisible || bioAboutVisible || contactVisible;
      if (visible) update();
      else if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    observer.observe(track);
    if (bioAbout) observer.observe(bioAbout);
    if (homeContact) observer.observe(homeContact);

    const resizeObserver = new ResizeObserver(() => measure());
    resizeObserver.observe(stage);
    if (aboutIntro) resizeObserver.observe(aboutIntro);
    if (aboutGrid) resizeObserver.observe(aboutGrid);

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

    const handlePopoutRequest = () => syncPopoutWindow(true);

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("portfolio:phone-popout-request", handlePopoutRequest);
    reducedMotionQuery.addEventListener("change", handleMotionPreferenceChange);
    document.fonts?.ready.then(() => measure());
    measure();

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
      window.removeEventListener("portfolio:phone-popout-request", handlePopoutRequest);
      reducedMotionQuery.removeEventListener("change", handleMotionPreferenceChange);
      laptop.style.pointerEvents = "";
      phone.style.pointerEvents = "";
      bioBackdrop?.style.removeProperty("--bio-about-opacity");
      contactBackdrop?.style.removeProperty("--contact-bg-opacity");
      bioAboutInner?.style.removeProperty("--bio-about-opacity");
      homeContactInner?.style.removeProperty("--contact-content-opacity");
      lastProjectCopy?.style.removeProperty("opacity");
      delete document.documentElement.dataset.headerTone;
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div className="device-stage" ref={stageRef}>{children}</div>;
}
