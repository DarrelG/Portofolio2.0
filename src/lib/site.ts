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
  /** Small highlight shown next to the organization, e.g. a GPA */
  badge?: string;
  points: string[];
  tags?: string[];
};

/** Shown on the My Story page, newest first. Edit freely. */
export const experience: TimelineItem[] = [
  {
    title: "Fullstack Website Developer",
    org: "Nutrifood Indonesia",
    period: "Mar 2026 — Jan 2027",
    current: true,
    type: "Internship",
    points: [
      "Rolled out centralized error monitoring (Errbit) to 80+ Rails applications organization-wide, replacing a fragmented legacy exception-tracking approach.",
      "Led a multi-version Rails upgrade (5.x to 8.x) on a production application, modernizing legacy dependencies and completing a full Bootstrap 3-to-5 front-end migration.",
      "Diagnosed and resolved a silent monitoring failure caused by a default configuration change in a third-party error-tracking library, closing a blind spot in production error visibility.",
      "Delivered full-stack fixes (Ruby/Rails backend, SCSS/JavaScript frontend) for internal applications that support day-to-day business operations.",
    ],
    tags: ["Ruby on Rails", "Errbit", "Bootstrap", "SCSS", "JavaScript", "GitLab"],
  },
  {
    title: "Education Activist",
    org: "BINUS Student Learning Community (BSLC)",
    period: "Sep 2025 — Aug 2026",
    type: "Organization",
    points: [
      "Mentored first-year students in Algorithm & Programming and Discrete Mathematics courses.",
      "Guided students to improve their problem-solving and coding fundamentals.",
    ],
    tags: ["Mentoring", "Algorithms", "Discrete Math"],
  },
  {
    title: "Backend Website Developer",
    org: "Bina Nusantara IT Division",
    period: "Mar 2024 — Feb 2025",
    type: "Part-time",
    points: [
      "Developed RESTful APIs using .NET to manage database operations and optimize data flow between services.",
      "Supported database migration processes using SSMS and Delman, improving data integrity across systems.",
      "Took part in sprint planning and team discussions to keep deliverables aligned with project milestones.",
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
    badge: "GPA 3.51 / 4.00",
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
