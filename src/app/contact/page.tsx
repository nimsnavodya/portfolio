import type { Metadata } from "next";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="page-shell inner-page contact-page">
      <Reveal className="contact-card">
        <p className="eyebrow">Contact</p>
        <h1>Let’s start<br /><span>a conversation.</span></h1>
        <p>Thanks for taking a look at my work. You can find me on LinkedIn or explore my code on GitHub.</p>
        <div className="contact-links">
          <a className="text-link" href="https://www.linkedin.com/in/nimsnavodya/" target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
          <a className="text-link" href="https://github.com/nimsnavodya" target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
        </div>
        <span className="contact-ornament" aria-hidden="true">↗</span>
      </Reveal>
    </div>
  );
}
