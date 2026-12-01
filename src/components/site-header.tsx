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

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [controlsHidden, setControlsHidden] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDifference = currentScrollY - lastScrollY;

      if (currentScrollY <= 0) {
        setControlsHidden(false);
      } else if (scrollDifference > 1) {
        setControlsHidden(true);
        setOpen(false);
      } else if (scrollDifference < -1) {
        setControlsHidden(false);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className={`wordmark${controlsHidden ? " is-scrolled" : ""}`} href="/" onClick={() => setOpen(false)} aria-label="Nimsara Weerasinghe — home">
          <span>Nimsara Weerasinghe</span>
        </Link>
        <Link className={`project-button${controlsHidden ? " is-hidden" : ""}`} href="/work">Project</Link>
        <button
          className={`menu-toggle${open ? " is-open" : ""}${controlsHidden ? " is-hidden" : ""}`}
          type="button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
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
