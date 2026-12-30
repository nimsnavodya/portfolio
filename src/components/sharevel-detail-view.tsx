"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useProjectTransition } from "@/components/project-transition-context";
import { ProjectDetailsSection } from "@/components/project-details-section";

const TRANSITION_DURATION_MS = 900;
const SHAREVEL_REPO_URL = "https://github.com/nimsnavodya/shared_debts";

function cubicBezierSample(a: number, b: number, t: number): number {
  const c = 3 * a;
  const d = 3 * (b - a) - c;
  const e = 1 - c - d;
  return ((e * t + d) * t + c) * t;
}

function cubicBezierDerivative(a: number, b: number, t: number): number {
  const c = 3 * a;
  const d = 3 * (b - a) - c;
  const e = 1 - c - d;
  return (3 * e * t + 2 * d) * t + c;
}

function easeTransition(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const x1 = 0.28;
  const y1 = 0.08;
  const x2 = 0.2;
  const y2 = 1;
  let t = x;
  for (let i = 0; i < 6; i++) {
    const err = cubicBezierSample(x1, x2, t) - x;
    const deriv = cubicBezierDerivative(x1, x2, t);
    if (Math.abs(err) < 1e-6 || Math.abs(deriv) < 1e-6) break;
    t -= err / deriv;
  }
  t = Math.max(0, Math.min(1, t));
  return cubicBezierSample(y1, y2, t);
}

type ActiveRun = {
  id: number;
  startScale: number;
  dx: number;
  dy: number;
  startRevealY: number;
  startTime: number | null;
};

type SharevelScreen = {
  id: string;
  caption: string;
  src: string;
  width: number;
  height: number;
  alt: string;
};

type ScreenGroup = {
  id: string;
  title: string;
  screens: SharevelScreen[];
};

const SCREEN_W = 560;
const SCREEN_H = 1220;

const screen = (id: string, caption: string, file: string, alt: string): SharevelScreen => ({
  id,
  caption,
  src: `/images/sharevel/${file}`,
  width: SCREEN_W,
  height: SCREEN_H,
  alt,
});

// Six key screens shown in the main 3+3 desktop gallery directly below Overview
const featuredScreens: SharevelScreen[] = [
  screen(
    "03_groups_home",
    "Groups home",
    "03_groups_home.webp",
    "Sharevel Groups home screen showing total LKR balance summary and shared/trip groups list",
  ),
  screen(
    "05_group_details_balances",
    "Group balances",
    "05_group_details_balances.webp",
    "Sharevel Ella Trip group details showing member balances, suggested payments, and pending requests",
  ),
  screen(
    "07_group_details_expenses",
    "Trip expenses",
    "07_group_details_expenses.webp",
    "Sharevel Ella Trip expenses screen showing Van & Highway Fuel and Nine Arch Cabins member splits",
  ),
  screen(
    "09_group_details_debts_and_payments",
    "Debts & payments",
    "09_group_details_debts_and_payments.webp",
    "Sharevel debts and payment history screen showing settled, open, and confirmed entries",
  ),
  screen(
    "14_person_debt_details_offset_available",
    "Debt offset available",
    "14_person_debt_details_offset_available.webp",
    "Sharevel person debt details screen displaying an available multi-member debt offset suggestion",
  ),
  screen(
    "19_debt_offset_completed",
    "Debt offset completed",
    "19_debt_offset_completed.webp",
    "Sharevel Ella Trip debts screen showing a debt settled by offset and partial balance remaining",
  ),
];

