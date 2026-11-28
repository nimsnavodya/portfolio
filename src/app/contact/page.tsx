import type { Metadata } from "next";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="page-shell inner-page contact-page">
      <Reveal className="contact-card">
        <p className="eyebrow">Contact</p>
        <h1>Let’s start<br /><span>a conversation.</span></h1>
        <p>Thanks for taking a look at my work. I’m keeping my contact details private for now, and will share a way to connect here when I’m ready.</p>
        <span className="contact-ornament" aria-hidden="true">↗</span>
      </Reveal>
    </div>
  );
}
