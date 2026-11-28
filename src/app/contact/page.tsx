import type { Metadata } from "next";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="page-shell inner-page contact-page">
      <Reveal className="contact-card">
        <p className="eyebrow">Contact</p>
        <h1>Let’s start<br /><span>a conversation.</span></h1>
        <p>Contact links have not been added yet. This page is ready for the public email or profile links you choose to share.</p>
        <span className="contact-ornament" aria-hidden="true">↗</span>
      </Reveal>
    </div>
  );
}
