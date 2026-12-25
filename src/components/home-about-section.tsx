"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const skillGroups = [
  {
    label: "Mobile & Web",
    items: ["Flutter", "Dart", "React Native", "Next.js", "Tailwind CSS", "JavaScript"],
  },
  {
    label: "Data & Databases",
    items: ["SQL", "MySQL", "MySQL Workbench", "MongoDB", "Python (Foundational)"],
  },
  {
    label: "Cloud & Workflow",
    items: [
      "Google Cloud (GCP)",
      "Multicloud Networking",
      "Cloudinary",
      "Docker",
      "Git & GitHub",
      "Android Studio",
    ],
  },
];

const projectHighlights = [
  {
    title: "AuraCare",
    href: "/work/auracare",
    description:
      "Capstone Flutter & Dart healthcare app featuring authentication, medical profiles, reminders, emergency support, and AI assistant chat.",
  },
  {
    title: "Sharevel",
    href: "/work/sharevel",
    description:
      "Solo Flutter & Firebase app for group expenses, balances, payment confirmations, and multi-member debt offsets.",
  },
  {
    title: "Coconut Farm Management Platform",
    description:
      "Collaborative Next.js, Tailwind CSS, MongoDB, Cloudinary & Docker platform with QR tree tracking, daily field updates, role-based access, and real-time analytics.",
  },
  {
    title: "Interactive Celebration Experience Platform",
    description:
      "Ongoing personal web project for creating shareable multi-scene digital celebrations with personalized messages, photos, animations, and music.",
  },
];

const campusRoles = [
  {
    role: "Active Member",
    meta: "IEEE Student Branch, SUSL · 2026",
  },
  {
    role: "Program Team Member — IEEE Day 2026 Celebration",
    meta: "IEEE Student Branch, SUSL · 2026",
  },
  {
    role: "Technical Team Member — Aurelia 2.0",
    meta: "IEEE WIE Affinity Group · Certificate of Appreciation",
  },
];

const certifications = [
  {
    title: "Multicloud Network Associate",
    meta: "Aviatrix · 2025",
  },
  {
    title: "Gemini Certified Student (K12)",
    meta: "Google for Education · 2025",
  },
  {
    title: "Google Cloud Digital Leader Cert Prep",
    meta: "LinkedIn Learning · 2025",
  },
  {
    title: "Python & SQL Essential Training",
    meta: "LinkedIn Learning",
  },
];

const languages = ["Sinhala · Native", "English · Proficient"];

export function HomeAboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const id = window.requestAnimationFrame(() => setHasEntered(true));
      return () => window.cancelAnimationFrame(id);
    }

    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="home-bio-about"
      aria-labelledby="home-bio-about-heading"
    >
      <div className={`home-bio-inner${hasEntered ? " is-revealed" : ""}`}>
        <div className="home-bio-editorial-hero">
          <h2
            id="home-bio-about-heading"
            className="home-bio-editorial-title home-bio-animate-heading"
          >
            About
          </h2>
          <p className="home-bio-editorial-statement home-bio-animate-statement">
            Building practical software that solves real-world problems.
          </p>
        </div>

        <div className="home-bio-topic-stack home-bio-animate-columns">
          <section className="home-bio-topic is-intro-topic" aria-labelledby="topic-background">
            <div className="home-bio-intro-layout">
              <div className="home-bio-intro-copy">
                <h3 id="topic-background" className="home-bio-topic-title">
                  Background &amp; Focus
                </h3>
                <p className="home-bio-item-desc">
                  Computing and Information Systems undergraduate at Sabaragamuwa University of Sri
                  Lanka (2024 – Present), based in Colombo. I build user-focused mobile apps and
                  full-stack web platforms while developing strong foundations in SQL, databases,
                  data engineering, and analytics.
                </p>

                <div className="home-bio-edu-inline">
                  <span className="home-bio-sublabel">Education</span>
                  <strong className="home-bio-entry-title">
                    B.Sc. in Computing and Information Systems
                  </strong>
                  <span className="home-bio-entry-meta">
                    Sabaragamuwa University of Sri Lanka · 2024 – Present
                  </span>
                </div>
              </div>

              <figure className="home-bio-topic-portrait">
                <Image
                  src="/images/nimsara-portrait.jpg"
                  alt="Portrait of Nimsara Weerasinghe"
                  width={1440}
                  height={1913}
                  quality={92}
                  sizes="(max-width: 760px) 240px, 260px"
                  className="home-bio-portrait-img"
                />
              </figure>
            </div>
          </section>

          <section className="home-bio-topic" aria-labelledby="topic-skills">
            <h3 id="topic-skills" className="home-bio-topic-title">
              Skills &amp; Technologies
            </h3>
            <div className="home-bio-skill-rows">
              {skillGroups.map((group) => (
                <div key={group.label} className="home-bio-skill-row">
                  <span className="home-bio-sublabel">{group.label}</span>
                  <div className="home-bio-pill-row is-compact">
                    {group.items.map((item) => (
                      <span key={item} className="home-bio-pill">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="home-bio-topic" aria-labelledby="topic-projects">
            <h3 id="topic-projects" className="home-bio-topic-title">
              Projects
            </h3>
            <ul className="home-bio-list">
              {projectHighlights.map((project) => (
                <li key={project.title} className="home-bio-list-item">
                  <strong className="home-bio-item-title">
                    {project.href ? (
                      <Link href={project.href} className="home-bio-item-link">
                        {project.title}
                      </Link>
                    ) : (
                      project.title
                    )}
                  </strong>
                  <p className="home-bio-item-desc">{project.description}</p>
                </li>
              ))}
            </ul>
            <div className="home-bio-pill-row" aria-label="Featured project links">
              <Link href="/work/auracare" className="home-bio-pill is-link">
                AuraCare
              </Link>
              <Link href="/work/sharevel" className="home-bio-pill is-link">
                Sharevel
              </Link>
            </div>
          </section>

          <section className="home-bio-topic" aria-labelledby="topic-campus">
            <h3 id="topic-campus" className="home-bio-topic-title">
              Campus &amp; Community
            </h3>
            <ul className="home-bio-entry-list">
              {campusRoles.map((item) => (
                <li key={item.role} className="home-bio-entry-item">
                  <strong className="home-bio-entry-title">{item.role}</strong>
                  <span className="home-bio-entry-meta">{item.meta}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="home-bio-topic" aria-labelledby="topic-work">
            <h3 id="topic-work" className="home-bio-topic-title">
              Work Experience
            </h3>
            <div className="home-bio-work-entry">
              <strong className="home-bio-entry-title">Pharmacy Assistant</strong>
              <span className="home-bio-entry-meta">
                Cargills Food City · Full-time, 3 months
              </span>
              <p className="home-bio-item-desc">
                Assisted with customer inquiries and supported daily pharmacy operations.
              </p>
            </div>
          </section>

          <section className="home-bio-topic" aria-labelledby="topic-certifications">
            <h3 id="topic-certifications" className="home-bio-topic-title">
              Certifications
            </h3>
            <ul className="home-bio-entry-list">
              {certifications.map((cert) => (
                <li key={cert.title} className="home-bio-entry-item">
                  <strong className="home-bio-entry-title">{cert.title}</strong>
                  <span className="home-bio-entry-meta">{cert.meta}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="home-bio-topic" aria-labelledby="topic-languages">
            <h3 id="topic-languages" className="home-bio-topic-title">
              Languages
            </h3>
            <div className="home-bio-pill-row is-compact" aria-label="Languages">
              {languages.map((lang) => (
                <span key={lang} className="home-bio-pill">
                  {lang}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
