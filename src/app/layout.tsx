import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ProjectTransitionProvider } from "@/components/project-transition-context";
import { SiteHeader } from "@/components/site-header";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Nimsara Weerasinghe",
    template: "%s — Nimsara Weerasinghe",
  },
  description:
    "The portfolio of Nimsara Weerasinghe, a Computing and Information Systems undergraduate at Sabaragamuwa University of Sri Lanka.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={inter.variable}>
      <body>
        <ProjectTransitionProvider>
          <SiteHeader />
          <main>{children}</main>
        </ProjectTransitionProvider>
      </body>
    </html>
  );
}
