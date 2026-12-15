import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AuraCare",
  description: "AuraCare — a collaborative Flutter healthcare mobile application.",
};

const keyFeatures = [
  {
    number: "01",
    title: "Health dashboard",
    description:
      "Home overview with a personalized greeting, reminder completion status, report uploads via M vault, and quick access to nearby hospitals.",
  },
  {
    number: "02",
    title: "Doctor directory",
    description: "Dedicated directory to browse and locate doctors within the app.",
  },
  {
    number: "03",
    title: "Reminders",
    description: "Reminder tracking and status updates to help users stay on schedule.",
  },
  {
    number: "04",
    title: "Aura assistant chat",
    description: "Built-in \u201cAsk Aura\u201d chat interface for health-related assistance.",
  },
  {
    number: "05",
    title: "Emergency SOS",
    description: "Prominent quick-access Emergency SOS button positioned directly on the dashboard.",
  },
];

export default function AuraCarePage() {
  return (
    <article className="project-case-page">
      <div className="project-case-inner">
        <header className="project-case-hero">
          <figure className="project-case-media">
            <Image
              src="/images/auracare-hero.webp"
              alt="AuraCare healthcare mobile application home dashboard displaying Hello, Nimsara!, reminder status, quick actions, and Emergency SOS"
              width={1672}
              height={941}
              quality={85}
              preload
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1024px) 80vw, (max-width: 1750px) 64vw, 1120px"
              className="project-case-hero-img"
            />
          </figure>
          <h1 className="project-case-title">AuraCare</h1>
          <p className="project-case-subtitle">Healthcare mobile application</p>
        </header>

        <section className="project-case-overview" aria-labelledby="auracare-overview-heading">
          <p className="eyebrow" id="auracare-overview-heading">
            Overview
          </p>
          <p>
            AuraCare is a collaborative healthcare mobile application built with Flutter and Dart to help people manage
            health-related information and access care tools in one place. Its interface brings together a central
            health dashboard with personalized status greetings, report uploads through M vault, nearby hospital access,
            a doctor directory, health reminders, the Ask Aura assistant chat, and Emergency SOS.
          </p>
        </section>

        <section className="project-case-meta" aria-label="Project details">
          <div className="project-case-meta-item">
            <span className="detail-label">Role</span>
            <p>Collaborative project</p>
          </div>
          <div className="project-case-meta-item">
            <span className="detail-label">Technologies</span>
            <p>Flutter · Dart</p>
          </div>
          <div className="project-case-meta-item">
            <span className="detail-label">Key features</span>
            <p>Health dashboard, Doctor directory, Reminders, Aura assistant chat, Emergency SOS</p>
          </div>
        </section>

        <section className="project-case-features" aria-labelledby="auracare-features-heading">
          <p className="eyebrow" id="auracare-features-heading">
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

        <nav className="project-case-nav" aria-label="Project navigation">
          <Link className="text-link" href="/work">
            <span aria-hidden="true">←</span> Back to work
          </Link>
          <a
            className="text-link"
            href="https://github.com/nimsnavodya/AuraCare-App"
            target="_blank"
            rel="noreferrer"
          >
            View AuraCare repository <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </div>
    </article>
  );
}
