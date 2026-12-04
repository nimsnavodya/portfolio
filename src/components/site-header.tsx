"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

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
  const [controlsHidden, setControlsHidden] = useState(false);
  const [menuAsLabel, setMenuAsLabel] = useState(false);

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
    <header className="site-header">
      <div className="header-inner">
        <Link className={`wordmark${controlsHidden ? " is-scrolled" : ""}`} href="/" onClick={() => setOpen(false)} aria-label="Nimsara Weerasinghe — home">
          <span>Nimsara Weerasinghe</span>
        </Link>
        <Link className={`project-button${controlsHidden ? " is-hidden" : ""}`} href="/work">Project</Link>
        <button
          className={`menu-toggle${open ? " is-open" : ""}${menuAsLabel ? " is-scrolled" : " is-at-top"}${controlsHidden ? " is-hidden" : ""}`}
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen((value) => !value)}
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
  );
}
