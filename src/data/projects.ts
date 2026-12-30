// Single source of truth for the projects listed across the portfolio.
// AboutStatsGrid, HomeAboutSection, and ProjectPanel derive their lists and counts from here.

export type ProjectPanelMeta = {
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  imageQuality?: 75 | 85 | 95;
  fullBleedPreview?: boolean;
  fullBleedFocalX?: number;
  fullBleedFocalY?: number;
};

export type PortfolioProject = {
  id: string;
  title: string;
  description: string;
  href?: string;
  panel?: ProjectPanelMeta;
};

export type FeaturedPanelProject = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  imageQuality?: 75 | 85 | 95;
  fullBleedPreview?: boolean;
  fullBleedFocalX?: number;
  fullBleedFocalY?: number;
};

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: "auracare",
    title: "AuraCare",
    href: "/work/auracare",
    description:
      "Capstone Flutter & Dart healthcare app featuring authentication, medical profiles, reminders, emergency support, and AI assistant chat.",
    panel: {
      subtitle: "Healthcare mobile application",
      imageSrc: "/images/auracare-hero-transparent.webp",
      imageAlt:
        "AuraCare healthcare mobile application home dashboard displaying Hello, Nimsara!, reminder status, quick actions, and Emergency SOS",
      imageWidth: 3344,
      imageHeight: 1882,
    },
  },
  {
    id: "sharevel",
    title: "Sharevel",
    href: "/work/sharevel",
    description:
      "Solo Flutter & Firebase app for group expenses, balances, payment confirmations, and multi-member debt offsets.",
    panel: {
      subtitle: "Group expense and shared-debt management app",
      imageSrc: "/images/sharevel-hero.webp",
      imageAlt:
        "Sharevel 3D illustration showing three friends splitting and offsetting coins around a shared table",
      imageWidth: 1672,
      imageHeight: 941,
      fullBleedPreview: true,
      fullBleedFocalX: 0.4,
      fullBleedFocalY: 0.1,
    },
  },
  {
    id: "campuspotha",
    title: "CampusPotha",
    href: "/work/campuspotha",
    description:
      "Zero-backend Sri Lanka State University course finder built with React, Vite, Tailwind CSS, and a Python (PyMuPDF) UGC handbook pipeline covering 258 active degree programmes, 25-district Z-score cut-offs, and 68 static SEO pages.",
    panel: {
      subtitle: "Sri Lanka state university course finder",
      imageSrc: "/images/campuspotha-hero.webp",
      imageAlt:
        "CampusPotha hero showing the printed UGC Sri Lanka university admissions handbook digitized into the live Course Finder web interface",
      imageWidth: 3344,
      imageHeight: 1882,
      imageQuality: 95,
      fullBleedPreview: true,
      fullBleedFocalX: 0.5,
      fullBleedFocalY: 0.5,
    },
  },
  {
    id: "coconut-farm-management",
    title: "Coconut Farm Management Platform",
    description:
      "Collaborative Next.js, Tailwind CSS, MongoDB, Cloudinary & Docker platform with QR tree tracking, daily field updates, role-based access, and real-time analytics.",
  },
  {
    id: "interactive-celebration-platform",
    title: "Interactive Celebration Experience Platform",
    description:
      "Ongoing personal web project for creating shareable multi-scene digital celebrations with personalized messages, photos, animations, and music.",
  },
];

export const FEATURED_PANEL_PROJECTS: FeaturedPanelProject[] = PORTFOLIO_PROJECTS.flatMap(
  (project) => {
    if (!project.href || !project.panel) return [];
    return [
      {
        id: project.id,
        title: project.title,
        href: project.href,
        ...project.panel,
      },
    ];
  },
);

export function formatProjectCount(count: number): string {
  return String(Math.max(0, count)).padStart(2, "0");
}
