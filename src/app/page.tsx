import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { ScrollSplitHeading } from "@/components/scroll-split-heading";

const selected = [
  { number: "01", title: "AuraCare", type: "Flutter · Healthcare", href: "/work#auracare", tone: "lavender" },
  { number: "02", title: "Coconut Farm Management", type: "Web · Data & analytics", href: "/work#coconut-farm", tone: "sage" },
  { number: "03", title: "Celebration Experience", type: "Personal project · In progress", href: "/work#celebration", tone: "peach" },
];

export default function HomePage() {
  return (
    <>
      <section className="hero page-shell">
        <Reveal className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> CIS undergraduate · SUSL</p>
          <ScrollSplitHeading
            as="h1"
            className="hero-title"
            segments={[
              { text: "Thoughtful software," },
              { text: "made with purpose.", accent: true, breakBefore: true },
            ]}
          />
          <p className="hero-intro">
            I’m Nimsara, a Computing and Information Systems undergraduate exploring mobile and web development, data management, and analytics.
          </p>
          <div className="hero-actions">
            <Link className="button button-dark" href="/work">Explore my work <span aria-hidden="true">↗</span></Link>
            <Link className="text-link" href="/about">A little about me <span aria-hidden="true">→</span></Link>
          </div>
        </Reveal>
        <Reveal className="hero-art" delay={0.12} aria-hidden="true">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-sun" />
          <span className="art-label label-top">curiosity</span>
          <span className="art-label label-bottom">in progress, always</span>
          <span className="art-cross cross-one">✳</span>
          <span className="art-cross cross-two">✳</span>
        </Reveal>
      </section>

      <section className="selected-section section-shell">
        <Reveal className="section-heading">
          <div><p className="eyebrow">A few things I’ve been making</p><ScrollSplitHeading as="h2" segments={[{ text: "Selected work" }]} /></div>
          <Link className="text-link" href="/work">All projects <span aria-hidden="true">→</span></Link>
        </Reveal>
        <div className="project-list compact-list">
          {selected.map((project, index) => (
            <Reveal key={project.number} delay={index * 0.06}>
              <Link className="project-row" href={project.href}>
                <span className="project-number">{project.number}</span>
                <span className={`project-swatch ${project.tone}`} aria-hidden="true"><span>{project.number}</span></span>
                <span className="project-row-copy"><strong>{project.title}</strong><small>{project.type}</small></span>
                <span className="row-arrow" aria-hidden="true">↗</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="home-note section-shell">
        <Reveal className="note-card">
          <p className="eyebrow">What I’m drawn to</p>
          <p className="note-statement">Useful products. Clear data. <em>Good engineering.</em></p>
          <Link className="text-link" href="/about">More about my interests <span aria-hidden="true">→</span></Link>
        </Reveal>
      </section>
    </>
  );
}
