"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ProjectPanel } from "@/components/project-panel";

const links = [
  { href: "/", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

const TOP_ICON_THRESHOLD = 200;
const SCROLL_DIRECTION_THRESHOLD = 6;

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [controlsHidden, setControlsHidden] = useState(false);
  const [menuAsLabel, setMenuAsLabel] = useState(false);
  const [activeSection, setActiveSection] = useState<"home" | "about" | "contact">("home");
  const projectButtonRef = useRef<HTMLButtonElement | null>(null);
  const pendingSectionRef = useRef<"about" | "contact" | null>(null);
  const closeProjects = useCallback(() => setProjectsOpen(false), []);

  const scrollToHomeSection = useCallback((sectionId: "about" | "contact") => {
    const target = document.getElementById(sectionId);
    if (!target) return false;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const headerHeight =
      sectionId === "contact"
        ? (document.querySelector<HTMLElement>(".site-header")?.getBoundingClientRect().height ?? 0)
        : 0;
    const targetTop = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight);
    window.scrollTo({ top: targetTop, behavior: prefersReduced ? "auto" : "smooth" });
    return true;
  }, []);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let pendingScrollDelta = 0;
    const initiallyAtTop = lastScrollY <= 2;
    let controlsAreHidden = !initiallyAtTop;
    let lastMenuLabel = !initiallyAtTop;
    let lastActive: "home" | "about" | "contact" = "home";
    let switchTimer: number | undefined;
    let scrollRafId = 0;
    const initRaf = window.requestAnimationFrame(() => {
      setControlsHidden(!initiallyAtTop);
      setMenuAsLabel(!initiallyAtTop);
    });

    const syncControlsHidden = (next: boolean) => {
      if (next !== controlsAreHidden) {
        controlsAreHidden = next;
        setControlsHidden(next);
      }
    };

    const syncMenuAsLabel = (next: boolean) => {
      if (next !== lastMenuLabel) {
        lastMenuLabel = next;
        setMenuAsLabel(next);
      }
    };

    const processScroll = () => {
      scrollRafId = 0;
      const currentScrollY = window.scrollY;
      const scrollDifference = currentScrollY - lastScrollY;
      const isAtTop = currentScrollY <= 2;

      if (isAtTop) {
        pendingScrollDelta = 0;
        if (switchTimer !== undefined) window.clearTimeout(switchTimer);
        switchTimer = undefined;
        syncControlsHidden(false);
        syncMenuAsLabel(false);
      } else {
        pendingScrollDelta += scrollDifference;
        if (Math.abs(pendingScrollDelta) < SCROLL_DIRECTION_THRESHOLD) {
          lastScrollY = currentScrollY;
          return;
        }

        const scrollingDown = pendingScrollDelta > 0;
        pendingScrollDelta = 0;

        if (scrollingDown) {
          const wasHidden = controlsAreHidden;
          syncControlsHidden(true);
          setOpen(false);
          if (!wasHidden) {
            switchTimer = window.setTimeout(() => syncMenuAsLabel(true), 500);
          }
        } else {
          if (switchTimer !== undefined) window.clearTimeout(switchTimer);
          switchTimer = undefined;
          syncMenuAsLabel(currentScrollY > TOP_ICON_THRESHOLD);
          syncControlsHidden(false);
        }
      }

      lastScrollY = currentScrollY;
      const contactEl = document.getElementById("contact");
      const aboutEl = document.getElementById("about");
      const thresholdY = window.innerHeight * 0.45;
      const nextActive: "home" | "about" | "contact" =
        contactEl && contactEl.getBoundingClientRect().top <= thresholdY
          ? "contact"
          : aboutEl && aboutEl.getBoundingClientRect().top <= thresholdY
            ? "about"
            : "home";
      if (nextActive !== lastActive) {
        lastActive = nextActive;
        setActiveSection(nextActive);
      }
    };

    const handleScroll = () => {
      if (!scrollRafId) {
        scrollRafId = window.requestAnimationFrame(processScroll);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(initRaf);
      if (scrollRafId) window.cancelAnimationFrame(scrollRafId);
      window.removeEventListener("scroll", handleScroll);
      if (switchTimer !== undefined) window.clearTimeout(switchTimer);
    };
  }, []);

  useEffect(() => {
    if (open && pathname !== "/") {
      router.prefetch("/");
    }
  }, [open, pathname, router]);

  useEffect(() => {
    if (pathname !== "/") return;
    const hashSection =
      window.location.hash === "#contact"
        ? "contact"
        : window.location.hash === "#about"
          ? "about"
          : null;
    const sectionToScroll = pendingSectionRef.current ?? hashSection;
    if (!sectionToScroll) return;
    pendingSectionRef.current = null;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        scrollToHomeSection(sectionToScroll);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [pathname, scrollToHomeSection]);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setOpen(false);
    setProjectsOpen(false);
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    if (href === "/#about" || href === "/#contact") {
      const sectionId = href === "/#contact" ? "contact" : "about";
      event.preventDefault();
      window.dispatchEvent(new CustomEvent("portfolio:phone-popout-close", { detail: { immediate: true } }));
      if (pathname === "/") {
        window.history.replaceState(null, "", href);
        scrollToHomeSection(sectionId);
      } else {
        pendingSectionRef.current = sectionId;
        router.push(href, { scroll: false });
      }
      return;
    }

    if (href === "/" && pathname === "/") {
      event.preventDefault();
      window.history.replaceState(null, "", "/");
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    }
  };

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
              const active =
                href === "/"
                  ? pathname === "/" && activeSection === "home"
                  : href === "/#about"
                    ? pathname === "/" && activeSection === "about"
                    : href === "/#contact"
                      ? pathname === "/" && activeSection === "contact"
                      : pathname === href || pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`nav-link${active ? " active" : ""}`}
                  aria-current={active ? "page" : undefined}
                  onClick={(event) => handleNavClick(event, href)}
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
