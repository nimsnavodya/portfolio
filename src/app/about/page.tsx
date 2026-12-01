import type { Metadata } from "next";
import { Reveal } from "@/components/reveal";
import { ScrollSplitHeading } from "@/components/scroll-split-heading";

export const metadata: Metadata = { title: "About" };

const skillGroups = [
  { title: "Mobile", skills: ["Flutter", "Dart", "React Native", "Android Studio"] },
  { title: "Web", skills: ["Next.js", "Tailwind CSS"] },
  { title: "Data & media", skills: ["MongoDB", "SQL · basic", "Cloudinary"] },
  { title: "Tools & platforms", skills: ["Git", "GitHub", "Docker", "Google Cloud Platform"] },
];

export default function AboutPage() {
  return (
    <div className="page-shell inner-page about-page">
      <Reveal className="page-intro">
        <p className="eyebrow">A little context</p>
        <ScrollSplitHeading as="h1" segments={[{ text: "Learning by" }, { text: "building things.", accent: true, breakBefore: true }]} />
        <p>I’m a Computing and Information Systems undergraduate at Sabaragamuwa University of Sri Lanka. Through collaborative and personal projects, I’ve explored mobile and web development, data management, and analytics.</p>
      </Reveal>
      <section className="about-columns">
        <Reveal className="about-story">
          <p className="eyebrow">My direction</p>
          <ScrollSplitHeading as="h2" segments={[{ text: "Curious about how useful software comes together." }]} />
          <p>I’m interested in building useful software and continuing to develop in data engineering, Flutter development, and software engineering.</p>
          <div className="education-card"><span className="detail-label">Education</span><strong>B.Sc. in Computing and Information Systems</strong><span>Sabaragamuwa University of Sri Lanka · 2024—present</span></div>
        </Reveal>
        <Reveal className="skills-panel" delay={0.08}>
          <p className="eyebrow">Technologies & tools</p>
          {skillGroups.map((group) => (
            <div className="skill-group" key={group.title}>
              <h3>{group.title}</h3>
              <div className="tech-tags">{group.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
            </div>
          ))}
          <p className="skills-note">Listed from project and learning experience shared; proficiency levels are not stated.</p>
        </Reveal>
      </section>
      <section className="experience-section">
        <Reveal className="section-heading"><div><p className="eyebrow">Beyond the projects</p><ScrollSplitHeading as="h2" segments={[{ text: "Community & learning" }]} /></div></Reveal>
        <div className="timeline">
          <Reveal className="timeline-item"><span className="timeline-date">2026</span><div><h3>IEEE Student Branch, SUSL</h3><p>Active member</p></div><span className="timeline-mark">↗</span></Reveal>
          <Reveal className="timeline-item"><span className="timeline-date">2026</span><div><h3>Aurelia 2.0 · IEEE WIE Affinity Group</h3><p>Technical team member · Certificate of Appreciation</p></div><span className="timeline-mark">↗</span></Reveal>
          <Reveal className="timeline-item"><span className="timeline-date">Learning</span><div><h3>Certifications & courses</h3><p>Aviatrix Multicloud Network Associate · Gemini Certified Student (K12) · Google Cloud Digital Leader preparation, LinkedIn Learning</p></div><span className="timeline-mark">↗</span></Reveal>
        </div>
      </section>
    </div>
  );
}
