"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, Copy, ExternalLink, FileText, Layers, X } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { GitHubIcon, LinkedInIcon } from "@/components/BrandIcons";
import { CERTIFICATES, EDUCATION, PROFILE, PROJECTS, SKILL_GROUPS, type ProjectCategory } from "@/data/portfolio";

export type OsTab = "about" | "projects" | "stack" | "education" | "credentials" | "contact";

interface IfajOsOverlayProps {
  open: boolean;
  activeTab: OsTab;
  onTabChange: (tab: OsTab) => void;
  onClose: () => void;
  onSwitch2D: () => void;
}

const TABS: { id: OsTab; label: string }[] = [
  { id: "projects", label: "Projects" },
  { id: "about", label: "About" },
  { id: "stack", label: "Stack" },
  { id: "education", label: "Education" },
  { id: "credentials", label: "Credentials" },
  { id: "contact", label: "Contact" },
];

const CATEGORIES: ("All" | ProjectCategory)[] = ["All", "Full-Stack", "Backend & Python", "Frontend & Tools"];

export function IfajOsOverlay({ open, activeTab, onTabChange, onClose, onSwitch2D }: IfajOsOverlayProps) {
  const [projFilter, setProjFilter] = useState<"All" | ProjectCategory>("All");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const filteredProjects =
    projFilter === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === projFilter);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="IfajOS interactive desktop"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{ backgroundColor: "var(--card)", borderColor: "var(--border-strong)", color: "var(--ink)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Window Top Title Bar */}
        <div
          className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b px-4 py-3"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium hover:opacity-80"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" /> 3D Room
            </button>
            <div className="font-mono text-xs">
              <span className="font-semibold">IfajOS</span>
              <span className="mx-2 opacity-40">/</span>
              <span style={{ color: "var(--muted)" }}>{PROFILE.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSwitch2D}
              className="inline-flex min-h-9 items-center rounded-lg border px-2.5 text-xs font-medium hover:opacity-80"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              Classic 2D Page
            </button>
            <Link
              href="/cv"
              className="inline-flex min-h-9 items-center gap-1 rounded-lg px-3 text-xs font-medium hover:opacity-90"
              style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
            >
              <FileText className="h-3.5 w-3.5" /> CV
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close IfajOS monitor"
              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border hover:opacity-80"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* OS Navigation Tabs */}
        <div
          className="flex shrink-0 gap-1 overflow-x-auto border-b px-4 py-2.5"
          style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
          role="tablist"
        >
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(t.id)}
                className="shrink-0 rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors"
                style={{
                  backgroundColor: active ? "var(--ink)" : "transparent",
                  color: active ? "var(--bg)" : "var(--muted)",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Window Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {activeTab === "projects" && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">Selected Projects</h2>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    Full-stack, backend Python/Django, and frontend builds
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setProjFilter(cat)}
                      className="rounded-md border px-2.5 py-1 font-mono text-[11px]"
                      style={{
                        backgroundColor: projFilter === cat ? "var(--accent)" : "var(--surface)",
                        color: projFilter === cat ? "#ffffff" : "var(--muted)",
                        borderColor: projFilter === cat ? "var(--accent)" : "var(--border)",
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredProjects.map((p) => (
                  <div
                    key={p.slug}
                    className="flex flex-col justify-between rounded-xl border p-4"
                    style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
                  >
                    <div>
                      {p.previewImage && (
                        <div
                          className="relative mb-3 aspect-[16/9] w-full overflow-hidden rounded-lg border"
                          style={{ borderColor: "var(--border)" }}
                        >
                          <Image
                            src={p.previewImage}
                            alt={`${p.title} preview`}
                            fill
                            loading="eager"
                            className="object-cover object-top"
                            sizes="(max-width: 768px) 100vw, 380px"
                          />
                        </div>
                      )}
                      <p className="font-mono text-[10.5px] uppercase" style={{ color: "var(--accent)" }}>
                        {p.category}
                      </p>
                      <h3 className="mt-0.5 text-base font-semibold">{p.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                        {p.summary}
                      </p>
                      <div className="mt-2.5 flex items-start gap-1.5 text-[11.5px]" style={{ color: "var(--muted)" }}>
                        <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent)" }} />
                        <span>{p.architecture}</span>
                      </div>
                    </div>

                    <div className="mt-4 border-t pt-3" style={{ borderColor: "var(--border)" }}>
                      <p className="font-mono text-[10.5px]" style={{ color: "var(--muted)" }}>
                        {p.stack.slice(0, 5).join(" · ")}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium">
                        {p.liveUrl && (
                          <a
                            href={p.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:underline"
                            style={{ color: "var(--accent)" }}
                          >
                            Live Site <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                        <a
                          href={p.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 hover:underline"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" /> GitHub
                        </a>
                        {p.secondaryRepoUrl && (
                          <a
                            href={p.secondaryRepoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:underline"
                            style={{ color: "var(--muted)" }}
                          >
                            {p.secondaryRepoLabel ?? "Secondary Repo"} <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "about" && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <div
                  className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border"
                  style={{ borderColor: "var(--border)" }}
                >
                  <Image
                    src={PROFILE.portrait}
                    alt={PROFILE.name}
                    fill
                    className="object-cover object-top"
                    sizes="320px"
                  />
                </div>
              </div>
              <div className="sm:col-span-7">
                <p className="font-mono text-xs uppercase" style={{ color: "var(--accent)" }}>
                  About Me
                </p>
                <h2 className="mt-1 text-2xl font-semibold">{PROFILE.name}</h2>
                <p className="text-sm font-medium" style={{ color: "var(--muted)" }}>
                  {PROFILE.role} · BAIUST CSE (Level 3, Term 2)
                </p>
                <p className="mt-4 text-sm leading-relaxed">
                  {PROFILE.aboutLead} {PROFILE.aboutRest}
                </p>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                  {PROFILE.aboutExtra}
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link
                    href="/cv"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-medium"
                    style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
                  >
                    Open Printable CV <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-medium"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <GitHubIcon className="h-3.5 w-3.5" /> GitHub (20+ Repos)
                  </a>
                </div>
              </div>
            </div>
          )}

          {activeTab === "stack" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.category}
                  className="rounded-xl border p-4"
                  style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
                >
                  <p className="font-mono text-xs uppercase" style={{ color: "var(--accent)" }}>
                    {group.category}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-md border px-2.5 py-1 text-xs font-medium"
                        style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "education" && (
            <div className="space-y-3">
              {EDUCATION.map((item) => (
                <div
                  key={item.level}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-4"
                  style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
                >
                  <div>
                    <h3 className="text-sm font-semibold">{item.level}</h3>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>
                      {item.institution} · {item.detail} ({item.period})
                    </p>
                  </div>
                  <span
                    className="rounded-md border px-2.5 py-1 font-mono text-xs font-medium"
                    style={{ backgroundColor: "var(--card)", borderColor: "var(--border)", color: "var(--accent)" }}
                  >
                    {item.result}
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === "credentials" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {CERTIFICATES.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col justify-between rounded-xl border p-4"
                  style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
                >
                  <div>
                    {c.assetType === "image" && (
                      <div
                        className="relative mb-3 aspect-[16/10] w-full overflow-hidden rounded-lg border bg-white"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <Image src={c.assetUrl} alt={c.title} fill className="object-contain p-1" sizes="320px" />
                      </div>
                    )}
                    <p className="font-mono text-[10.5px] uppercase" style={{ color: "var(--accent)" }}>
                      {c.kind} · {c.date}
                    </p>
                    <h3 className="mt-1 text-sm font-semibold">{c.title}</h3>
                    <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
                      {c.issuer} · {c.badge}
                    </p>
                  </div>
                  <div className="mt-3">
                    <a
                      href={c.assetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                      style={{ color: "var(--accent)" }}
                    >
                      Open Certificate <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "contact" && (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                Reach out directly for software engineering internships, freelance projects, or collaboration.
              </p>
              <ContactForm compact />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={copyEmail}
                  className="flex items-center justify-between rounded-xl border p-4 text-left hover:opacity-85"
                  style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
                >
                  <div>
                    <p className="font-mono text-[10.5px] uppercase" style={{ color: "var(--muted)" }}>
                      {copied ? "Copied!" : "Email"}
                    </p>
                    <p className="mt-1 text-sm font-medium">{PROFILE.email}</p>
                  </div>
                  {copied ? (
                    <Check className="h-4 w-4" style={{ color: "var(--accent)" }} />
                  ) : (
                    <Copy className="h-4 w-4" style={{ color: "var(--muted)" }} />
                  )}
                </button>
                <div
                  className="rounded-xl border p-4"
                  style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
                >
                  <p className="font-mono text-[10.5px] uppercase" style={{ color: "var(--muted)" }}>
                    Phone &amp; Location
                  </p>
                  <p className="mt-1 text-sm font-medium">{PROFILE.phones[0]}</p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    {PROFILE.location}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border px-4 text-xs font-medium"
                  style={{ borderColor: "var(--border)" }}
                >
                  <GitHubIcon className="h-4 w-4" /> GitHub
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border px-4 text-xs font-medium"
                  style={{ borderColor: "var(--border)" }}
                >
                  <LinkedInIcon className="h-4 w-4" /> LinkedIn
                </a>
                <Link
                  href="/cv"
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg px-4 text-xs font-medium"
                  style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
                >
                  <FileText className="h-4 w-4" /> Printable CV
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
