"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ProjectPanel } from "@/components/project-panel";

const links = [
  { href: "/", label: "Home" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const TOP_ICON_THRESHOLD = 200;
const SCROLL_DIRECTION_THRESHOLD = 6;

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [controlsHidden, setControlsHidden] = useState(false);
  const [menuAsLabel, setMenuAsLabel] = useState(false);
  const projectButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeProjects = useCallback(() => setProjectsOpen(false), []);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let pendingScrollDelta = 0;
    const initiallyAtTop = lastScrollY <= 2;
    setControlsHidden(!initiallyAtTop);
    setMenuAsLabel(!initiallyAtTop);
    let controlsAreHidden = !initiallyAtTop;
    let switchTimer: number | undefined;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDifference = currentScrollY - lastScrollY;
      const isAtTop = currentScrollY <= 2;

      if (isAtTop) {
        pendingScrollDelta = 0;
        if (switchTimer !== undefined) window.clearTimeout(switchTimer);
        switchTimer = undefined;
        controlsAreHidden = false;
        setControlsHidden(false);
        setMenuAsLabel(false);
      } else {
        pendingScrollDelta += scrollDifference;
        if (Math.abs(pendingScrollDelta) < SCROLL_DIRECTION_THRESHOLD) {
          lastScrollY = currentScrollY;
          return;
        }

        const scrollingDown = pendingScrollDelta > 0;
        pendingScrollDelta = 0;

        if (scrollingDown) {
          setControlsHidden(true);
          setOpen(false);
          if (!controlsAreHidden) {
            controlsAreHidden = true;
            switchTimer = window.setTimeout(() => setMenuAsLabel(true), 500);
          }
        } else {
          if (switchTimer !== undefined) window.clearTimeout(switchTimer);
          switchTimer = undefined;
          controlsAreHidden = false;
          setMenuAsLabel(currentScrollY > TOP_ICON_THRESHOLD);
          setControlsHidden(false);
        }
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (switchTimer !== undefined) window.clearTimeout(switchTimer);
    };
  }, []);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link
            className={`wordmark${controlsHidden ? " is-scrolled" : ""}`}
            href="/"
            onClick={() => {
              setOpen(false);
              setProjectsOpen(false);
            }}
            aria-label="Nimsara Weerasinghe — home"
          >
            <span>Nimsara Weerasinghe</span>
          </Link>
          <button
            ref={projectButtonRef}
            type="button"
            className={`project-button${controlsHidden ? " is-hidden" : ""}${projectsOpen ? " is-panel-open" : ""}`}
            aria-expanded={projectsOpen}
            aria-controls="project-panel"
            aria-haspopup="dialog"
            onClick={() => {
              setOpen(false);
              setProjectsOpen((value) => !value);
            }}
          >
            <span className="project-button-label">Project</span>
            <span className="project-button-arrow" aria-hidden="true">
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path
                  d="M2.25 6.5H10.5M10.5 6.5L7 3M10.5 6.5L7 10"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>
          <button
            className={`menu-toggle${open ? " is-open" : ""}${menuAsLabel ? " is-scrolled" : " is-at-top"}${controlsHidden ? " is-hidden" : ""}`}
            type="button"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="primary-navigation"
            onClick={() => {
              setProjectsOpen(false);
              setOpen((value) => !value);
            }}
          >
            <span className="menu-toggle-icon" aria-hidden="true"><span /><span /><span /></span>
            <span className="menu-toggle-label" aria-hidden="true">MENU</span>
          </button>
          <nav id="primary-navigation" className={`main-nav${open ? " is-open" : ""}`} aria-label="Main navigation">
            {links.map(({ href, label }) => {
              const active = pathname === href || (href !== "/" && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  className={`nav-link${active ? " active" : ""}`}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <ProjectPanel open={projectsOpen} onClose={closeProjects} triggerRef={projectButtonRef} />
    </>
  );
}
