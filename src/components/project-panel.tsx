"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useProjectTransition } from "@/components/project-transition-context";

type ProjectItem = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  fullBleedPreview?: boolean;
};

const FULL_BLEED_FOCAL_X = 0.4;
const FULL_BLEED_FOCAL_Y = 0.1;

const PROJECTS: ProjectItem[] = [
  {
    id: "auracare",
    title: "AuraCare",
    subtitle: "Healthcare mobile application",
    href: "/work/auracare",
    imageSrc: "/images/auracare-hero-transparent.png",
    imageAlt:
      "AuraCare healthcare mobile application home dashboard displaying Hello, Nimsara!, reminder status, quick actions, and Emergency SOS",
    imageWidth: 3344,
    imageHeight: 1882,
  },
  {
    id: "sharevel",
    title: "Sharevel",
    subtitle: "Group expense and shared-debt management app",
    href: "/work/sharevel",
    imageSrc: "/images/sharevel-hero.png",
    imageAlt:
      "Sharevel 3D illustration showing three friends splitting and offsetting coins around a shared table",
    imageWidth: 1672,
    imageHeight: 941,
    fullBleedPreview: true,
  },
];

type ProjectPanelProps = {
  open: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
};

export function ProjectPanel({ open, onClose, triggerRef }: ProjectPanelProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { transition, startTransition } = useProjectTransition();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [lastPreviewId, setLastPreviewId] = useState<string>(PROJECTS[0].id);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previewFrameRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const visibleActiveId = open ? activeId : null;
  const isPanelTransition = transition?.source === "panel";
  const isHandoffHold = isPanelTransition && transition.phase === "navigating";
  const isHandoffCut = isPanelTransition && transition.phase === "animating" && !open;
  const resolvedPreviewId =
    (isHandoffHold ? transition.projectId : null) ?? visibleActiveId ?? lastPreviewId;
  const previewProject = PROJECTS.find((p) => p.id === resolvedPreviewId) ?? PROJECTS[0];
  const isFullBleed = Boolean(previewProject.fullBleedPreview);
  const isPreviewVisible = isHandoffHold || (open && visibleActiveId !== null && !isHandoffCut);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      window.dispatchEvent(new CustomEvent("portfolio:phone-popout-close", { detail: { immediate: false } }));
      for (const project of PROJECTS) {
        router.prefetch(project.href);
      }

      const frame = window.requestAnimationFrame(() => {
        closeButtonRef.current?.focus({ preventScroll: true });
      });

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setActiveId(null);
          onClose();
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.cancelAnimationFrame(frame);
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      if (!transition) {
        triggerRef.current?.focus({ preventScroll: true });
      }
    }
  }, [open, onClose, router, transition, triggerRef]);

  const handleClose = () => {
    setActiveId(null);
    onClose();
  };

  const activatePreview = (id: string) => {
    setLastPreviewId(id);
    setActiveId(id);
  };

  const handleProjectClick = (event: React.MouseEvent<HTMLAnchorElement>, project: ProjectItem) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    window.dispatchEvent(new CustomEvent("portfolio:phone-popout-close", { detail: { immediate: true } }));

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouchOrMobile =
      window.innerWidth <= 760 || window.matchMedia("(hover: none)").matches;

    if (prefersReducedMotion || isTouchOrMobile) {
      handleClose();
      return;
    }

    const frameEl = previewFrameRef.current;
    if (!frameEl) {
      handleClose();
      return;
    }

    event.preventDefault();
    const rect = frameEl.getBoundingClientRect();
    const width = frameEl.offsetWidth || rect.width;
    const height = frameEl.offsetHeight || rect.height;
    const centerX = rect.left + rect.width / 2;

    const imgRatio = project.imageWidth / project.imageHeight;
    const boxRatio = width / height;
    const renderedWidth = boxRatio < imgRatio ? height * imgRatio : width;
    const renderedHeight = renderedWidth / imgRatio;
    const fromRect = project.fullBleedPreview
      ? {
          left: rect.left + (width - renderedWidth) * FULL_BLEED_FOCAL_X,
          top: rect.top + (height - renderedHeight) * FULL_BLEED_FOCAL_Y,
          width: renderedWidth,
          height: renderedHeight,
        }
      : {
          left: centerX - width / 2,
          top: rect.top,
          width,
          height,
        };

    setLastPreviewId(project.id);
    startTransition({
      projectId: project.id,
      href: project.href,
      source: "panel",
      fromRect,
      imageSrc: project.imageSrc,
      imageAlt: project.imageAlt,
      imageWidth: project.imageWidth,
      imageHeight: project.imageHeight,
    });

    setActiveId(null);
    onClose();

    if (pathname !== project.href) {
      router.push(project.href, { scroll: false });
    }
  };

  return (
    <>
      {/* Full-viewport hover preview behind header & panel; stays pinned during click handoff */}
      <div
        className={`project-preview-stage${isPreviewVisible ? " is-visible" : ""}${
          isHandoffHold ? " is-handoff-hold" : ""
        }${isHandoffCut ? " is-handoff-cut" : ""}${isFullBleed ? " is-full-bleed" : ""}`}
        aria-hidden="true"
      >
        <div className={`project-preview-canvas${isFullBleed ? " is-full-bleed" : ""}`}>
          <figure
            ref={previewFrameRef}
            className={`project-preview-frame${isFullBleed ? " is-full-bleed" : ""}`}
          >
            <Image
              src={previewProject.imageSrc}
              alt={previewProject.imageAlt}
              width={previewProject.imageWidth}
              height={previewProject.imageHeight}
              quality={95}
              loading="eager"
              sizes={
                isFullBleed
                  ? "100vw"
                  : "(max-width: 760px) calc(100vw - 40px), (max-width: 1550px) 76vw, calc(118vw - 650px)"
              }
              className={`project-preview-img${
                isFullBleed
                  ? " is-full-bleed"
                  : previewProject.id === "sharevel"
                    ? " is-artwork"
                    : ""
              }`}
            />
          </figure>
        </div>
      </div>

      {/* Transparent click-outside catcher (keeps underlying page at 100% opacity) */}
      <div
        className={`project-panel-backdrop${open ? " is-open" : ""}`}
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Right-hand fully opaque dark rounded project panel */}
      <aside
        id="project-panel"
        className={`project-panel-drawer${open ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        aria-labelledby="project-panel-heading"
        tabIndex={-1}
      >
        <div className="project-panel-header">
          <span id="project-panel-heading" className="project-panel-eyebrow">
            Projects
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            className="project-panel-close"
            onClick={handleClose}
            aria-label="Close projects panel"
            tabIndex={open ? 0 : -1}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3.25 3.25L12.75 12.75M12.75 3.25L3.25 12.75"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <nav className="project-panel-nav" aria-label="Projects">
          <ul className="project-panel-list">
            {PROJECTS.map((project) => {
              const isActive = visibleActiveId === project.id;
              return (
                <li key={project.id} className="project-panel-list-item">
                  <Link
                    href={project.href}
                    prefetch
                    className={`project-panel-item${isActive ? " is-active" : ""}`}
                    tabIndex={open ? 0 : -1}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== "touch") {
                        activatePreview(project.id);
                      }
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType !== "touch") {
                        setActiveId(null);
                      }
                    }}
                    onFocus={() => activatePreview(project.id)}
                    onBlur={() => setActiveId(null)}
                    onClick={(event) => handleProjectClick(event, project)}
                  >
                    <span className="project-panel-item-copy">
                      <span className="project-panel-item-title">{project.title}</span>
                      <span className="project-panel-item-subtitle">{project.subtitle}</span>
                    </span>
                    <span className="project-panel-item-arrow" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}
