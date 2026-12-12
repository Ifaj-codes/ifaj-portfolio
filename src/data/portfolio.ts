export type ProjectCategory = "Full-Stack" | "Backend & Python" | "Frontend & Tools";

export interface ProjectItem {
  slug: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  featured: boolean;
  scopeLine: string;
  previewImage?: string;
  diagramType?: "frame-arch";
  summary: string;
  architecture: string;
  highlights: string[];
  stack: string[];
  liveUrl?: string;
  apiUrl?: string;
  repoUrl: string;
  secondaryRepoUrl?: string;
  secondaryRepoLabel?: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  kind: "Volunteer & Leadership" | "Endurance & Marathon" | "Competition";
  badge: string;
  detail: string;
  assetUrl: string;
  assetType: "image" | "pdf";
}

export interface EducationItem {
  level: string;
  institution: string;
  detail: string;
  result: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export const PROFILE = {
  name: "Nesar Uddin Ifaj",
  shortHandle: "ifaj.",
  role: "Full-Stack Software Engineer",
  tagline:
    "CSE undergraduate at BAIUST (3rd Year, 2nd Semester). I design and ship Next.js interfaces, Express and Python/Django APIs, and PostgreSQL/MongoDB systems.",
  about:
    "I build full-stack web applications and desktop tools from database schema to deployed UI. Across 20+ public GitHub repositories and live Vercel builds, my focus stays on clean API contracts, role-based access control, and fast interfaces.",
  location: "Cumilla, Bangladesh",
  timezone: "Asia/Dhaka",
  email: "nesaruddinifaj@gmail.com",
  phones: ["+880 1768-175557", "+880 1804-154507"],
  github: "https://github.com/Ifaj-codes",
  linkedin: "https://www.linkedin.com/in/nesar-uddin-ifaj-0a8567446",
  facebook: "https://www.facebook.com/share/1HwCm2hba8/",
  portrait: "/images/ifaj-portrait.jpg",
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    slug: "fixmate",
    title: "FixMate",
    subtitle: "On-Demand Device & Home Appliance Repair Platform",
    category: "Full-Stack",
    featured: true,
    scopeLine: "3 RBAC Portals · 7 Device Categories · Stripe + jsPDF Receipts",
    previewImage: "/projects/fixmate.png",
    summary:
      "Repair booking marketplace connecting device owners with verified technicians via job-status pipelines, pay-after-service checkout, and downloadable PDF receipts.",
    architecture:
      "Decoupled Next.js 15 TypeScript client and Express.js ES-module REST API connected to MongoDB Atlas with custom JWT RBAC middlewares.",
    highlights: [
      "Separate Admin, Technician, and Customer portals with role-guarded routes",
      "Server-side catalog search across 7 device categories and service modes",
      "Stripe checkout flow paired with jsPDF downloadable service receipts",
    ],
    stack: ["Next.js 15", "TypeScript", "React 19", "Express.js", "MongoDB", "JWT", "Stripe", "jsPDF"],
    liveUrl: "https://fixmate-client-six-xi.vercel.app",
    apiUrl: "https://fixmate-server-blond.vercel.app",
    repoUrl: "https://github.com/Ifaj-codes/fixmate-client",
    secondaryRepoUrl: "https://github.com/Ifaj-codes/fixmate-server",
    secondaryRepoLabel: "Server Repo",
  },
  {
    slug: "zenspace-pro",
    title: "ZenSpace Pro",
    subtitle: "Tasks, Calendar Sync, Focus Rings & Markdown Notes",
    category: "Full-Stack",
    featured: true,
    scopeLine: "4-Table Neon Postgres Schema · Express API Tier · bcrypt + JWT",
    previewImage: "/projects/zenspace.png",
    summary:
      "Personal productivity workspace combining daily tasks, Month/Week calendar sync, #tag Markdown notes, sprint timers, and Neon PostgreSQL persistence.",
    architecture:
      "Next.js 14 frontend wired to an auto-initialized Neon Serverless PostgreSQL schema (zenspace_users, zenspace_tasks, zenspace_events, zenspace_notes) and an Express REST tier.",
    highlights: [
      "bcrypt + JWT authentication with 1-click Demo Workspace onboarding",
      "3-ring Daily Focus gauge, weekly rhythm graph, and sprint alarm timers",
      "Rich Markdown editor with live preview and pinned dashboard notes",
    ],
    stack: ["Next.js 14", "Neon PostgreSQL", "Express.js", "Tailwind CSS", "bcrypt", "JWT"],
    liveUrl: "https://zenspace-baiust.vercel.app",
    repoUrl: "https://github.com/Ifaj-codes/zenspace-pro",
    secondaryRepoUrl: "https://github.com/Ifaj-codes/zenspace",
    secondaryRepoLabel: "Live Branch Repo",
  },
  {
    slug: "dev-stack-builder",
    title: "Dev Stack Builder",
    subtitle: "Interactive Frontend & Backend Stack Composer",
    category: "Frontend & Tools",
    featured: true,
    scopeLine: "React + Vite · Duplicate Guard State · Interactive Stack Composer",
    previewImage: "/projects/devstack.png",
    summary:
      "React utility for browsing, comparing, and assembling frontend, backend, database, and tooling stacks side by side with duplicate-selection guards and toast notifications.",
    architecture: "React + Vite SPA styled with Tailwind CSS and DaisyUI.",
    highlights: [
      "Duplicate technology guards with instant toast feedback",
      "Interactive sidebar stack summary and responsive layout",
    ],
    stack: ["React", "JavaScript", "Vite", "Tailwind CSS", "DaisyUI"],
    liveUrl: "https://dev-stack-builder-cyan.vercel.app",
    repoUrl: "https://github.com/Ifaj-codes/dev-stack-builder",
  },
  {
    slug: "fit-log",
    title: "Fit-Log",
    subtitle: "Workout Library & Calorie Planning App",
    category: "Frontend & Tools",
    featured: true,
    scopeLine: "12-Lift Library · Duration & Calorie Sorting · Local Persistence",
    previewImage: "/projects/fitlog.png",
    summary:
      "Workout companion for browsing structured lifts, building a daily training plan, and tracking total burned calories with client-side persistence.",
    architecture:
      "Next.js + TypeScript frontend using Tailwind CSS and persistent localStorage plan state across reloads.",
    highlights: [
      "12-exercise library with duration and calorie sorting controls",
      "Dynamic 'My Plan' builder with automatic calorie totals",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "localStorage"],
    liveUrl: "https://b14-a6-fit-log-fawn.vercel.app",
    repoUrl: "https://github.com/Ifaj-codes/B14-A6-Fit-Log",
  },
  {
    slug: "bazar-dor",
    title: "Bazar-Dor",
    subtitle: "Bangladesh Daily Commodity & Grocery Price Tracker",
    category: "Frontend & Tools",
    featured: false,
    scopeLine: "Division Market Analytics · Better Auth",
    summary:
      "Market-rate tracker for daily essentials across Bangladesh with division-level min/max/average comparisons, daily percentage deltas, and sorting.",
    architecture:
      "Next.js App Router + TypeScript client using Tailwind CSS, DaisyUI, and Better Auth.",
    highlights: [
      "Daily price increase/decrease indicators and price-range sorting",
      "Division and local market breakdown per commodity category",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "DaisyUI", "Better Auth"],
    repoUrl: "https://github.com/Ifaj-codes/B14-A7-Bazar-Dor",
  },
  {
    slug: "frame-production",
    title: "Frame Production",
    subtitle: "Workforce Attendance & Workstation Telemetry Suite",
    category: "Full-Stack",
    featured: false,
    scopeLine: "Electron 34 Desktop + 15-Module Web Admin · 4 Role Tiers",
    summary:
      "Operations platform tracking employee clock-ins, workstation telemetry, break approvals, leave requests, and monthly performance scorecards across 4 permission tiers.",
    architecture:
      "Electron 34 + React 19 Windows desktop client (with local offline JSON queue), 15-module React Web Admin Dashboard, and central REST backend.",
    highlights: [
      "Scoped RBAC across Developer, Ops/HR/Lead Admins, and Employees",
      "Offline-resilient desktop attendance client packaged with NSIS installer",
      "Real-time break approvals, leave workflows, and audit logs",
    ],
    stack: ["TypeScript", "Electron 34", "React 19", "Tailwind CSS", "Node.js", "REST API"],
    repoUrl: "https://github.com/Ifaj-codes/frame-production",
  },
  {
    slug: "foodswifts-django",
    title: "FoodSwifts & Library System",
    subtitle: "Python & Django Backend Web Applications",
    category: "Backend & Python",
    featured: false,
    scopeLine: "Python / Django MVT · Template Inheritance",
    summary:
      "Python and Django MVT web applications implementing reusable template inheritance, relational data modeling, and structured backend routing.",
    architecture: "Python / Django MVT architecture with modular app and template hierarchy.",
    highlights: [
      "Reusable Django template inheritance and view/model separation",
      "Clean Python CRUD workflows and URL routing",
    ],
    stack: ["Python", "Django", "HTML", "CSS", "Git"],
    repoUrl: "https://github.com/Ifaj-codes/foodswifts",
    secondaryRepoUrl: "https://github.com/Ifaj-codes/library-system",
    secondaryRepoLabel: "Library Repo",
  },
];