// All 22 supplied app screenshots grouped by feature flow inside the "View all screens" modal
const allScreenGroups: ScreenGroup[] = [
  {
    id: "loading-sign-in",
    title: "Loading and sign-in",
    screens: [
      screen("01_loading", "Loading", "01_loading.webp", "Sharevel splash and loading screen"),
      screen("02_sign_in", "Sign in", "02_sign_in.webp", "Sharevel Google Sign-In screen"),
    ],
  },
  {
    id: "groups-balances",
    title: "Groups and balances",
    screens: [
      featuredScreens[0],
      screen(
        "04_create_group_dialog",
        "Create group",
        "04_create_group_dialog.webp",
        "Sharevel Create a group dialog choosing Shared or Trip group type",
      ),
      featuredScreens[1],
    ],
  },
  {
    id: "expenses-payments",
    title: "Expenses and payments",
    screens: [
      screen(
        "06_payment_request_dialog",
        "Payment request",
        "06_payment_request_dialog.webp",
        "Sharevel Send payment request dialog showing amount paid and optional note",
      ),
      featuredScreens[2],
      screen(
        "08_add_expense_dialog",
        "Add expense",
        "08_add_expense_dialog.webp",
        "Sharevel Add expense dialog splitting total amount across selected trip members",
      ),
      featuredScreens[3],
    ],
  },
  {
    id: "debts-offsets",
    title: "Debts and offsets",
    screens: [
      screen(
        "10_add_debt_dialog",
        "Add debt",
        "10_add_debt_dialog.webp",
        "Sharevel Add debt dialog selecting payer, members, and equal split amount",
      ),
      screen(
        "11_delete_debt_confirmation",
        "Delete debt confirmation",
        "11_delete_debt_confirmation.webp",
        "Sharevel Delete debt confirmation dialog noting payment history is preserved",
      ),
      screen(
        "13_personal_debts_list",
        "Personal debts",
        "13_personal_debts_list.webp",
        "Sharevel Personal debts list showing friends across shared groups",
      ),
      featuredScreens[4],
      screen(
        "15_debt_offset_review_dialog",
        "Review debt offset",
        "15_debt_offset_review_dialog.webp",
        "Sharevel Review debt offset dialog showing all affected debts before sending request",
      ),
      screen(
        "16_debt_offset_pending",
        "Offset pending",
        "16_debt_offset_pending.webp",
        "Sharevel debt offset pending status awaiting approval from all affected members",
      ),
      featuredScreens[5],
    ],
  },
  {
    id: "activity-notifications-profile",
    title: "Activity, notifications, and profile",
    screens: [
      screen(
        "12_activity_history",
        "Activity history",
        "12_activity_history.webp",
        "Sharevel group activity history log showing expenses, debts, and confirmed payments",
      ),
      screen(
        "17_notifications_tab",
        "Notifications",
        "17_notifications_tab.webp",
        "Sharevel Notifications tab showing debt offset requests and reminder preferences",
      ),
      screen(
        "18_reminder_settings_dialog",
        "Reminder settings",
        "18_reminder_settings_dialog.webp",
        "Sharevel Payment reminders schedule dialog with interval options",
      ),
      screen(
        "20_debt_offset_activity",
        "Offset activity log",
        "20_debt_offset_activity.webp",
        "Sharevel activity history showing completed multi-member debt offset entry",
      ),
      screen(
        "21_profile_tab",
        "Profile",
        "21_profile_tab.webp",
        "Sharevel Profile tab showing account info, default currency, and sign out",
      ),
      screen(
        "22_default_currency_dialog",
        "Default currency",
        "22_default_currency_dialog.webp",
        "Sharevel Default currency selection dialog set to LKR",
      ),
    ],
  },
];

const keyFeatures = [
  {
    number: "01",
    title: "Shared and trip groups",
    description: "Create shared groups and trip groups with 24-hour invite links.",
  },
  {
    number: "02",
    title: "Split debts",
    description: "Add debts and split amounts among selected group members.",
  },
  {
    number: "03",
    title: "Trip expenses",
    description: "Record trip expenses and see each member\u2019s share.",
  },
  {
    number: "04",
    title: "Balances and payment tracking",
    description: "Track balances, payment requests, confirmations, and activity history.",
  },
  {
    number: "05",
    title: "Multi-member debt offsets",
    description:
      "Suggest debt offsets, with all affected members required to accept before balances change.",
  },
];

