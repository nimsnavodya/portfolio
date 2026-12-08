import type { Metadata } from "next";
import { Reveal } from "@/components/reveal";
import { ScrollSplitHeading } from "@/components/scroll-split-heading";

export const metadata: Metadata = { title: "Work" };

const projects = [
  {
    id: "auracare",
    number: "01",
    category: "Mobile · Healthcare",
    title: "AuraCare",
    repository: "https://github.com/nimsnavodya/AuraCare-App",
    repositoryLabel: "View AuraCare project fork",
    description: "A healthcare mobile application focused on helping people manage health-related information and access healthcare features.",
    contribution: "Collaborative project. Specific feature ownership is not listed here.",
    stack: ["Flutter", "Dart"],
    tone: "lavender",
    scope: ["Authentication", "Health information", "Reminders", "Emergency support", "AI chatbot"],
    scopeNote: "Project feature areas; personal implementation details to be confirmed.",
  },
  {
    id: "coconut-farm",
    number: "02",
    category: "Web · Data & analytics",
    title: "Coconut Farm Management Platform",
    repository: "https://github.com/nimsnavodya/coconut-farm-application",
    repositoryLabel: "View project fork",
    description: "A platform designed to support farm operations with QR-based tree tracking, field updates, role-based access, image uploads, and real-time analytics.",
    contribution: "Built collaboratively with a teammate; worked on data management, image uploads, and analytics.",
    stack: ["Next.js", "Tailwind CSS", "MongoDB", "Cloudinary", "Docker"],
    tone: "sage",
    scope: ["QR tree tracking", "Field updates", "Role-based access", "Image uploads", "Analytics"],
    scopeNote: "Platform capabilities; specific individual ownership can be refined.",
  },
  {
    id: "celebration",
    number: "03",
    category: "Personal project · In progress",
    title: "Interactive Celebration Experience Platform",
    description: "An ongoing personal project to create shareable, personalized digital celebrations with messages, photos, music, animations, and interactive scenes.",
    contribution: "Developing the platform and its multi-scene experiences.",
    stack: [],
    tone: "peach",
    scope: ["Personalized messages", "Photos & music", "Animated scenes", "Shareable links"],
    scopeNote: "Planned experience areas described for the project.",
  },
];

export default function WorkPage() {
  return (
    <div className="page-shell inner-page">
      <Reveal className="page-intro">
        <p className="eyebrow">Selected projects · 01—03</p>
        <ScrollSplitHeading as="h1" segments={[{ text: "Work in" }, { text: "the making.", accent: true, breakBefore: true }]} />
        <p>A mix of collaborative builds and personal exploration across mobile, web, and data-focused products.</p>
      </Reveal>
      <div className="work-filter" aria-label="Project areas">
        <span className="filter-label">Areas</span><span>Mobile</span><span>Web</span><span>Data & analytics</span>
      </div>
      <div className="work-projects">
        {projects.map((project, index) => (
          <Reveal key={project.id} id={project.id} className="work-project" delay={index * 0.04}>
            <div className={`project-visual ${project.tone}`} aria-hidden="true">
              <span className="visual-index">PROJECT / {project.number}</span>
              <div className="visual-motif">
                {project.id === "auracare" ? <><span className="motif-ring" /><span className="motif-cross">+</span><span className="motif-pill">care, connected</span></> : null}
                {project.id === "coconut-farm" ? <><span className="motif-grid" /><span className="motif-data">01<br />24<br />08</span><span className="motif-leaf">✳</span></> : null}
                {project.id === "celebration" ? <><span className="motif-spark">✳</span><span className="motif-frame" /><span className="motif-caption">make a moment</span></> : null}
              </div>
              <span className="visual-category">{project.category}</span>
            </div>
            <div className="project-details">
              <p className="eyebrow">{project.number} <span className="eyebrow-divider">/</span> {project.category}</p>
              <ScrollSplitHeading as="h2" segments={[{ text: project.title }]} />
              <p className="project-description">{project.description}</p>
              <div className="detail-block"><span className="detail-label">My involvement</span><p>{project.contribution}</p></div>
              <div className="detail-block"><span className="detail-label">Project areas</span><p>{project.scope.join(" · ")}</p><small>{project.scopeNote}</small></div>
              <div className="tech-tags" aria-label="Technologies">
                {project.stack.length ? project.stack.map((tech) => <span key={tech}>{tech}</span>) : <span>Technology details not listed</span>}
              </div>
              {"repository" in project && project.repository ? (
                <p className="project-repository"><a className="text-link" href={project.repository} target="_blank" rel="noreferrer">{project.repositoryLabel} <span aria-hidden="true">↗</span></a></p>
              ) : null}
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