export const EDUCATION: EducationItem[] = [
  {
    level: "B.Sc. in Computer Science & Engineering (CSE)",
    institution: "Bangladesh Army International University of Science & Technology (BAIUST)",
    detail: "3rd Year, 2nd Semester — Cumilla",
    result: "Ongoing",
  },
  {
    level: "Higher Secondary Certificate (HSC)",
    institution: "Cumilla Collectorate School and College",
    detail: "Science — Cumilla",
    result: "GPA 5.00",
  },
  {
    level: "Secondary School Certificate (SSC)",
    institution: "Cumilla Modern High School",
    detail: "Science — Cumilla",
    result: "GPA 5.00",
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: "cumilla-trail-ultra",
    title: "Cumilla Trail Ultra 2026 — 10KM Finisher",
    issuer: "Nexera Foundation / Magic Paradise",
    date: "06 Nov 2026",
    kind: "Endurance & Marathon",
    badge: "01:39:00 · Rank 323/458",
    detail: "Completed the 10KM trail category at Kotbari, Cumilla (Gender Rank 312 / 439).",
    assetUrl: "/certs/cumilla-trail-ultra-10k.jpg",
    assetType: "image",
  },
  {
    id: "cumilla-15k-run",
    title: "Cumilla 15K Run 2025 — 7.5K Finisher",
    issuer: "Nexera Foundation",
    date: "26 Sep 2025",
    kind: "Endurance & Marathon",
    badge: "01:04:13 · Rank 381/670",
    detail: "Completed the 7.5K category within official cut-off time (Gender Rank 368 / 634).",
    assetUrl: "/certs/cumilla-15k-run.jpg",
    assetType: "image",
  },
  {
    id: "baiust-iupc-volunteer",
    title: "Volunteer — IUPC Segment, BAIUST CSE Fest 2025",
    issuer: "Department of CSE, BAIUST",
    date: "5–6 May 2025",
    kind: "Volunteer & Leadership",
    badge: "Certificate of Appreciation",
    detail: "Contributed to operations and coordination for the Inter-University Programming Contest.",
    assetUrl: "/certs/baiust-cse-fest-2025-volunteer.pdf",
    assetType: "pdf",
  },
  {
    id: "baiust-prompt-eng",
    title: "Team Leader — Prompt Engineering (Junior), BAIUST CSE Fall Fest 2025",
    issuer: "BAIUST Computer Club",
    date: "3–5 Nov 2025",
    kind: "Competition",
    badge: 'Team "Vemom squad"',
    detail: "Led team strategy and prompt design in the Junior category of Prompt Engineering.",
    assetUrl: "/certs/baiust-fall-fest-2025-prompt-engineering.pdf",
    assetType: "pdf",
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "Frontend",
    items: ["Next.js (App Router)", "React 19", "TypeScript", "JavaScript", "Tailwind CSS", "HTML5 / CSS3"],
  },
  {
    category: "Backend & Desktop",
    items: ["Node.js", "Express.js", "Python", "Django", "REST APIs", "Electron 34", "Stripe"],
  },
  {
    category: "Data & Auth",
    items: ["PostgreSQL (Neon)", "MongoDB Atlas", "JWT & bcrypt", "Better Auth", "RBAC"],
  },
  {
    category: "Tooling",
    items: ["Git & GitHub", "Vercel", "Vite", "jsPDF", "Windows / Linux CLI"],
  },
];
