"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useProjectTransition } from "@/components/project-transition-context";
import { FEATURED_PANEL_PROJECTS, type FeaturedPanelProject } from "@/data/projects";

type PreviewImgStyle = CSSProperties & {
  "--preview-focal-x"?: string;
  "--preview-focal-y"?: string;
};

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
  const [lastPreviewId, setLastPreviewId] = useState<string>(FEATURED_PANEL_PROJECTS[0]?.id ?? "");
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previewFrameRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const visibleActiveId = open ? activeId : null;
  const isPanelTransition = transition?.source === "panel";
  const isHandoffHold = isPanelTransition && transition.phase === "navigating";
  const isHandoffCut = isPanelTransition && transition.phase === "animating" && !open;
  const resolvedPreviewId =
    (isHandoffHold ? transition.projectId : null) ?? visibleActiveId ?? lastPreviewId;
  const previewProject =
    FEATURED_PANEL_PROJECTS.find((p) => p.id === resolvedPreviewId) ?? FEATURED_PANEL_PROJECTS[0];
  const isFullBleed = Boolean(previewProject.fullBleedPreview);
  const isPreviewVisible = isHandoffHold || (open && visibleActiveId !== null && !isHandoffCut);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      window.dispatchEvent(new CustomEvent("portfolio:phone-popout-close", { detail: { immediate: false } }));
      for (const project of FEATURED_PANEL_PROJECTS) {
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

  const handleProjectClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    project: FeaturedPanelProject,
  ) => {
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
    const focalX = project.fullBleedFocalX ?? 0.5;
    const focalY = project.fullBleedFocalY ?? 0.5;
    const fromRect = project.fullBleedPreview
      ? {
          left: rect.left + (width - renderedWidth) * focalX,
          top: rect.top + (height - renderedHeight) * focalY,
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
      imageQuality: project.imageQuality,
      isArtwork: project.id === "sharevel" || project.id === "campuspotha",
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
            {(open || isHandoffHold) && (
              <Image
                src={previewProject.imageSrc}
                alt={previewProject.imageAlt}
                width={previewProject.imageWidth}
                height={previewProject.imageHeight}
                quality={previewProject.imageQuality ?? 85}
                loading="eager"
                sizes={
                  isFullBleed
                    ? "100vw"
                    : "(max-width: 760px) calc(100vw - 40px), (max-width: 1550px) 76vw, calc(118vw - 650px)"
                }
                style={
                  isFullBleed
                    ? ({
                        "--preview-focal-x": `${(previewProject.fullBleedFocalX ?? 0.5) * 100}%`,
                        "--preview-focal-y": `${(previewProject.fullBleedFocalY ?? 0.5) * 100}%`,
                      } as PreviewImgStyle)
                    : undefined
                }
                className={`project-preview-img${
                  isFullBleed
                    ? " is-full-bleed"
                    : previewProject.id === "sharevel" || previewProject.id === "campuspotha"
                      ? " is-artwork"
                      : ""
                }`}
              />
            )}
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
        aria-modal={open ? "true" : undefined}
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
            {FEATURED_PANEL_PROJECTS.map((project) => {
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
