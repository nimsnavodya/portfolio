"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { useProjectTransition } from "@/components/project-transition-context";

type PhoneSectionId = "profile" | "about" | "education" | "focus";

type PopoutWindowState = {
  enabled: boolean;
  mode: "desktop" | "mobile";
};

type ZoneBand = {
  topPct: number;
  heightPct: number;
};

type CardGeometry = {
  left: number;
  top: number;
  width: number;
  fromX: number;
  fromY: number;
  bridgeLeft: number;
  bridgeTop: number;
  bridgeWidth: number;
  bridgeHeight: number;
};

type PopoutCardStyle = CSSProperties & {
  "--popout-from-x"?: string;
  "--popout-from-y"?: string;
};

const SECTION_IDS: PhoneSectionId[] = ["profile", "about", "education", "focus"];

const SECTION_LABELS: Record<PhoneSectionId, string> = {
  profile: "Preview Profile section",
  about: "Preview About section",
  education: "Preview Education section",
  focus: "Preview Focus section",
};

const STATIC_ZONE_BANDS: Record<PhoneSectionId, ZoneBand> = {
  profile: { topPct: 0, heightPct: 37.81 },
  about: { topPct: 37.81, heightPct: 21.94 },
  education: { topPct: 59.75, heightPct: 21.37 },
  focus: { topPct: 81.12, heightPct: 18.88 },
};

const SECTION_MAX_WIDTH: Record<PhoneSectionId, number> = {
  profile: 396,
  about: 428,
  education: 416,
  focus: 348,
};

const SECTION_ESTIMATED_HEIGHT: Record<PhoneSectionId, number> = {
  profile: 132,
  about: 176,
  education: 152,
  focus: 104,
};

const INITIAL_WINDOW: PopoutWindowState = {
  enabled: false,
  mode: "desktop",
};

const HOVER_CLOSE_DELAY_MS = 140;

const unsubscribeNoop = (): void => undefined;
const subscribeNoop = () => unsubscribeNoop;
const getClientMounted = () => true;
const getServerMounted = () => false;

function computeCardGeometry(
  id: PhoneSectionId,
  zoneEl: HTMLElement | null,
  chassisEl: HTMLElement | null,
  win: PopoutWindowState,
): CardGeometry {
  const vw = Math.min(window.innerWidth, document.documentElement.clientWidth || window.innerWidth);
  const vh = window.innerHeight;
  const zoneRect = zoneEl?.getBoundingClientRect();
  const chassisRect = chassisEl?.getBoundingClientRect();
  const secCenterX = zoneRect ? zoneRect.left + zoneRect.width / 2 : vw - 140;
  const secCenterY = zoneRect ? zoneRect.top + zoneRect.height / 2 : vh * 0.5;
  const estH = SECTION_ESTIMATED_HEIGHT[id];

  if (win.mode === "mobile") {
    const width = Math.min(360, Math.max(250, vw - 40));
    const left = Math.round((vw - width) / 2);
    const top = Math.round(Math.max(88, Math.min(vh - estH - 28, vh * 0.42 - estH / 2)));
    return {
      left,
      top,
      width,
      fromX: Math.round(secCenterX - (left + width / 2)),
      fromY: Math.round(secCenterY - (top + estH / 2)),
      bridgeLeft: 0,
      bridgeTop: 0,
      bridgeWidth: 0,
      bridgeHeight: 0,
    };
  }

  const livePhoneLeft = chassisRect ? Math.round(chassisRect.left) : vw - 260;
  const phoneGap = 24;
  const maxAvailableWidth = Math.max(240, livePhoneLeft - phoneGap - 24);
  const width = Math.round(Math.min(SECTION_MAX_WIDTH[id], maxAvailableWidth));
  const left = Math.round(Math.max(24, livePhoneLeft - phoneGap - width));

  const minTop = 92;
  const maxTop = Math.max(minTop, vh - estH - 24);
  const rawTop = secCenterY - estH / 2;
  const top = Math.round(Math.max(minTop, Math.min(maxTop, rawTop)));

  const cardRight = left + width;
  const bridgeLeft = cardRight - 4;
  const bridgeRight = livePhoneLeft + 4;
  const bridgeTop = Math.round(
    Math.min(top - 10, chassisRect ? chassisRect.top : top - 10),
  );
  const bridgeBottom = Math.round(
    Math.max(top + estH + 10, chassisRect ? chassisRect.bottom : top + estH + 10),
  );

  return {
    left,
    top,
    width,
    fromX: Math.round(secCenterX - (left + width / 2)),
    fromY: Math.round(secCenterY - (top + estH / 2)),
    bridgeLeft,
    bridgeTop,
    bridgeWidth: Math.max(0, bridgeRight - bridgeLeft),
    bridgeHeight: Math.max(0, bridgeBottom - bridgeTop),
  };
}

