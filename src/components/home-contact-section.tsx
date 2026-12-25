type ContactIconKind = "gmail" | "github" | "linkedin";

const contactChannels: Array<{
  label: string;
  value: string;
  href: string;
  external: boolean;
  icon: ContactIconKind;
}> = [
  {
    label: "Email",
    value: "nimsnavodya@gmail.com",
    href: "mailto:nimsnavodya@gmail.com",
    external: false,
    icon: "gmail",
  },
  {
    label: "GitHub",
    value: "github.com/nimsnavodya",
    href: "https://github.com/nimsnavodya",
    external: true,
    icon: "github",
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/nimsnavodya",
    href: "https://www.linkedin.com/in/nimsnavodya/",
    external: true,
    icon: "linkedin",
  },
];

const resumeLinks = [
  {
    label: "Mobile & software CV",
    href: "/resumes/Nimsara-Weerasinghe-Mobile-Software-CV.pdf",
    filename: "Nimsara-Weerasinghe-Mobile-Software-CV.pdf",
  },
  {
    label: "Data engineering CV",
    href: "/resumes/Nimsara-Weerasinghe-Data-Engineering-CV.pdf",
    filename: "Nimsara-Weerasinghe-Data-Engineering-CV.pdf",
  },
];

function ContactBrandIcon({ kind }: { kind: ContactIconKind }) {
  if (kind === "gmail") {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M2 8.72L6.5 12.1V20H3.6C2.72 20 2 19.28 2 18.4V8.72Z" fill="#4285F4" />
        <path d="M22 8.72L17.5 12.1V20H20.4C21.28 20 22 19.28 22 18.4V8.72Z" fill="#34A853" />
        <path d="M6.5 5.25L12 9.38L17.5 5.25V12.1L12 16.23L6.5 12.1V5.25Z" fill="#EA4335" />
        <path d="M2 6.6C2 4.65 4.22 3.54 5.78 4.71L6.5 5.25V12.1L2 8.72V6.6Z" fill="#C5221F" />
        <path d="M22 6.6C22 4.65 19.78 3.54 18.22 4.71L17.5 5.25V12.1L22 8.72V6.6Z" fill="#FBBC05" />
      </svg>
    );
  }

  if (kind === "github") {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="#181b17" aria-hidden="true">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
      </svg>
    );
  }

  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  );
}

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

        <div className="home-contact-cards" role="list">
          {contactChannels.map((channel) => (
            <a
              key={channel.label}
              className="home-contact-card"
              role="listitem"
              href={channel.href}
              {...(channel.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : undefined)}
            >
              <span className="home-contact-card-icon" aria-hidden="true">
                <ContactBrandIcon kind={channel.icon} />
              </span>
              <span className="home-contact-card-copy">
                <span className="home-contact-label">{channel.label}</span>
                <span className="home-contact-card-value">{channel.value}</span>
              </span>
            </a>
          ))}
        </div>

        <div className="home-contact-resumes">
          <span className="home-contact-label">CVs</span>
          <div className="home-contact-resume-links">
            {resumeLinks.map((resume) => (
              <a
                key={resume.href}
                className="home-contact-resume-pill"
                href={resume.href}
                download={resume.filename}
              >
                <span>{resume.label}</span>
                <span className="home-contact-resume-pdf" aria-hidden="true">
                  <DownloadIcon />
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
