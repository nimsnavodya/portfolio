import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: {
    default: "Nimsara Weerasinghe — Computing & Information Systems",
    template: "%s — Nimsara Weerasinghe",
  },
  description:
    "The portfolio of Nimsara Weerasinghe, a Computing and Information Systems undergraduate at Sabaragamuwa University of Sri Lanka.",
};

export default function RootLayout({}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <SiteHeader />
        <main className="scroll-test-space" aria-label="Empty scroll test area" />
      </body>
    </html>
  );
}
