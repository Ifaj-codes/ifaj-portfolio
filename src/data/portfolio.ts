export type ProjectCategory = "Full-Stack" | "Backend & Python" | "Frontend & Tools";

export interface ProjectItem {
  slug: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  featured: boolean;
  previewImage?: string;
  summary: string;
  architecture: string;
  highlights: string[];
  stack: string[];
  liveUrl?: string;
  apiUrl?: string;
  repoUrl: string;
  secondaryRepoUrl?: string;
  secondaryRepoLabel?: string;
  demoAccounts?: { role: string; email: string; password: string }[];
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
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
  period: string;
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
  shortName: "Ifaj",
  role: "Full-Stack Software Engineer",
  tagline:
    "CSE undergraduate at BAIUST (3rd Year, 2nd Semester). I build Next.js interfaces, Express and Python/Django APIs, and PostgreSQL/MongoDB web apps.",
  aboutLead: "I build web applications from database schema to deployed UI.",
  aboutRest:
    "Starting with relational tables in PostgreSQL or MongoDB and REST endpoints in Express or Django, then finishing with fast, readable React interfaces.",
  aboutExtra:
    "Outside classes at BAIUST, I volunteer at university programming contests, join team prompt-engineering events, and run endurance trail marathons.",
  location: "Cumilla, Bangladesh",
  timezone: "Asia/Dhaka",
  email: "nesaruddinifaj@gmail.com",
  phones: ["+880 1768-175557", "+880 1804-154507"],
  github: "https://github.com/Ifaj-codes",
  linkedin: "https://www.linkedin.com/in/nesar-uddin-ifaj-0a8567446",
  facebook: "https://www.facebook.com/share/1HwCm2hba8/",
  portrait: "/images/ifaj-portrait.jpg",
} as const;

