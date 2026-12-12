"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  Bot,
  Check,
  Code2,
  Command,
  Copy,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  Sun,
  X,
} from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";
import { FrameArchDiagram } from "./FrameArchDiagram";
import { JarvisAssistant } from "./JarvisAssistant";
import { SpotlightCard } from "./SpotlightCard";
import type { JarvisAction } from "@/lib/jarvisEngine";
import {
  CERTIFICATES,
  EDUCATION,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  type CertificateItem,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/portfolio";
import { CommandPalette } from "./CommandPalette";
import { ProjectModal } from "./ProjectModal";
import { CertModal } from "./CertModal";

const CATEGORIES: Array<"All" | ProjectCategory> = ["All", "Full-Stack", "Backend & Python", "Frontend & Tools"];

const subscribeTheme = (cb: () => void) => {
  window.addEventListener("ifaj-theme-change", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("ifaj-theme-change", cb);
    window.removeEventListener("storage", cb);
  };
};

const getThemeSnapshot = (): "dark" | "cream" => {
  const v = window.localStorage.getItem("ifaj-theme");
  return v === "cream" ? "cream" : "dark";
};

const getThemeServerSnapshot = (): "dark" | "cream" => "dark";

export function PortfolioApp() {
  const router = useRouter();
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getThemeServerSnapshot);
  const [category, setCategory] = useState<"All" | ProjectCategory>("All");
  const [activeSkillTab, setActiveSkillTab] = useState<string>(SKILL_GROUPS[0].category);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [jarvisOpen, setJarvisOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [dhakaTime, setDhakaTime] = useState<string>("");
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        setScrollProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Dhaka",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(new Date());
        setDhakaTime(now);
      } catch {
        setDhakaTime("UTC+6");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setJarvisOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const setThemeDirect = useCallback((next: "dark" | "cream") => {
    window.localStorage.setItem("ifaj-theme", next);
    document.documentElement.setAttribute("data-theme", next);
    window.dispatchEvent(new Event("ifaj-theme-change"));
  }, []);

  const toggleTheme = () => {
    setThemeDirect(theme === "dark" ? "cream" : "dark");
  };

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  }, []);

  const executeJarvisAction = useCallback(
    (action: JarvisAction) => {
      if (action.type === "scroll" && action.value) {
        if (!action.autoExecute) setJarvisOpen(false);
        document.getElementById(action.value)?.scrollIntoView({ behavior: "smooth" });
      } else if (action.type === "filter" && action.value) {
        setCategory(action.value as "All" | ProjectCategory);
        if (!action.autoExecute) setJarvisOpen(false);
        document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
      } else if (action.type === "open_project" && action.value) {
        const found = PROJECTS.find((p) => p.slug === action.value);
        if (found) {
          setJarvisOpen(false);
          setActiveProject(found);
        }
      } else if (action.type === "open_cert" && action.value) {
        const found = CERTIFICATES.find((c) => c.id === action.value);
        if (found) {
          setJarvisOpen(false);
          setActiveCert(found);
        }
      } else if (action.type === "open_cv") {
        router.push("/cv");
      } else if (action.type === "copy_email") {
        void copyEmail();
      } else if (action.type === "set_theme" && (action.value === "dark" || action.value === "cream")) {
        setThemeDirect(action.value);
      }
    },
    [copyEmail, router, setThemeDirect]
  );

  const visibleProjects = useMemo(() => {
    if (category === "All") return PROJECTS;
    return PROJECTS.filter((p) => p.category === category);
  }, [category]);

  const showcaseProjects = useMemo(
    () => visibleProjects.filter((p) => Boolean(p.previewImage || p.diagramType)),
    [visibleProjects]
  );
  const archiveProjects = useMemo(
    () => visibleProjects.filter((p) => !p.previewImage && !p.diagramType),
    [visibleProjects]
  );
  const imageCerts = useMemo(() => CERTIFICATES.filter((c) => c.assetType === "image"), []);
  const pdfCerts = useMemo(() => CERTIFICATES.filter((c) => c.assetType === "pdf"), []);
  const currentSkillGroup = useMemo(
    () => SKILL_GROUPS.find((g) => g.category === activeSkillTab) ?? SKILL_GROUPS[0],
    [activeSkillTab]
  );

  return (
    <div className="studio-backdrop min-h-screen flex flex-col">
      {/* Top navigation */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl"
        style={{
          backgroundColor: theme === "dark" ? "rgba(7, 8, 12, 0.78)" : "rgba(247, 244, 236, 0.84)",
          borderColor: "var(--border)",
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-8">
          <div className="flex items-center gap-4">
            <a href="#top" className="inline-flex min-h-11 items-center gap-2.5 font-mono text-sm font-semibold tracking-tight">
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border font-mono text-[11px] font-bold tracking-tighter"
                style={{ borderColor: "var(--accent)", color: "var(--accent)", backgroundColor: "var(--accent-soft)" }}
              >
                NI
              </span>
              <span>{PROFILE.shortHandle}</span>
            </a>
            <span className="hidden sm:inline font-mono text-xs tabular-nums" style={{ color: "var(--fg-muted)" }}>
              Cumilla, BD · {dhakaTime || "UTC+6"}
            </span>
          </div>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
            {[
              { label: "Work", href: "#work" },
              { label: "Stack", href: "#overview" },
              { label: "Education", href: "#about" },
              { label: "Credentials", href: "#certificates" },
              { label: "Contact", href: "#contact" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--fg)]"
                style={{ color: "var(--fg-muted)" }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open Command Palette"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 font-mono text-xs transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}
            >
              <Command className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">K</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "cream" : "dark"} theme`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ borderColor: "var(--border)" }}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              href="/cv"
              className="hidden sm:inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-medium transition-opacity hover:opacity-90"
              style={{ backgroundColor: "var(--accent)", color: "var(--accent-fg)" }}
            >
              Resume <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle mobile menu"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border md:hidden"
              style={{ borderColor: "var(--border)" }}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div className="h-[2px] w-full bg-transparent">
          <div
            className="h-full origin-left transition-transform duration-75"
            style={{
              backgroundColor: "var(--accent)",
              transform: `scaleX(${scrollProgress})`,
            }}
          />
        </div>

        {mobileMenuOpen && (
          <div className="border-t px-4 py-3 md:hidden" style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-solid)" }}>
            <div className="flex flex-col gap-1">
              {[
                { label: "Selected Work", href: "#work" },
                { label: "Engineering Stack", href: "#overview" },
                { label: "Education & Timeline", href: "#about" },
                { label: "Certificates", href: "#certificates" },
                { label: "Contact", href: "#contact" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm hover:bg-[var(--bg-subtle)]"
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/cv"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-medium"
                style={{ backgroundColor: "var(--accent)", color: "var(--accent-fg)" }}
              >
                <FileText className="h-4 w-4" /> Open Resume / CV
              </Link>
            </div>
          </div>
        )}
      </header>

      <main id="top" className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8">
        {/* Hero */}
        <section className="grid grid-cols-1 items-center gap-12 py-14 sm:py-20 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div
              className="inline-flex min-h-9 items-center gap-2.5 rounded-full border px-3.5 py-1 font-mono text-xs"
              style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: "var(--ok)", boxShadow: "0 0 10px var(--ok)" }}
              />
              <span>Open to SWE Internships &amp; Full-Stack Roles</span>
            </div>

            <h1 className="fluid-hero mt-6 font-semibold">
              Nesar Uddin{" "}
              <span className="font-editorial italic font-normal" style={{ color: "var(--accent)" }}>
                Ifaj
              </span>
            </h1>

            <p className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-widest sm:text-sm" style={{ color: "var(--fg-muted)" }}>
              <span>{PROFILE.role}</span>
              <span aria-hidden="true">·</span>
              <span>BAIUST CSE (3-2)</span>
            </p>

            <p className="mt-5 max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--fg-muted)" }}>
              {PROFILE.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#work"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl px-5 text-sm font-medium shadow-lg transition-transform hover:-translate-y-0.5"
                style={{ backgroundColor: "var(--accent)", color: "var(--accent-fg)" }}
              >
                Explore Work <ArrowDownRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={() => setJarvisOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-all hover:-translate-y-0.5 hover:bg-[var(--bg-subtle)]"
                style={{ borderColor: "var(--accent)", backgroundColor: "var(--accent-soft)", color: "var(--fg)" }}
              >
                <Bot className="h-4 w-4" style={{ color: "var(--accent)" }} /> JARVIS · AI Butler
              </button>

              <Link
                href="/cv"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors hover:bg-[var(--bg-subtle)]"
                style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}
              >
                <FileText className="h-4 w-4" /> Printable CV
              </Link>

              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 font-mono text-xs transition-colors hover:bg-[var(--bg-subtle)]"
                style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)" }}
              >
                {copiedEmail ? <Check className="h-3.5 w-3.5" style={{ color: "var(--ok)" }} /> : <Copy className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />}
                {copiedEmail ? "Copied!" : PROFILE.email}
              </button>

              <div className="flex items-center gap-2">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub Profile"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border transition-colors hover:bg-[var(--bg-subtle)]"
                  style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)" }}
                >
                  <GitHubIcon className="h-4 w-4" />
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn Profile"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border transition-colors hover:bg-[var(--bg-subtle)]"
                  style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)" }}
                >
                  <LinkedInIcon className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Portrait card */}
          <div className="lg:col-span-5">
            <div className="relative float-gentle">
              <div
                aria-hidden="true"
                className="ambient-glow-drift pointer-events-none absolute -inset-5 rounded-3xl blur-2xl"
                style={{ background: "radial-gradient(circle at 60% 35%, var(--accent-soft), transparent 72%)" }}
              />
              <SpotlightCard className="p-3">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl">
                  <Image
                    src={PROFILE.portrait}
                    alt="Nesar Uddin Ifaj"
                    fill
                    priority
                    className="object-cover object-top"
                    sizes="(max-width: 1024px) 100vw, 440px"
                  />
                  <div
                    className="float-badge absolute top-3 left-3 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 backdrop-blur-md"
                    style={{ backgroundColor: "rgba(7, 8, 12, 0.72)", color: "#f7f4ed" }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" style={{ boxShadow: "0 0 8px #22d3ee" }} />
                    <span className="font-mono text-[10px] tracking-wide">BAIUST · CSE 3-2</span>
                  </div>
                  <div
                    className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-4 py-3 backdrop-blur-md"
                    style={{
                      background: "linear-gradient(to top, rgba(7,8,12,0.88), rgba(7,8,12,0.45))",
                      color: "#f7f4ed",
                    }}
                  >
                    <div>
                      <p className="text-xs font-semibold">Nesar Uddin Ifaj</p>
                      <p className="font-mono text-[10px] opacity-80">Full-Stack Engineer · Cumilla</p>
                    </div>
                    <span className="rounded-full border border-white/25 px-2.5 py-0.5 font-mono text-[10px]">
                      20+ Repos
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </div>
          </div>
        </section>

        {/* Skills and quick stats */}
        <section id="overview" className="py-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Interactive tech stack */}
            <SpotlightCard className="p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Code2 className="h-4 w-4" style={{ color: "var(--accent)" }} />
                  <h2 className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                    Tech Stack
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Skill categories">
                  {SKILL_GROUPS.map((g) => {
                    const active = g.category === currentSkillGroup.category;
                    return (
                      <button
                        key={g.category}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveSkillTab(g.category)}
                        className="min-h-11 rounded-lg px-3 font-mono text-xs transition-colors"
                        style={{
                          backgroundColor: active ? "var(--accent)" : "var(--bg-subtle)",
                          color: active ? "var(--accent-fg)" : "var(--fg-muted)",
                        }}
                      >
                        {g.category}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                {currentSkillGroup.items.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-xl border px-3.5 py-2 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]"
                    style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-subtle)" }}
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <p className="mt-5 text-xs leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                Production-tested across Next.js 14–16 App Router platforms, Express &amp; Django REST services, Neon PostgreSQL, MongoDB Atlas, and Electron desktop clients.
              </p>
            </SpotlightCard>

            {/* Quick stats */}
            <SpotlightCard className="flex flex-col justify-between p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                  At a Glance
                </p>
                <span className="font-mono text-[10px]" style={{ color: "var(--fg-muted)" }}>
                  Cumilla · BAIUST
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {[
                  { val: "20+", lbl: "GitHub Repositories" },
                  { val: "4", lbl: "Live Vercel Builds" },
                  { val: "5.00", lbl: "SSC & HSC GPA" },
                  { val: "10KM", lbl: "Trail Ultra Finisher" },
                ].map((stat) => (
                  <div
                    key={stat.lbl}
                    className="rounded-xl border p-3.5"
                    style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-subtle)" }}
                  >
                    <p className="font-mono text-2xl font-semibold tabular-nums">{stat.val}</p>
                    <p className="mt-0.5 text-xs" style={{ color: "var(--fg-muted)" }}>
                      {stat.lbl}
                    </p>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </div>
        </section>

        {/* Selected projects */}
        <section id="work" className="py-16 sm:py-20">
          <div className="flex flex-col justify-between gap-6 border-b pb-6 md:flex-row md:items-end" style={{ borderColor: "var(--border)" }}>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                Selected Work
              </p>
              <h2 className="fluid-h2 mt-2 font-semibold">
                Things I&apos;ve built &amp;{" "}
                <span className="font-editorial italic font-normal">put into production</span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(cat)}
                    className="min-h-11 rounded-xl border px-3.5 text-xs font-medium transition-colors"
                    style={{
                      backgroundColor: active ? "var(--accent)" : "var(--bg-elevated)",
                      color: active ? "var(--accent-fg)" : "var(--fg-muted)",
                      borderColor: active ? "var(--accent)" : "var(--border)",
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main showcases */}
          {showcaseProjects.length > 0 && (
            <div className="mt-10 space-y-8">
              {showcaseProjects.map((project, idx) => {
                const reverse = idx % 2 === 1;
                return (
                  <SpotlightCard key={project.slug} className="group p-5 sm:p-8">
                    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
                      <div className={`lg:col-span-7 ${reverse ? "lg:order-2" : ""}`}>
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          aria-label={`Inspect ${project.title} architecture`}
                          className="relative block w-full overflow-hidden rounded-xl border p-2.5 text-left transition-colors"
                          style={{
                            borderColor: "var(--border-strong)",
                            background: "radial-gradient(circle at 50% 0%, var(--accent-soft), var(--bg-subtle) 72%)",
                          }}
                        >
                          <div
                            className="flex items-center justify-between rounded-t-lg border border-b-0 px-3.5 py-2 font-mono text-[11px]"
                            style={{
                              borderColor: "var(--border)",
                              backgroundColor: "var(--bg-solid)",
                              color: "var(--fg-muted)",
                            }}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="flex shrink-0 gap-1.5" aria-hidden="true">
                                <span className="h-2 w-2 rounded-full bg-current opacity-35" />
                                <span className="h-2 w-2 rounded-full bg-current opacity-35" />
                                <span className="h-2 w-2 rounded-full bg-current opacity-35" />
                              </span>
                              <span className="truncate">
                                {project.liveUrl?.replace("https://", "") ?? "architecture://frame-production"}
                              </span>
                            </div>
                            <span className="shrink-0 pl-2 font-medium" style={{ color: "var(--accent)" }}>
                              Inspect ↗
                            </span>
                          </div>

                          <div
                            className="relative aspect-[16/10] w-full overflow-hidden rounded-b-lg border"
                            style={{ borderColor: "var(--border)" }}
                          >
                            {project.previewImage ? (
                              <Image
                                src={project.previewImage}
                                alt={`${project.title} live web interface`}
                                fill
                                className="editorial-zoom object-cover object-top"
                                sizes="(max-width: 1024px) 100vw, 640px"
                              />
                            ) : (
                              <FrameArchDiagram />
                            )}
                          </div>
                        </button>
                      </div>

                      <div className={`lg:col-span-5 ${reverse ? "lg:order-1" : ""}`}>
                        <div className="flex items-center gap-2">
                          <span
                            className="rounded-full px-2.5 py-0.5 font-mono text-[11px]"
                            style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
                          >
                            0{idx + 1} · {project.category}
                          </span>
                        </div>

                        <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{project.title}</h3>
                        <p className="mt-1 text-sm font-medium" style={{ color: "var(--fg-muted)" }}>
                          {project.subtitle}
                        </p>

                        <p className="mt-3 font-mono text-[11px] uppercase tracking-wide" style={{ color: "var(--fg)" }}>
                          {project.scopeLine}
                        </p>

                        <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                          {project.summary}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {project.stack.slice(0, 6).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-lg border px-2.5 py-1 font-mono text-[11px]"
                              style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-subtle)" }}
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="mt-6 flex flex-wrap items-center gap-3 border-t pt-5" style={{ borderColor: "var(--border)" }}>
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 text-xs font-medium transition-opacity hover:opacity-90"
                              style={{ backgroundColor: "var(--accent)", color: "var(--accent-fg)" }}
                            >
                              Live Site <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
                            style={{ borderColor: "var(--border-strong)" }}
                          >
                            <GitHubIcon className="h-3.5 w-3.5" /> GitHub
                          </a>
                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 font-mono text-xs transition-colors hover:bg-[var(--bg-subtle)]"
                            style={{ color: "var(--accent)" }}
                          >
                            <Layers className="h-3.5 w-3.5" /> Architecture
                          </button>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          )}

          {/* Other projects */}
          {archiveProjects.length > 0 && (
            <div className="mt-12">
              <p className="mb-4 font-mono text-xs uppercase tracking-widest" style={{ color: "var(--fg-muted)" }}>
                Additional Engineering Builds
              </p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {archiveProjects.map((project) => (
                  <SpotlightCard key={project.slug} className="flex flex-col justify-between p-5">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                        {project.category}
                      </p>
                      <h3 className="mt-1.5 text-lg font-semibold">{project.title}</h3>
                      <p className="mt-1 text-xs" style={{ color: "var(--fg-muted)" }}>
                        {project.subtitle}
                      </p>
                      <p className="mt-3 text-xs leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-4 border-t pt-3.5" style={{ borderColor: "var(--border)" }}>
                      <p className="font-mono text-[11px]" style={{ color: "var(--fg-muted)" }}>
                        {project.stack.slice(0, 4).join(" · ")}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-1 text-xs font-medium hover:text-[var(--accent)]"
                          >
                            Live <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center gap-1 text-xs hover:text-[var(--fg)]"
                          style={{ color: "var(--fg-muted)" }}
                        >
                          <GitHubIcon className="h-3.5 w-3.5" /> Repo
                        </a>
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="ml-auto inline-flex min-h-11 items-center font-mono text-xs"
                          style={{ color: "var(--accent)" }}
                        >
                          Details →
                        </button>
                      </div>
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* About and education timeline */}
        <section id="about" className="border-t py-16 sm:py-20" style={{ borderColor: "var(--border)" }}>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                About Me
              </p>
              <h2 className="fluid-h2 mt-2 font-semibold">
                Code, curiosity &amp;{" "}
                <span className="font-editorial italic font-normal">endurance</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed sm:text-base" style={{ color: "var(--fg-muted)" }}>
                {PROFILE.about}
              </p>
              <p className="mt-4 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                Alongside coursework at BAIUST, I volunteer at university programming contests, lead student teams in AI prompt-engineering competitions, and run endurance trail marathons.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="relative space-y-6 pl-7 before:absolute before:top-2 before:bottom-2 before:left-2.5 before:w-px before:bg-[var(--border-strong)]">
                {EDUCATION.map((edu) => (
                  <div key={edu.level} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute top-5 -left-7 flex h-5 w-5 items-center justify-center rounded-full border"
                      style={{
                        backgroundColor: "var(--bg-solid)",
                        borderColor: "var(--accent)",
                        boxShadow: "0 0 12px var(--accent-soft)",
                      }}
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
                    </span>

                    <SpotlightCard className="p-5">
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3">
                          <GraduationCap className="mt-0.5 h-5 w-5 shrink-0" style={{ color: "var(--accent)" }} />
                          <div>
                            <h3 className="text-base font-semibold">{edu.level}</h3>
                            <p className="text-sm" style={{ color: "var(--fg-muted)" }}>
                              {edu.institution}
                            </p>
                            <p className="mt-0.5 font-mono text-xs" style={{ color: "var(--fg-muted)" }}>
                              {edu.detail}
                            </p>
                          </div>
                        </div>
                        <span
                          className="self-start rounded-full border px-3 py-1 font-mono text-xs font-medium sm:self-center"
                          style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-subtle)", color: "var(--accent)" }}
                        >
                          {edu.result}
                        </span>
                      </div>
                    </SpotlightCard>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Certificates and races */}
        <section id="certificates" className="border-t py-16 sm:py-20" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
            Verified Credentials
          </p>
          <h2 className="fluid-h2 mt-2 font-semibold">Certificates, Volunteering &amp; Marathons</h2>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {imageCerts.map((cert) => (
              <SpotlightCard key={cert.id} className="group p-4">
                <button
                  type="button"
                  onClick={() => setActiveCert(cert)}
                  aria-label={`Preview ${cert.title}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl border bg-white text-left"
                  style={{ borderColor: "var(--border)" }}
                >
                  <Image
                    src={cert.assetUrl}
                    alt={cert.title}
                    fill
                    className="editorial-zoom object-contain p-2"
                    sizes="(max-width: 768px) 100vw, 560px"
                  />
                </button>
                <div className="mt-4 flex items-center justify-between gap-3 px-1">
                  <div>
                    <p className="text-sm font-semibold">{cert.title}</p>
                    <p className="mt-0.5 font-mono text-xs" style={{ color: "var(--fg-muted)" }}>
                      {cert.issuer} · {cert.badge}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveCert(cert)}
                    className="inline-flex min-h-11 shrink-0 items-center rounded-xl border px-3 font-mono text-xs transition-colors hover:bg-[var(--bg-subtle)]"
                    style={{ borderColor: "var(--border)" }}
                  >
                    Zoom ↗
                  </button>
                </div>
              </SpotlightCard>
            ))}

            {pdfCerts.map((cert) => (
              <SpotlightCard key={cert.id} className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px]"
                      style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
                    >
                      <Award className="h-3.5 w-3.5" /> {cert.kind}
                    </span>
                    <span className="font-mono text-xs" style={{ color: "var(--fg-muted)" }}>
                      {cert.date}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold">{cert.title}</h3>
                  <p className="mt-1 font-mono text-xs" style={{ color: "var(--fg-muted)" }}>
                    {cert.issuer} · {cert.badge}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                    {cert.detail}
                  </p>
                </div>
                <div className="mt-4 border-t pt-3.5" style={{ borderColor: "var(--border)" }}>
                  <a
                    href={cert.assetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
                    style={{ borderColor: "var(--border-strong)" }}
                  >
                    <FileText className="h-3.5 w-3.5" /> View Official PDF <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="border-t py-16 sm:py-20" style={{ borderColor: "var(--border)" }}>
          <SpotlightCard className="p-8 sm:p-12">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
                  Contact
                </p>
                <h2 className="fluid-h2 mt-2 font-semibold">
                  Open to SWE internships &amp;{" "}
                  <span className="font-editorial italic font-normal">full-stack roles.</span>
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
                  Reach out directly for software engineering internships, collaborative builds, or full-stack project opportunities.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl px-5 text-sm font-medium transition-opacity hover:opacity-90"
                    style={{ backgroundColor: "var(--accent)", color: "var(--accent-fg)" }}
                  >
                    {copiedEmail ? <Check className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                    {copiedEmail ? "Email Copied!" : PROFILE.email}
                  </button>
                  <Link
                    href="/cv"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium hover:bg-[var(--bg-subtle)]"
                    style={{ borderColor: "var(--border-strong)" }}
                  >
                    <FileText className="h-4 w-4" /> Resume / CV
                  </Link>
                </div>
              </div>

              <div className="space-y-3 border-t pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center gap-2.5 text-sm">
                  <Phone className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} />
                  <span>{PROFILE.phones.join(" · ")}</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm" style={{ color: "var(--fg-muted)" }}>
                  <MapPin className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} />
                  <span>{PROFILE.location}</span>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <GitHubIcon className="h-4 w-4" /> GitHub
                  </a>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <LinkedInIcon className="h-4 w-4" /> LinkedIn
                  </a>
                  <a
                    href={PROFILE.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                    style={{ borderColor: "var(--border)" }}
                  >
                    Facebook <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </section>
      </main>

      <footer className="border-t py-6" style={{ borderColor: "var(--border)" }}>
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs sm:flex-row sm:px-8" style={{ color: "var(--fg-muted)" }}>
          <p>© 2026 {PROFILE.name}</p>
          <div className="flex items-center gap-5 font-mono">
            <Link href="/cv" className="hover:text-[var(--fg)]">cv</Link>
            <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--fg)]">github</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--fg)]">linkedin</a>
            <a href="#top" className="hover:text-[var(--fg)]">top ↑</a>
          </div>
        </div>
      </footer>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSelectProject={(slug) => {
          const found = PROJECTS.find((p) => p.slug === slug);
          if (found) setActiveProject(found);
        }}
      />

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
      <CertModal cert={activeCert} onClose={() => setActiveCert(null)} />
      <JarvisAssistant
        open={jarvisOpen}
        onOpenChange={setJarvisOpen}
        onExecuteAction={executeJarvisAction}
      />
    </div>
  );
}
