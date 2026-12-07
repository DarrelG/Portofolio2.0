const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix a file in /public with the deployment base path. */
export const asset = (path: string) =>
  `${basePath}/${path.replace(/^\//, "")}`.replace(/ /g, "%20");

export const site = {
  name: "Darrel Gautama",
  role: "Software Engineer & Developer",
  location: "Tangerang, Indonesia",
  email: "gautamadarrel06@gmail.com",
  resume: "Darrel's Resume.pdf",
  socials: {
    github: "https://github.com/DarrelG",
    instagram: "https://www.instagram.com/darrel06_/",
    linkedin: "https://www.linkedin.com/in/darrel-gautama-4304042b4/",
  },
};

/**
 * Repos shown on the Projects page are pulled live from GitHub.
 * To show a repo: open it on GitHub → ⚙ next to "About" → add this topic.
 */
export const github = {
  user: "DarrelG",
  topic: "portfolio",
};

export const techStack = [
  "Next.js",
  "Vercel",
  "Tailwind CSS",
  "PostgreSQL",
  "Supabase",
  "Drizzle ORM",
  "T3 Stack",
];
