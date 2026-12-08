"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const phoneProjects = [
  {
    id: "auracare",
    title: "AuraCare",
    meta: "Mobile · Flutter",
    href: "/work#auracare",
  },
  {
    id: "coconut-farm",
    title: "Coconut Farm",
    meta: "Web · Next.js",
    href: "/work#coconut-farm",
  },
  {
    id: "celebration",
    title: "Celebration",
    meta: "Interactive · Web",
    href: "/work#celebration",
  },
];

const linkedinSkills = [
  "SQL",
  "MongoDB",
  "Flutter",
  "Next.js",
  "Docker",
  "Google Cloud Platform",
];

export function InteractivePhone() {
  const [connected, setConnected] = useState(false);
  const [aboutExpanded, setAboutExpanded] = useState(false);

  return (
    <figure className="phone-device" aria-label="Interactive LinkedIn profile preview on a smartphone">
      <div className="phone-chassis">
        <span className="phone-btn-silent" aria-hidden="true" />
        <span className="phone-btn-vol-up" aria-hidden="true" />
        <span className="phone-btn-vol-down" aria-hidden="true" />
        <span className="phone-btn-power" aria-hidden="true" />

        <div className="phone-screen">
          <div className="phone-notch" aria-hidden="true">
            <span className="phone-camera-lens" />
          </div>

          <div
            className="phone-scroll-area is-linkedin"
            tabIndex={0}
            aria-label="Scrollable LinkedIn profile content"
          >

            <div className="li-profile">
              <div className="li-banner">
                <Image
                  src="/images/linkedin-profile/profile-banner-mobile.jpg"
                  alt="Nimsara Weerasinghe LinkedIn profile banner"
                  width={520}
                  height={130}
                  className="li-banner-img"
                  priority
                />
              </div>

              <div className="li-hero-card">
                <div className="li-avatar-row">
                  <div className="li-avatar">
                    <Image
                      src="/images/linkedin-profile/profile-photo-mobile.jpg"
                      alt="Nimsara Weerasinghe"
                      width={160}
                      height={160}
                      className="li-avatar-img"
                      priority
                    />
                  </div>
                  <span className="li-in-badge" aria-label="LinkedIn">in</span>
                </div>

                <div className="li-name-row">
                  <h2>Nimsara Weerasinghe</h2>
                  <span>· 1st</span>
                </div>

                <p className="li-headline">
                  Computing and Information Systems Undergraduate | Aspiring Data Engineer | Data Analytics | SQL | MongoDB | Cloud Technologies
                </p>

                <p className="li-submeta">
                  Sabaragamuwa University of Sri Lanka
                </p>
                <p className="li-location">
                  Kaduwela, Western Province, Sri Lanka ·{" "}
                  <Link href="/contact" className="li-blue-link">
                    Contact info
                  </Link>
                </p>

                <p className="li-connections">290 connections</p>

                <div className="li-actions">
                  <button
                    type="button"
                    className={`li-btn-primary${connected ? " is-connected" : ""}`}
                    onClick={() => setConnected((prev) => !prev)}
                  >
                    {connected ? "Connected ✓" : "+ Connect"}
                  </button>
                  <Link href="/contact" className="li-btn-secondary">
                    Message
                  </Link>
                  <a
                    href="/resumes/Nimsara-Weerasinghe-Data-Engineering-CV.pdf"
                    target="_blank"
                    rel="noreferrer"
                    className="li-btn-icon"
                    aria-label="Open Data Engineering CV"
                    title="Data Engineering CV"
                  >
                    CV
                  </a>
                </div>
              </div>

              <div className="li-section-card">
                <div className="li-section-head">
                  <h3>About</h3>
                </div>
                <p className="li-body-copy">
                  Computing and Information Systems undergraduate at Sabaragamuwa University of Sri Lanka.{" "}
                  {aboutExpanded
                    ? "Exploring data engineering, Flutter mobile development, Next.js web platforms, and cloud technologies through collaborative and personal builds."
                    : "Exploring data engineering, Flutter, and cloud..."}
                </p>
                <button
                  type="button"
                  className="li-see-more"
                  onClick={() => setAboutExpanded((prev) => !prev)}
                >
                  {aboutExpanded ? "show less" : "...see more"}
                </button>
              </div>

              <div className="li-section-card">
                <div className="li-section-head">
                  <h3>Education</h3>
                  <Link href="/about" className="li-blue-link">
                    Details →
                  </Link>
                </div>
                <div className="li-item-row">
                  <div className="li-org-badge" aria-hidden="true">SU</div>
                  <div className="li-item-copy">
                    <strong>Sabaragamuwa University of Sri Lanka</strong>
                    <span>B.Sc. in Computing &amp; Information Systems</span>
                    <small>2024 — Present</small>
                  </div>
                </div>
              </div>

              <div className="li-section-card">
                <div className="li-section-head">
                  <h3>Projects</h3>
                  <Link href="/work" className="li-blue-link">
                    View all →
                  </Link>
                </div>
                <div className="li-project-list">
                  {phoneProjects.map((project) => (
                    <Link key={project.id} href={project.href} className="li-project-item">
                      <div>
                        <strong>{project.title}</strong>
                        <small>{project.meta}</small>
                      </div>
                      <span aria-hidden="true">↗</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="li-section-card">
                <div className="li-section-head">
                  <h3>Experience &amp; Community</h3>
                </div>
                <div className="li-item-row">
                  <div className="li-org-badge is-ieee" aria-hidden="true">IE</div>
                  <div className="li-item-copy">
                    <strong>IEEE Student Branch, SUSL</strong>
                    <span>Active Member · Technical Team (Aurelia 2.0)</span>
                    <small>2026</small>
                  </div>
                </div>
              </div>

              <div className="li-section-card">
                <div className="li-section-head">
                  <h3>Skills</h3>
                  <Link href="/about" className="li-blue-link">
                    All →
                  </Link>
                </div>
                <div className="li-skill-pills">
                  {linkedinSkills.map((skill) => (
                    <Link key={skill} href="/about" className="li-skill-pill">
                      {skill}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="phone-home-indicator" aria-hidden="true" />
        </div>
      </div>
    </figure>
  );
}