export const SERVICES: ServiceItem[] = [
  {
    id: "web-apps",
    title: "Full-Stack Web Apps",
    description:
      "End-to-end applications built with Next.js App Router, React, TypeScript, and clean responsive layouts.",
  },
  {
    id: "backend-apis",
    title: "Backend & REST APIs",
    description:
      "Structured server tiers in Node.js, Express, and Python/Django with clean routes and validation.",
  },
  {
    id: "databases-auth",
    title: "Databases & Auth",
    description:
      "Schema design in PostgreSQL (Neon) and MongoDB Atlas paired with JWT, bcrypt, and role-based access.",
  },
  {
    id: "desktop-tools",
    title: "Desktop & UI Tools",
    description:
      "Offline-capable Electron clients, single-page React utilities, and fast static deployments on Vercel.",
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: "krishihaat",
    title: "KrishiHaat",
    subtitle: "Farm-to-Home Harvest Pre-Order Platform & AI Assistant",
    category: "Full-Stack",
    featured: true,
    previewImage: "/projects/krishihaat.png",
    summary:
      "Role-based agricultural pre-order marketplace connecting verified farmer cooperatives with buyers so customers pre-order seasonal harvests directly in kilograms.",
    architecture:
      "Decoupled Next.js 16 (TypeScript) client and Express 5 + MongoDB/Mongoose REST API wired with BetterAuth same-origin auth proxy, Bearer JWT, SSLCommerz checkout, Recharts, jsPDF, and Gemini AI.",
    highlights: [
      "Multi-role Buyer, Farm Operator, and Admin dashboards with BetterAuth + JWT",
      "SSLCommerz pre-order payment callbacks with downloadable jsPDF receipts",
      "Integrated Gemini Harvest Assistant and 64-district onboarding filters",
    ],
    stack: ["Next.js 16", "TypeScript", "Express 5", "MongoDB", "Better Auth", "SSLCommerz", "Gemini AI"],
    liveUrl: "https://krishihaat-client-liard.vercel.app",
    apiUrl: "https://krishihaat-server-six.vercel.app",
    repoUrl: "https://github.com/Ifaj-codes/krishihaat-client",
    secondaryRepoUrl: "https://github.com/Ifaj-codes/krishihaat-server",
    secondaryRepoLabel: "Server Repo",
    demoAccounts: [
      { role: "Buyer Demo", email: "buyer@krishihaat.com", password: "Password123" },
      { role: "Operator Demo", email: "operator2@krishihaat.com", password: "Password123" },
    ],
  },
  {
    slug: "zenspace",
    title: "ZenSpace",
    subtitle: "Tasks, Calendar Sync, Focus Rings & Markdown Notes",
    category: "Full-Stack",
    featured: true,
    previewImage: "/projects/zenspace.png",
    summary:
      "Personal productivity workspace combining daily tasks, Month/Week calendar sync, #tag Markdown notes, focus timers, and Neon PostgreSQL storage.",
    architecture:
      "Next.js 14 client backed by a 4-table Neon PostgreSQL schema (zenspace_users, zenspace_tasks, zenspace_events, zenspace_notes) and an Express REST API.",
    highlights: [
      "bcrypt + JWT authentication with 1-click demo workspace login",
      "3-ring daily focus gauge, weekly chart, and session timers",
      "Markdown editor with live preview and pinned notes",
    ],
    stack: ["Next.js 14", "Neon PostgreSQL", "Express.js", "Tailwind CSS", "bcrypt", "JWT"],
    liveUrl: "https://zenspace-baiust.vercel.app",
    repoUrl: "https://github.com/Ifaj-codes/zenspace",
    secondaryRepoUrl: "https://github.com/Ifaj-codes/zenspace-pro",
    secondaryRepoLabel: "Pro Branch",
    demoAccounts: [{ role: "Demo Workspace", email: "demo@zenspace.app", password: "password123" }],
  },
  {
    slug: "fixmate",
    title: "FixMate",
    subtitle: "On-Demand Device & Home Appliance Repair Platform",
    category: "Full-Stack",
    featured: true,
    previewImage: "/projects/fixmate.png",
    summary:
      "Repair booking marketplace connecting device owners with verified technicians through job-status pipelines, online checkout, and PDF receipts.",
    architecture:
      "Decoupled Next.js 15 TypeScript frontend and Express.js ES-module REST API connected to MongoDB Atlas with role-based JWT middleware.",
    highlights: [
      "Separate Admin, Technician, and Customer views with protected routes",
      "Catalog search across 7 device categories and repair types",
      "Stripe checkout paired with downloadable jsPDF receipts",
    ],
    stack: ["Next.js 15", "TypeScript", "React 19", "Express.js", "MongoDB", "JWT", "Stripe", "jsPDF"],
    liveUrl: "https://fixmate-client-six-xi.vercel.app",
    apiUrl: "https://fixmate-server-blond.vercel.app",
    repoUrl: "https://github.com/Ifaj-codes/fixmate-client",
    secondaryRepoUrl: "https://github.com/Ifaj-codes/fixmate-server",
    secondaryRepoLabel: "Server Repo",
    demoAccounts: [{ role: "Admin Demo", email: "admin@fixmate.com", password: "Admin123#" }],
  },
  {
    slug: "dev-stack-builder",
    title: "Dev Stack Builder",
    subtitle: "Interactive Frontend & Backend Stack Composer",
    category: "Frontend & Tools",
    featured: true,
    previewImage: "/projects/devstack.png",
    summary:
      "React tool for comparing and assembling frontend, backend, database, and tooling stacks side by side with duplicate-selection guards.",
    architecture: "React + Vite SPA styled with Tailwind CSS and DaisyUI.",
    highlights: [
      "Duplicate selection guards with instant toast feedback",
      "Sidebar stack summary across mobile and desktop screens",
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
    previewImage: "/projects/fitlog.png",
    summary:
      "Workout tracker for browsing structured exercises, organizing a daily routine, and totaling calories with localStorage persistence.",
    architecture:
      "Next.js + TypeScript frontend styled with Tailwind CSS and client-side localStorage state.",
    highlights: [
      "12-exercise library with duration and calorie sorting",
      "Custom workout plan builder with live calorie totals",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "localStorage"],
    liveUrl: "https://b14-a6-fit-log-fawn.vercel.app",
    repoUrl: "https://github.com/Ifaj-codes/B14-A6-Fit-Log",
  },
  {
    slug: "frame-production",
    title: "Frame Production",
    subtitle: "Workforce Attendance & Workstation Telemetry Suite",
    category: "Full-Stack",
    featured: false,
    summary:
      "Operations app tracking employee clock-ins, workstation telemetry, break approvals, leave requests, and monthly scorecards across 4 role tiers.",
    architecture:
      "Electron 34 + React 19 Windows desktop client (with local JSON offline queue), React Web Admin Dashboard, and REST API backend.",
    highlights: [
      "Role-scoped permissions across Developer, Ops/HR/Lead Admins, and Staff",
      "Offline-resilient desktop client packaged with NSIS installer",
      "Live break approvals, leave requests, and audit logs",
    ],
    stack: ["TypeScript", "Electron 34", "React 19", "Tailwind CSS", "Node.js", "REST API"],
    repoUrl: "https://github.com/Ifaj-codes/frame-production",
  },
  {
    slug: "bazar-dor",
    title: "Bazar-Dor",
    subtitle: "Bangladesh Daily Commodity & Grocery Price Tracker",
    category: "Frontend & Tools",
    featured: false,
    summary:
      "Market-rate tracker for daily essentials across Bangladesh with division-level min/max/average price comparisons and daily change sorting.",
    architecture:
      "Next.js App Router + TypeScript app using Tailwind CSS, DaisyUI, and Better Auth.",
    highlights: [
      "Daily percentage delta indicators and price-range sorting",
      "Division and local market breakdown per commodity",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "DaisyUI", "Better Auth"],
    repoUrl: "https://github.com/Ifaj-codes/B14-A7-Bazar-Dor",
  },
  {
    slug: "foodswifts-django",
    title: "FoodSwifts & Library System",
    subtitle: "Python & Django Backend Web Applications",
    category: "Backend & Python",
    featured: false,
    summary:
      "Python and Django MVT projects using template inheritance, relational models, and server-rendered CRUD workflows.",
    architecture: "Python / Django MVT architecture with modular apps and HTML templates.",
    highlights: [
      "Reusable Django template inheritance and view/model split",
      "Clean Python CRUD views and URL routing",
    ],
    stack: ["Python", "Django", "HTML", "CSS", "Git"],
    repoUrl: "https://github.com/Ifaj-codes/foodswifts",
    secondaryRepoUrl: "https://github.com/Ifaj-codes/library-system",
    secondaryRepoLabel: "Library Repo",
  },
];

export const EDUCATION: EducationItem[] = [
  {
    period: "Level 3 · Term 2",
    level: "B.Sc. in Computer Science & Engineering (CSE)",
    institution: "Bangladesh Army International University of Science & Technology (BAIUST)",
    detail: "Cumilla",
    result: "Ongoing",
  },
  {
    period: "Science",
    level: "Higher Secondary Certificate (HSC)",
    institution: "Cumilla Collectorate School and College",
    detail: "Cumilla",
    result: "GPA 5.00",
  },
  {
    period: "Science",
    level: "Secondary School Certificate (SSC)",
    institution: "Cumilla Modern High School",
    detail: "Cumilla",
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
    detail: "Contributed to logistics and coordination for the Inter-University Programming Contest.",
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
    detail: "Led team strategy in the Junior category of the Prompt Engineering segment.",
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
