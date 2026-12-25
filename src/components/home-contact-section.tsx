const contactChannels = [
  {
    label: "Email",
    value: "nimsnavodya@gmail.com",
    href: "mailto:nimsnavodya@gmail.com",
    external: false,
  },
  {
    label: "GitHub",
    value: "github.com/nimsnavodya",
    href: "https://github.com/nimsnavodya",
    external: true,
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/nimsnavodya",
    href: "https://www.linkedin.com/in/nimsnavodya/",
    external: true,
  },
];

const resumeLinks = [
  {
    label: "Mobile & software CV",
    href: "/resumes/Nimsara-Weerasinghe-Mobile-Software-CV.pdf",
  },
  {
    label: "Data engineering CV",
    href: "/resumes/Nimsara-Weerasinghe-Data-Engineering-CV.pdf",
  },
];

export function HomeContactSection() {
  return (
    <section
      id="contact"
      className="home-contact-section"
      aria-labelledby="home-contact-heading"
    >
      <div className="home-contact-inner">
        <div className="home-contact-header">
          <h2 id="home-contact-heading" className="home-contact-title">
            Contact
          </h2>
          <p className="home-contact-lead">
            Open to internship opportunities, collaborations, and conversations around software,
            mobile apps, and data.
          </p>
        </div>

        <ul className="home-contact-list">
          {contactChannels.map((channel) => (
            <li key={channel.label} className="home-contact-row">
              <a
                className="home-contact-link"
                href={channel.href}
                {...(channel.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : undefined)}
              >
                <span className="home-contact-label">{channel.label}</span>
                <span className="home-contact-value">{channel.value}</span>
                <span className="home-contact-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="home-contact-resumes">
          <span className="home-contact-label">Résumés</span>
          <div className="home-contact-resume-links">
            {resumeLinks.map((resume) => (
              <a
                key={resume.href}
                className="home-contact-resume-pill"
                href={resume.href}
                download
              >
                {resume.label}
                <span aria-hidden="true">↓</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
