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

export type TimelineItem = {
  title: string;
  org: string;
  period: string;
  current?: boolean;
  type: string;
  points: string[];
  tags?: string[];
};

/** Shown on the My Story page, newest first. Edit freely. */
export const experience: TimelineItem[] = [
  {
    title: "Education Activist",
    org: "BINUS Student Learning Community (BSLC)",
    period: "Sep 2025 — Present",
    current: true,
    type: "Organization",
    points: [
      "Mentored first-year students in Algorithm & Programming and Discrete Mathematics courses.",
      "Guided students to improve their problem-solving and coding fundamentals.",
    ],
    tags: ["Mentoring", "Algorithms", "Discrete Math"],
  },
  {
    title: "Part-Time Developer",
    org: "Bina Nusantara IT Division (IT Div)",
    period: "Mar 2024 — Feb 2025",
    type: "Part-time",
    points: [
      "Developed RESTful APIs using .NET to manage database operations and optimize data flow.",
      "Assisted database migration processes using SSMS and Delman, improving data integrity across systems.",
      "Participated in sprint meetings and team discussions to align project milestones.",
    ],
    tags: [".NET", "REST API", "SQL Server", "SSMS", "Scrum"],
  },
];

export const education: TimelineItem[] = [
  {
    title: "Computer Science Undergraduate",
    org: "BINUS University",
    period: "Sep 2023 — Present",
    current: true,
    type: "Bachelor",
    points: ["Specialization in Software Engineering."],
  },
  {
    title: "High School Diploma — Mathematics & Natural Sciences",
    org: "SMA Tarakanita Gading Serpong",
    period: "Jul 2020 — May 2023",
    type: "High School",
    points: [],
  },
];

export const techStack = [
  "Next.js",
  "Vercel",
  "Tailwind CSS",
  "PostgreSQL",
  "Supabase",
  "Drizzle ORM",
  "T3 Stack",
];