export function InteractivePhone() {
  const isMounted = useSyncExternalStore(subscribeNoop, getClientMounted, getServerMounted);
  const pathname = usePathname();
  const { transition } = useProjectTransition();
  const [popoutWindow, setPopoutWindow] = useState<PopoutWindowState>(INITIAL_WINDOW);
  const [activeSection, setActiveSection] = useState<PhoneSectionId | null>(null);
  const [touchActive, setTouchActive] = useState(false);
  const [suppressed, setSuppressed] = useState(false);
  const [geometries, setGeometries] = useState<Partial<Record<PhoneSectionId, CardGeometry>>>({});

  const isHomepage = pathname === "/";
  const isTransitioning = transition !== null;

  const chassisRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const cardLayerRef = useRef<HTMLDivElement | null>(null);
  const hotspotRefs = useRef<Record<PhoneSectionId, HTMLButtonElement | null>>({
    profile: null,
    about: null,
    education: null,
    focus: null,
  });

  const hoveredZoneRef = useRef<PhoneSectionId | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ id: PhoneSectionId; x: number; y: number } | null>(null);
  const lastTouchToggleAtRef = useRef(0);
  const windowRef = useRef<PopoutWindowState>(INITIAL_WINDOW);
  const activeRef = useRef<PhoneSectionId | null>(null);
  const touchActiveRef = useRef(false);
  const isHomepageRef = useRef(isHomepage);
  const isTransitioningRef = useRef(isTransitioning);
  const suppressedRef = useRef(suppressed);

  useEffect(() => {
    isHomepageRef.current = isHomepage;
    isTransitioningRef.current = isTransitioning;
  }, [isHomepage, isTransitioning]);

  const cancelScheduledClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const hideSection = useCallback(() => {
    cancelScheduledClose();
    hoveredZoneRef.current = null;
    activeRef.current = null;
    touchActiveRef.current = false;
    setActiveSection(null);
    setTouchActive(false);
  }, [cancelScheduledClose]);

  const scheduleClose = useCallback(() => {
    if (touchActiveRef.current) return;
    cancelScheduledClose();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      activeRef.current = null;
      setActiveSection(null);
    }, HOVER_CLOSE_DELAY_MS);
  }, [cancelScheduledClose]);

  const updateGeometryFor = useCallback((id: PhoneSectionId, win: PopoutWindowState) => {
    const geom = computeCardGeometry(id, hotspotRefs.current[id], chassisRef.current, win);
    setGeometries((prev) => {
      const existing = prev[id];
      if (
        existing &&
        existing.left === geom.left &&
        existing.top === geom.top &&
        existing.width === geom.width &&
        existing.fromX === geom.fromX &&
        existing.fromY === geom.fromY &&
        existing.bridgeLeft === geom.bridgeLeft &&
        existing.bridgeWidth === geom.bridgeWidth
      ) {
        return prev;
      }
      return { ...prev, [id]: geom };
    });
  }, []);

  const showSection = useCallback(
    (id: PhoneSectionId, isTouch: boolean) => {
      const win = windowRef.current;
      if (!win.enabled || !isHomepageRef.current || isTransitioningRef.current) return;
      if (suppressedRef.current) {
        suppressedRef.current = false;
        setSuppressed(false);
      }
      cancelScheduledClose();
      updateGeometryFor(id, win);
      activeRef.current = id;
      touchActiveRef.current = isTouch;
      setActiveSection(id);
      setTouchActive(isTouch);
    },
    [cancelScheduledClose, updateGeometryFor],
  );

  // Listen to stationary clear-space scroll window updates, forced popout close, and keyboard Escape.
  useEffect(() => {
    const handleWindowEvent = (event: Event) => {
      const detail = (event as CustomEvent<PopoutWindowState>).detail;
      if (!detail) return;
      const prevEnabled = windowRef.current.enabled;
      windowRef.current = detail;
      setPopoutWindow(detail);

      if (!detail.enabled || !isHomepageRef.current || isTransitioningRef.current) {
        if (activeRef.current !== null || closeTimerRef.current !== null) {
          hideSection();
        }
        return;
      }

      if (!prevEnabled && hoveredZoneRef.current && !suppressedRef.current) {
        showSection(hoveredZoneRef.current, false);
      } else if (activeRef.current) {
        updateGeometryFor(activeRef.current, detail);
      }
    };

    const handleForceClose = (event: Event) => {
      const detail = (event as CustomEvent<{ immediate?: boolean }>).detail;
      hideSection();
      if (detail?.immediate) {
        suppressedRef.current = true;
        setSuppressed(true);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && activeRef.current !== null) {
        hideSection();
      }
    };

    window.addEventListener("portfolio:phone-popout-window", handleWindowEvent);
    window.addEventListener("portfolio:phone-popout-close", handleForceClose);
    window.addEventListener("keydown", handleKeyDown);
    window.dispatchEvent(new Event("portfolio:phone-popout-request"));
    return () => {
      window.removeEventListener("portfolio:phone-popout-window", handleWindowEvent);
      window.removeEventListener("portfolio:phone-popout-close", handleForceClose);
      window.removeEventListener("keydown", handleKeyDown);
      cancelScheduledClose();
    };
  }, [cancelScheduledClose, hideSection, showSection, updateGeometryFor]);

  // Touch outside-tap dismissal without blocking taps on other phone sections (so tapping switches cards directly).
  useEffect(() => {
    if (!touchActive || !activeSection) return;
    const handleOutsidePointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (overlayRef.current?.contains(target)) return;
      if (cardLayerRef.current?.contains(target)) return;
      hideSection();
    };
    document.addEventListener("pointerdown", handleOutsidePointerDown, true);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown, true);
    };
  }, [activeSection, hideSection, touchActive]);

  const handleZoneEnter = (id: PhoneSectionId, event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "touch") return;
    if (!isHomepageRef.current || isTransitioningRef.current) return;
    hoveredZoneRef.current = id;
    if (windowRef.current.enabled) {
      showSection(id, false);
    }
  };

  const handleZonePointerDown = (id: PhoneSectionId, event: PointerEvent<HTMLButtonElement>) => {
    if (
      event.pointerType !== "touch" ||
      !windowRef.current.enabled ||
      !isHomepageRef.current ||
      isTransitioningRef.current
    ) {
      return;
    }
    touchStartRef.current = { id, x: event.clientX, y: event.clientY };
  };

  const handleZonePointerUp = (id: PhoneSectionId, event: PointerEvent<HTMLButtonElement>) => {
    if (
      event.pointerType !== "touch" ||
      !windowRef.current.enabled ||
      !isHomepageRef.current ||
      isTransitioningRef.current
    ) {
      return;
    }
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || start.id !== id) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 12) return;
    lastTouchToggleAtRef.current = event.timeStamp;
    if (activeRef.current === id) {
      hideSection();
    } else {
      showSection(id, true);
    }
  };

  const handleZoneClick = (id: PhoneSectionId, event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (!windowRef.current.enabled || !isHomepageRef.current || isTransitioningRef.current) return;
    if (event.timeStamp - lastTouchToggleAtRef.current < 400) return;
    const isKeyboard = event.detail === 0;
    const isCoarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    if (!isKeyboard && !isCoarse && windowRef.current.mode === "desktop") return;
    if (activeRef.current === id) {
      hideSection();
    } else {
      showSection(id, !isKeyboard);
    }
  };

  const handleOverlayEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    if (suppressedRef.current && isHomepageRef.current && !isTransitioningRef.current) {
      suppressedRef.current = false;
      setSuppressed(false);
    }
    cancelScheduledClose();
  };

  const handleOverlayLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    hoveredZoneRef.current = null;
    scheduleClose();
  };

  const handleCardAreaEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    cancelScheduledClose();
  };

  const handleCardAreaLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    scheduleClose();
  };

  const isEnabled = isHomepage && !isTransitioning && popoutWindow.enabled;
  const canRenderPopouts = isMounted && isHomepage && !isTransitioning && !suppressed && isEnabled;
  const displayedSection = canRenderPopouts ? activeSection : null;
  const activeGeometry = displayedSection ? geometries[displayedSection] : undefined;
  const showDesktopBridge =
    Boolean(displayedSection) &&
    !touchActive &&
    popoutWindow.mode === "desktop" &&
    Boolean(activeGeometry && activeGeometry.bridgeWidth > 0);

  const getCardStyle = (id: PhoneSectionId): PopoutCardStyle => {
    const g = geometries[id];
    if (!g) {
      return { left: -9999, top: -9999, width: SECTION_MAX_WIDTH[id] };
    }
    return {
      left: `${g.left}px`,
      top: `${g.top}px`,
      width: `${g.width}px`,
      "--popout-from-x": `${g.fromX}px`,
      "--popout-from-y": `${g.fromY}px`,
    };
  };

  return (
    <>
      <figure
        className={`phone-device${isEnabled ? " is-popout-ready" : ""}`}
        aria-label="Mobile profile preview on a smartphone"
      >
        <div ref={chassisRef} className="phone-chassis">
          <span className="phone-btn-silent" aria-hidden="true" />
          <span className="phone-btn-vol-up" aria-hidden="true" />
          <span className="phone-btn-vol-down" aria-hidden="true" />
          <span className="phone-btn-power" aria-hidden="true" />

          <svg
            className="phone-sketch-frame"
            viewBox="0 0 226 486"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Subtle hand-sketched companion passes along straight spans (corners follow CSS radius at all widths) */}
            <path
              d="M 48 1.6 Q 113 0.4 178 1.6 M 48 484.4 Q 113 485.4 178 484.4"
              fill="none"
              stroke="#3a3e47"
              strokeWidth="0.9"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
            <path
              d="M 1.6 52 Q 0.4 243 1.6 434 M 224.4 52 Q 225.4 243 224.4 434"
              fill="none"
              stroke="#3a3e47"
              strokeWidth="0.9"
              strokeOpacity="0.45"
              strokeLinecap="round"
            />
            {/* Delicate side antenna ticks along the 3D rail */}
            <path
              d="M 225 56 L 230 56.6 M 225 430 L 230 429.4"
              fill="none"
              stroke="#181a1f"
              strokeWidth="1.2"
              strokeOpacity="0.72"
              strokeLinecap="round"
            />
          </svg>

          <div className="phone-screen">
            <div className="phone-notch" aria-hidden="true">
              <span className="phone-camera-lens" />
            </div>

            <div className="phone-screen-static">
              <Image
                src="/images/phone-profile-screen.png"
                alt="Mobile profile screen for Nimsara Weerasinghe showing profile, About me, Education, and Focus"
                width={856}
                height={1896}
                quality={95}
                preload
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 760px) 320px, 440px"
                className="phone-screen-image"
                draggable={false}
              />
            </div>

            {/* Four transparent, edge-to-edge hover/tap zones aligned directly over the static phone screen */}
            <div
              ref={overlayRef}
              className={`phone-hotspot-overlay${isEnabled ? " is-enabled" : ""}`}
              onPointerEnter={handleOverlayEnter}
              onPointerLeave={handleOverlayLeave}
            >
              {SECTION_IDS.map((id) => {
                const band = STATIC_ZONE_BANDS[id];
                return (
                  <button
                    key={id}
                    ref={(el) => {
                      hotspotRefs.current[id] = el;
                    }}
                    type="button"
                    className="phone-hotspot-zone"
                    data-section={id}
                    style={{
                      top: `${band.topPct}%`,
                      height: `${band.heightPct}%`,
                    }}
                    aria-label={SECTION_LABELS[id]}
                    aria-expanded={displayedSection === id}
                    tabIndex={isEnabled ? 0 : -1}
                    onPointerEnter={(e) => handleZoneEnter(id, e)}
                    onPointerDown={(e) => handleZonePointerDown(id, e)}
                    onPointerUp={(e) => handleZonePointerUp(id, e)}
                    onFocus={() => isEnabled && showSection(id, false)}
                    onBlur={() => !touchActiveRef.current && scheduleClose()}
                    onClick={(e) => handleZoneClick(id, e)}
                  />
                );
              })}
            </div>

            <div className="phone-home-indicator" aria-hidden="true" />
          </div>
        </div>
      </figure>

      {canRenderPopouts &&
        createPortal(
          <div ref={cardLayerRef} className="phone-popout-layer" aria-live="polite">
            {/* Invisible hover bridge linking the active card and phone screen for continuous desktop hover */}
            {showDesktopBridge && activeGeometry && (
              <div
                className="phone-popout-bridge"
                style={{
                  left: `${activeGeometry.bridgeLeft}px`,
                  top: `${activeGeometry.bridgeTop}px`,
                  width: `${activeGeometry.bridgeWidth}px`,
                  height: `${activeGeometry.bridgeHeight}px`,
                }}
                onPointerEnter={handleCardAreaEnter}
                onPointerLeave={handleCardAreaLeave}
                aria-hidden="true"
              />
            )}

            {/* 1. Profile card */}
            <div
              className={`phone-popout-card phone-popout-card-profile${
                displayedSection === "profile" ? " is-active" : ""
              }`}
              data-card="profile"
              style={getCardStyle("profile")}
              aria-hidden={displayedSection !== "profile"}
              onPointerEnter={handleCardAreaEnter}
              onPointerLeave={handleCardAreaLeave}
            >
              {touchActive && displayedSection === "profile" && (
                <button
                  type="button"
                  className="phone-popout-close"
                  onClick={hideSection}
                  aria-label="Close card"
                >
                  ×
                </button>
              )}
              <div className="phone-popout-profile-row">
                <div className="phone-popout-avatar">
                  <Image
                    src="/images/linkedin-profile/profile-photo-mobile.jpg"
                    alt="Nimsara Weerasinghe"
                    width={160}
                    height={160}
                    className="phone-profile-avatar-img"
                  />
                </div>
                <div className="phone-popout-profile-copy">
                  <p className="phone-popout-name">Nimsara Weerasinghe</p>
                  <p className="phone-popout-sub">
                    Computing &amp; Information Systems Undergraduate · SUSL
                  </p>
                </div>
              </div>
            </div>

            {/* 2. About card */}
            <div
              className={`phone-popout-card${displayedSection === "about" ? " is-active" : ""}`}
              data-card="about"
              style={getCardStyle("about")}
              aria-hidden={displayedSection !== "about"}
              onPointerEnter={handleCardAreaEnter}
              onPointerLeave={handleCardAreaLeave}
            >
              {touchActive && displayedSection === "about" && (
                <button
                  type="button"
                  className="phone-popout-close"
                  onClick={hideSection}
                  aria-label="Close card"
                >
                  ×
                </button>
              )}
              <p className="phone-popout-heading">About me</p>
              <p className="phone-popout-body">
                I’m an undergraduate at Sabaragamuwa University of Sri Lanka, interested in data
                analytics, mobile development, and full-stack applications.
              </p>
            </div>

            {/* 3. Education card */}
            <div
              className={`phone-popout-card${
                displayedSection === "education" ? " is-active" : ""
              }`}
              data-card="education"
              style={getCardStyle("education")}
              aria-hidden={displayedSection !== "education"}
              onPointerEnter={handleCardAreaEnter}
              onPointerLeave={handleCardAreaLeave}
            >
              {touchActive && displayedSection === "education" && (
                <button
                  type="button"
                  className="phone-popout-close"
                  onClick={hideSection}
                  aria-label="Close card"
                >
                  ×
                </button>
              )}
              <p className="phone-popout-heading">Education</p>
              <p className="phone-popout-degree">
                BSc (Hons) Computing &amp; Information Systems
              </p>
              <p className="phone-popout-meta">
                Sabaragamuwa University of Sri Lanka · 2024–Present
              </p>
            </div>

            {/* 4. Focus card */}
            <div
              className={`phone-popout-card phone-popout-card-focus${
                displayedSection === "focus" ? " is-active" : ""
              }`}
              data-card="focus"
              style={getCardStyle("focus")}
              aria-hidden={displayedSection !== "focus"}
              onPointerEnter={handleCardAreaEnter}
              onPointerLeave={handleCardAreaLeave}
            >
              {touchActive && displayedSection === "focus" && (
                <button
                  type="button"
                  className="phone-popout-close"
                  onClick={hideSection}
                  aria-label="Close card"
                >
                  ×
                </button>
              )}
              <p className="phone-popout-heading">Focus</p>
              <p className="phone-popout-focus-text">Data · Mobile · Fullstack</p>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
