import Image from "next/image";
import Link from "next/link";

function SchoolEmblem() {
  return (
    <div className="linkedin-school-emblem" aria-label="Sabaragamuwa University of Sri Lanka">
      <span>S</span>
      <small>SUSL</small>
    </div>
  );
}

function ProjectRepository({
  repository,
  subtitle,
  href,
  accent,
}: {
  repository: string;
  subtitle: string;
  href: string;
  accent: string;
}) {
  return (
    <a className="linkedin-repository" href={href} target="_blank" rel="noreferrer">
      <div className="linkedin-repository-preview">
        <div className="linkedin-repository-title">
          <span>nimsnavodya/</span>
          <strong>{repository}</strong>
        </div>
        <Image
          className="linkedin-repository-avatar"
          src="/images/linkedin-profile/profile-photo.png"
          alt=""
          width={80}
          height={80}
        />
        <div className="linkedin-repository-stats" aria-label="Repository activity">
          <span>♧ <b>0</b><small>Contributors</small></span>
          <span>⊙ <b>0</b><small>Issues</small></span>
          <span>☆ <b>0</b><small>Stars</small></span>
          <span>⑂ <b>0</b><small>Forks</small></span>
          <span className="linkedin-github-mark" aria-hidden="true">●</span>
        </div>
        <span className="linkedin-repository-accent" style={{ backgroundColor: accent }} />
      </div>
      <h4>{subtitle}</h4>
      <p className="linkedin-project-description">
        {repository === "AuraCare-App"
          ? "Developed as part of an academic capstone project."
          : "Collaborated on developing a full-stack farm management platform."}
        <span> more</span>
      </p>
      <p className="linkedin-project-skills">◇ {repository === "AuraCare-App" ? "Flutter, Dart and +3 skills" : "MongoDB, Next.js and +2 skills"}</p>
      <p className="linkedin-associated"><SchoolEmblem /> Associated with Sabaragamuwa University of Sri Lanka</p>
    </a>
  );
}

export function LinkedInBottomNavigation({ className = "" }: { className?: string }) {
  return (
    <nav className={`linkedin-bottom-nav ${className}`} aria-label="LinkedIn navigation">
      <span aria-label="Home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z" /></svg></span>
      <span aria-label="My Network"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1zM17 5a3 3 0 0 1 0 6m1 3a5 5 0 0 1 3 5v1h-3" /></svg></span>
      <span aria-label="Post"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M12 8v8M8 12h8" /></svg></span>
      <span aria-label="Notifications"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg></span>
      <span aria-label="Jobs"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2" /></svg></span>
    </nav>
  );
}

export function LinkedInProfileScreen({ showBottomNavigation = true }: { showBottomNavigation?: boolean }) {
  return (
    <div className={`linkedin-profile-ui${showBottomNavigation ? "" : " is-embedded"}`}>
      <section className="linkedin-overview-card" aria-label="Profile overview">
        <div className="linkedin-profile-banner">
          <Image
            src="/images/linkedin-profile/profile-banner.jpg"
            alt="Nimsara's profile banner with a sunset over mountains and computing interests"
            width={1400}
            height={350}
            priority
          />
        </div>
        <div className="linkedin-profile-avatar-wrap">
          <Image
            className="linkedin-profile-avatar"
            src="/images/linkedin-profile/profile-photo.png"
            alt="Nimsara Weerasinghe"
            width={256}
            height={256}
            priority
          />
        </div>
        <div className="linkedin-profile-overview-copy">
          <div className="linkedin-name-line">
            <Link href="/linkedin-profile"><strong>Nimsara Weerasinghe</strong> <span>· 1st</span></Link>
            <button type="button" aria-label="Notifications"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg></button>
          </div>
          <p className="linkedin-headline">Computing and Information Systems Undergraduate | Aspiring Data Engineer | Data Analytics | SQL | MongoDB | Cloud Technologies</p>
          <p className="linkedin-location">Sabaragamuwa University of Sri Lanka<br />Kaduwela, Western Province, Sri Lanka · <a href="https://www.linkedin.com/in/nimsnavodya/" target="_blank" rel="noreferrer">Contact info</a></p>
          <a className="linkedin-connections" href="https://www.linkedin.com/in/nimsnavodya/" target="_blank" rel="noreferrer">290 connections</a>
          <p className="linkedin-mutuals"><span className="linkedin-mutual-avatars">●●</span> <b>Dimindi, Isuri</b> and 246 other mutual connections</p>
          <div className="linkedin-profile-actions">
            <a href="https://www.linkedin.com/in/nimsnavodya/" target="_blank" rel="noreferrer"><span aria-hidden="true">➤</span> Message</a>
            <button type="button" aria-label="More profile actions">···</button>
          </div>
        </div>
      </section>

      <section className="linkedin-panel linkedin-highlights">
        <h2>Highlights</h2>
        <div className="linkedin-highlight-row">
          <SchoolEmblem />
          <div><strong>You both study at Sabaragamuwa University of Sri Lanka</strong><button type="button">Message</button></div>
        </div>
      </section>

      <section className="linkedin-panel linkedin-about">
        <h2>About</h2>
          <p>I am an undergraduate student pursuing a B.Sc. in Computing and Information Systems at Sabaragamuwa University of Sri Lanka, with a strong interest in… <span>more</span></p>
        <div className="linkedin-top-skills">
          <span className="linkedin-skill-gem" aria-hidden="true">◇</span>
          <div><strong>Top skills</strong><p>SQL · MongoDB · Database Management System (DBMS) · Data Analytics · Cloud Computing</p></div>
          <span className="linkedin-skill-arrow" aria-hidden="true">→</span>
        </div>
      </section>

      <section className="linkedin-panel linkedin-education">
        <h2>Education</h2>
        <div className="linkedin-education-entry">
          <SchoolEmblem />
          <div>
            <div className="linkedin-education-title"><strong>Sabaragamuwa University of Sri Lanka</strong><span>Present</span></div>
            <p>BSc. Honours Degree in Computing &amp; Information Systems</p>
            <p className="linkedin-muted">Jul 2024 – Present</p>
            <p className="linkedin-education-description">Undergraduate student focusing on Computing and Information Systems… more</p>
          </div>
        </div>
      </section>

      <section className="linkedin-panel linkedin-projects">
        <h2>Projects (2)</h2>
        <ProjectRepository
          repository="AuraCare-App"
          subtitle="AuraCare – Healthcare Mobile Application"
          href="https://github.com/nimsnavodya/AuraCare-App"
          accent="#12b5a5"
        />
        <ProjectRepository
          repository="coconut-farm-application"
          subtitle="Coconut Farm Management Platform"
          href="https://github.com/nimsnavodya/coconut-farm-application"
          accent="#e6d951"
        />
      </section>

      {showBottomNavigation && <LinkedInBottomNavigation />}
    </div>
  );
}
