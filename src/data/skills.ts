// Single source of truth for the technologies listed on the site.
// Used by the About page and by the laptop "Focus Explorer" so the two never drift apart.
export type SkillGroup = { title: string; skills: string[] };

export const skillGroups: SkillGroup[] = [
  { title: "Mobile", skills: ["Flutter", "Dart", "React Native", "Android Studio"] },
  { title: "Web", skills: ["Next.js", "Tailwind CSS"] },
  { title: "Data & media", skills: ["MongoDB", "SQL · basic", "Cloudinary"] },
  { title: "Tools & platforms", skills: ["Git", "GitHub", "Docker", "Google Cloud Platform"] },
];
