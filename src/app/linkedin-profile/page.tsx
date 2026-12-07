import Link from "next/link";
import { LinkedInProfileScreen } from "@/components/linkedin-profile-screen";

export const metadata = {
  title: "LinkedIn Profile Preview — Nimsara Weerasinghe",
  description: "A coded preview of Nimsara Weerasinghe's LinkedIn profile.",
};

export default function LinkedInProfilePage() {
  return (
    <main className="linkedin-profile-page">
      <div className="linkedin-profile-page-actions">
        <Link href="/">← Back to portfolio</Link>
        <a href="https://www.linkedin.com/in/nimsnavodya/" target="_blank" rel="noreferrer">
          Open LinkedIn ↗
        </a>
      </div>
      <div className="linkedin-profile-full-preview" aria-label="LinkedIn profile preview">
        <LinkedInProfileScreen />
      </div>
    </main>
  );
}