function applyRunProgress(
  mediaEl: HTMLElement,
  revealEl: HTMLElement,
  run: ActiveRun,
  eased: number,
) {
  const inv = 1 - eased;
  const scale = 1 + (run.startScale - 1) * inv;
  mediaEl.style.transform = `translate3d(${(run.dx * inv).toFixed(2)}px, ${(run.dy * inv).toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
  revealEl.style.transform = `translate3d(0, ${(run.startRevealY * inv).toFixed(2)}px, 0)`;
  revealEl.style.opacity = eased.toFixed(4);
}

function clearInlineStyles(mediaEl: HTMLElement, revealEl: HTMLElement) {
  mediaEl.style.transform = "";
  mediaEl.style.willChange = "";
  revealEl.style.transform = "";
  revealEl.style.opacity = "";
  revealEl.style.willChange = "";
}

export function SharevelDetailView() {
  const { transition, markAnimating, updateTransitionProgress, finishTransition } =
    useProjectTransition();
  const mediaRef = useRef<HTMLElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const activeRunRef = useRef<ActiveRun | null>(null);

  const [allScreensOpen, setAllScreensOpen] = useState(false);
  const [lightboxState, setLightboxState] = useState<{
    list: SharevelScreen[];
    index: number;
  } | null>(null);
  const lastAllScreensTriggerRef = useRef<HTMLButtonElement | null>(null);
  const lastLightboxTriggerRef = useRef<HTMLButtonElement | null>(null);
  const allScreensCloseRef = useRef<HTMLButtonElement | null>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);

  const allFlatScreens = useMemo(
    () => allScreenGroups.flatMap((group) => group.screens),
    [],
  );

  const activeLightboxScreen =
    lightboxState !== null ? lightboxState.list[lightboxState.index] : null;

  const openLightbox = useCallback(
    (list: SharevelScreen[], index: number, trigger: HTMLButtonElement) => {
      lastLightboxTriggerRef.current = trigger;
      setLightboxState({ list, index });
    },
    [],
  );

  const closeLightbox = useCallback(() => {
    setLightboxState(null);
    window.requestAnimationFrame(() => {
      lastLightboxTriggerRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const closeAllScreens = useCallback(() => {
    setAllScreensOpen(false);
    window.requestAnimationFrame(() => {
      lastAllScreensTriggerRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const stepLightbox = useCallback((delta: number) => {
    setLightboxState((current) => {
      if (!current) return null;
      const len = current.list.length;
      return { ...current, index: (current.index + delta + len) % len };
    });
  }, []);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("portfolio:phone-popout-close", { detail: { immediate: true } }),
    );
  }, []);

  // Body scroll lock & Escape / Arrow navigation for both modal layers
  useEffect(() => {
    if (!allScreensOpen && !lightboxState) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    if (lightboxState) {
      lightboxCloseRef.current?.focus({ preventScroll: true });
    } else if (allScreensOpen) {
      allScreensCloseRef.current?.focus({ preventScroll: true });
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (lightboxState) {
          closeLightbox();
        } else {
          closeAllScreens();
        }
      } else if (lightboxState && event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
      } else if (lightboxState && event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [allScreensOpen, closeAllScreens, closeLightbox, lightboxState, stepLightbox]);

  // Step 1: Synchronously measure resting geometry and prime frame 0 before paint
  useLayoutEffect(() => {
    if (
      !transition ||
      transition.direction !== "forward" ||
      transition.projectId !== "sharevel" ||
      transition.phase !== "navigating"
    ) {
      return;
    }
    if (activeRunRef.current?.id === transition.id) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishTransition(transition.id);
      return;
    }

    const mediaEl = mediaRef.current;
    const revealEl = revealRef.current;
    const imgEl = heroImgRef.current;
    if (!mediaEl || !revealEl) {
      finishTransition(transition.id);
      return;
    }

    window.scrollTo({ top: 0, behavior: "instant" });
    clearInlineStyles(mediaEl, revealEl);

    const toRect = mediaEl.getBoundingClientRect();
    const { fromRect, id } = transition;
    if (toRect.width <= 0 || toRect.height <= 0 || fromRect.width <= 0) {
      finishTransition(id);
      return;
    }

    const startScale = fromRect.width / toRect.width;
    const dx = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
    const dy = fromRect.top - toRect.top;
    const extraImageDrop = Math.max(0, fromRect.top + fromRect.height - (toRect.top + toRect.height));
    const startRevealY = extraImageDrop + 40;

    const run: ActiveRun = {
      id,
      startScale,
      dx,
      dy,
      startRevealY,
      startTime: null,
    };
    activeRunRef.current = run;

    const primeAndHandoff = () => {
      if (activeRunRef.current?.id !== id) return;
      mediaEl.style.willChange = "transform";
      revealEl.style.willChange = "transform, opacity";
      applyRunProgress(mediaEl, revealEl, run, 0);
      updateTransitionProgress(id, 0);
      markAnimating(id);
    };

    if (!imgEl || (imgEl.complete && imgEl.naturalWidth > 0)) {
      primeAndHandoff();
    } else {
      imgEl
        .decode()
        .catch(() => undefined)
        .finally(primeAndHandoff);
    }
  }, [finishTransition, markAnimating, transition, updateTransitionProgress]);

  // Step 2: Drive synchronized 900ms animation cleanly across Strict Mode remounts
  useEffect(() => {
    if (
      !transition ||
      transition.direction !== "forward" ||
      transition.projectId !== "sharevel" ||
      transition.phase !== "animating"
    ) {
      return;
    }
    const run = activeRunRef.current;
    const mediaEl = mediaRef.current;
    const revealEl = revealRef.current;
    if (!run || run.id !== transition.id || !mediaEl || !revealEl) {
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (activeRunRef.current?.id !== run.id) return;
      if (run.startTime === null) {
        run.startTime = now;
      }
      const elapsed = now - run.startTime;
      const linear = Math.min(1, elapsed / TRANSITION_DURATION_MS);
      const eased = easeTransition(linear);
      applyRunProgress(mediaEl, revealEl, run, eased);
      updateTransitionProgress(run.id, eased);

      if (linear < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        activeRunRef.current = null;
        clearInlineStyles(mediaEl, revealEl);
        finishTransition(run.id);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [finishTransition, transition, updateTransitionProgress]);

  return (
    <article className="project-case-page">
      <div className="project-case-inner">
        <header className="project-case-hero">
          <figure ref={mediaRef} className="project-case-media">
            <Image
              ref={heroImgRef}
              src="/images/sharevel-hero.webp"
              alt="Sharevel 3D illustration showing three friends splitting and offsetting coins around a shared table"
              width={1672}
              height={941}
              quality={85}
              preload
              decoding="sync"
              sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1550px) 76vw, calc(118vw - 650px)"
              className="project-case-hero-img is-artwork"
            />
          </figure>
        </header>

        <div ref={revealRef} className="project-case-reveal">
          <div className="project-case-heading-group">
            <h1 className="project-case-title">Sharevel</h1>
            <p className="project-case-subtitle">Group expense and shared-debt management app</p>
            <a
              className="project-case-github-icon"
              href={SHAREVEL_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Sharevel GitHub repository in a new tab"
              title="Sharevel on GitHub"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
            </a>
          </div>

          <section className="project-case-overview" aria-labelledby="sharevel-overview-heading">
            <p className="eyebrow" id="sharevel-overview-heading">
              Overview
            </p>
            <p>
              Sharevel helps friends, roommates, and travel groups track who paid, who owes money, and how payments
              are settled—without relying on scattered notes or chat messages.
            </p>
          </section>

          <section className="project-case-gallery" aria-labelledby="sharevel-screens-heading">
            <p className="eyebrow" id="sharevel-screens-heading">
              App screens
            </p>
            <div className="project-case-gallery-grid">
              {featuredScreens.map((item, index) => (
                <figure key={item.id} className="project-case-gallery-item">
                  <button
                    type="button"
                    className="project-case-gallery-trigger"
                    aria-label={`View ${item.caption} screen larger`}
                    onClick={(event) => openLightbox(featuredScreens, index, event.currentTarget)}
                  >
                    <span className="project-case-gallery-frame">
                      <Image
                        src={item.src}
                        alt={item.alt}
                        width={item.width}
                        height={item.height}
                        quality={85}
                        sizes="(max-width: 760px) calc(100vw - 48px), 300px"
                        className="project-case-gallery-img"
                      />
                    </span>
                  </button>
                  <figcaption className="project-case-gallery-caption">{item.caption}</figcaption>
                </figure>
              ))}
            </div>

            <div className="project-case-all-screens-wrap">
              <button
                ref={lastAllScreensTriggerRef}
                type="button"
                className="project-case-all-screens-btn"
                onClick={() => setAllScreensOpen(true)}
              >
                View all screens
              </button>
            </div>
          </section>

          <ProjectDetailsSection
            role="Solo developer — designed and built the app interface, integrated Firebase, and implemented the group, expense, debt, and payment features."
            technologies="Flutter, Dart, Firebase Authentication, Google Sign-In, Cloud Firestore, Firestore Security Rules, Firebase Cloud Messaging, flutter_local_notifications, timezone"
            keyFeatures="Shared & trip groups, Split debts, Trip expenses, Balances & payment requests, Multi-member debt offsets"
            repositoryUrl={SHAREVEL_REPO_URL}
          />

          <section className="project-case-features" aria-labelledby="sharevel-features-heading">
            <p className="eyebrow" id="sharevel-features-heading">
              Key features
            </p>
            <ol className="project-case-feature-list">
              {keyFeatures.map((feature) => (
                <li key={feature.number} className="project-case-feature-item">
                  <span className="project-case-feature-number">{feature.number}</span>
                  <div>
                    <h2>{feature.title}</h2>
                    <p>{feature.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      {allScreensOpen &&
        createPortal(
          <div
            className="project-case-all-modal"
            role="dialog"
            aria-modal="true"
            aria-label="All Sharevel screens"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeAllScreens();
              }
            }}
          >
            <div className="project-case-all-modal-header">
              <button
                ref={allScreensCloseRef}
                type="button"
                className="project-case-all-modal-close"
                onClick={closeAllScreens}
                aria-label="Close all screens gallery"
              >
                ×
              </button>
            </div>

            <div className="project-case-all-modal-body">
              {allScreenGroups.map((group) => (
                <section key={group.id} className="project-case-all-group" aria-labelledby={`group-${group.id}`}>
                  <h3 id={`group-${group.id}`} className="project-case-all-group-title">
                    {group.title}
                  </h3>
                  <div className="project-case-all-grid">
                    {group.screens.map((item) => {
                      const flatIndex = allFlatScreens.findIndex((s) => s.id === item.id);
                      return (
                        <figure key={item.id} className="project-case-all-item">
                          <button
                            type="button"
                            className="project-case-gallery-trigger"
                            aria-label={`View ${item.caption} screen larger`}
                            onClick={(event) => openLightbox(allFlatScreens, flatIndex, event.currentTarget)}
                          >
                            <span className="project-case-gallery-frame">
                              <Image
                                src={item.src}
                                alt={item.alt}
                                width={item.width}
                                height={item.height}
                                quality={85}
                                loading="lazy"
                                sizes="(max-width: 760px) 44vw, 240px"
                                className="project-case-gallery-img"
                              />
                            </span>
                          </button>
                        </figure>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          </div>,
          document.body,
        )}

      {activeLightboxScreen &&
        lightboxState &&
        createPortal(
          <div
            className="project-case-lightbox is-stacked"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeLightboxScreen.caption} app screen preview`}
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeLightbox();
              }
            }}
          >
            <button
              ref={lightboxCloseRef}
              type="button"
              className="project-case-lightbox-close"
              onClick={closeLightbox}
              aria-label="Close enlarged screenshot"
            >
              ×
            </button>

            {lightboxState.list.length > 1 && (
              <>
                <button
                  type="button"
                  className="project-case-lightbox-nav is-prev"
                  onClick={() => stepLightbox(-1)}
                  aria-label="Previous screenshot"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="project-case-lightbox-nav is-next"
                  onClick={() => stepLightbox(1)}
                  aria-label="Next screenshot"
                >
                  ›
                </button>
              </>
            )}

            <figure className="project-case-lightbox-figure">
              <Image
                src={activeLightboxScreen.src}
                alt={activeLightboxScreen.alt}
                width={activeLightboxScreen.width}
                height={activeLightboxScreen.height}
                quality={85}
                loading="eager"
                sizes="(max-width: 760px) 92vw, 480px"
                className="project-case-lightbox-img"
              />
              <figcaption className="project-case-lightbox-caption">
                {activeLightboxScreen.caption}
                {lightboxState.list.length > 1
                  ? ` (${lightboxState.index + 1} / ${lightboxState.list.length})`
                  : ""}
              </figcaption>
            </figure>
          </div>,
          document.body,
        )}
    </article>
  );
}
