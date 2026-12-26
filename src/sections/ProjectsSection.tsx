"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Plus } from "lucide-react";
import { GitHubIcon } from "@/components/BrandIcons";
import { ProjectModal } from "@/components/ProjectModal";
import { PROJECTS, type ProjectCategory, type ProjectItem } from "@/data/portfolio";

const CATEGORIES: ("All" | ProjectCategory)[] = [
  "All",
  "Full-Stack",
  "Backend & Python",
  "Frontend & Tools",
];

function getCount(cat: "All" | ProjectCategory): string {
  const n = cat === "All" ? PROJECTS.length : PROJECTS.filter((p) => p.category === cat).length;
  return n < 10 ? `0${n}` : String(n);
}

export function ProjectsSection({ initialProjectSlug }: { initialProjectSlug?: string | null } = {}) {
  const [category, setCategory] = useState<"All" | ProjectCategory>("All");
  const [selected, setSelected] = useState<ProjectItem | null>(() =>
    initialProjectSlug ? (PROJECTS.find((p) => p.slug === initialProjectSlug) ?? null) : null,
  );
  const [hovered, setHovered] = useState<ProjectItem | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });

  const visible = category === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === category);
  const featured = visible.filter((p) => p.featured && p.previewImage);
  const compact = visible.filter((p) => !(p.featured && p.previewImage));

  const onRowMove = (e: React.MouseEvent<HTMLDivElement>) => {
    setCursor({ x: e.clientX, y: e.clientY });
  };

  return (
    <section id="work" className="border-t py-12 sm:py-16" style={{ borderColor: "var(--border)" }}>
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
            04 // Selected Work
          </p>
          <h2 className="section-heading mt-2 font-semibold">
            Projects built and deployed.{" "}
            <span className="font-normal" style={{ color: "var(--muted)" }}>
              Click any card for architecture notes.
            </span>
          </h2>
        </div>

        {/* Tamal Sen style filter buttons with superscript counts */}
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter projects">
          {CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(item)}
                className="min-h-10 rounded-xl border px-3.5 text-xs font-medium transition-all"
                style={{
                  backgroundColor: active ? "var(--ink)" : "var(--card)",
                  color: active ? "var(--bg)" : "var(--muted)",
                  borderColor: active ? "var(--ink)" : "var(--border)",
                }}
              >
                {item}
                <sup className="ml-1 font-mono text-[9.5px] opacity-75">{getCount(item)}</sup>
              </button>
            );
          })}
        </div>
      </div>

      {featured.length > 0 && (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {featured.map((project) => (
            <article
              key={project.slug}
              className="group card-elevated flex flex-col justify-between overflow-hidden rounded-2xl border hover:-translate-y-1"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              <div>
                <button
                  type="button"
                  onClick={() => setSelected(project)}
                  aria-label={`Inspect ${project.title}`}
                  className="relative block w-full border-b text-left"
                  style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
                >
                  <div
                    className="flex items-center justify-between gap-2 border-b px-3.5 py-2 font-mono text-[11px]"
                    style={{ borderColor: "var(--border)", color: "var(--muted)" }}
                  >
                    <span className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-rose-400/75" />
                      <span className="h-2 w-2 rounded-full bg-amber-400/75" />
                      <span className="h-2 w-2 rounded-full bg-emerald-400/75" />
                    </span>
                    <span className="truncate">{project.liveUrl?.replace("https://", "") ?? project.slug}</span>
                    <span className="shrink-0">Inspect ↗</span>
                  </div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={project.previewImage!}
                      alt={`${project.title} preview`}
                      fill
                      className="thumb-zoom object-cover object-top"
                      sizes="(max-width: 768px) 100vw, 480px"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full border opacity-0 shadow-sm transition-all duration-200 group-hover:opacity-100"
                      style={{ backgroundColor: "var(--ink)", color: "var(--bg)", borderColor: "var(--border)" }}
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                  </div>
                </button>

                <div className="p-5">
                  <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                    {project.category}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold tracking-tight">{project.title}</h3>
                  <p className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
                    {project.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                    {project.summary}
                  </p>
                </div>
              </div>

              <div className="border-t px-5 py-3.5" style={{ borderColor: "var(--border)" }}>
                <p className="font-mono text-[11px]" style={{ color: "var(--muted)" }}>
                  {project.stack.slice(0, 4).join(" · ")}
                </p>
                <div className="mt-2.5 flex items-center gap-4 text-xs font-medium">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-1 hover:underline"
                    >
                      Live <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1 hover:underline"
                    style={{ color: "var(--muted)" }}
                  >
                    <GitHubIcon className="h-3.5 w-3.5" /> Code
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelected(project)}
                    className="ml-auto inline-flex min-h-9 items-center font-mono text-xs hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    <span className="group-hover:hidden">Details →</span>
                    <span className="hidden group-hover:inline">Show project —</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Dennis Snellenberg style editorial row list with floating cursor preview */}
      <div className="mt-10" onMouseMove={onRowMove}>
        <p className="mb-3 font-mono text-xs uppercase tracking-widest" style={{ color: "var(--muted)" }}>
          {compact.length > 0 ? "Additional Repositories & Archive" : "All Repositories Quick Index"}
        </p>
        <div
          className="card-elevated divide-y overflow-hidden rounded-2xl border"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
        >
          {(compact.length > 0 ? compact : visible).map((project) => (
            <div
              key={project.slug}
              onMouseEnter={() => setHovered(project)}
              onMouseLeave={() => setHovered(null)}
              className="group flex flex-col justify-between gap-3 p-4 transition-colors sm:flex-row sm:items-center sm:px-6"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="min-w-0 transition-transform duration-200 group-hover:translate-x-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-base font-semibold tracking-tight">{project.title}</h3>
                  <span
                    className="rounded px-2 py-0.5 font-mono text-[10.5px]"
                    style={{ backgroundColor: "var(--surface)", color: "var(--muted)" }}
                  >
                    {project.category}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                  {project.summary}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3 text-xs font-medium">
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1 hover:underline"
                  style={{ color: "var(--muted)" }}
                >
                  <GitHubIcon className="h-3.5 w-3.5" /> Repo
                </a>
                <button
                  type="button"
                  onClick={() => setSelected(project)}
                  className="inline-flex min-h-9 items-center font-mono text-xs hover:underline"
                  style={{ color: "var(--accent)" }}
                >
                  Details →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating cursor-following preview card (desktop pointer only) */}
      {hovered && (
        <div
          className="pointer-events-none fixed z-50 hidden -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border p-2 shadow-xl lg:block"
          style={{
            left: cursor.x + 150,
            top: cursor.y - 30,
            width: 240,
            backgroundColor: "var(--card)",
            borderColor: "var(--border-strong)",
          }}
          aria-hidden="true"
        >
          {hovered.previewImage ? (
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg">
              <Image
                src={hovered.previewImage}
                alt=""
                fill
                className="object-cover object-top"
                sizes="240px"
              />
              <span
                className="absolute right-2 bottom-2 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium"
                style={{ backgroundColor: "var(--accent-2)", color: "#ffffff" }}
              >
                View
              </span>
            </div>
          ) : (
            <div className="rounded-lg p-3" style={{ backgroundColor: "var(--surface)" }}>
              <p className="font-mono text-[10px] uppercase" style={{ color: "var(--accent)" }}>
                {hovered.category}
              </p>
              <p className="mt-1 text-xs font-semibold">{hovered.title}</p>
              <p className="mt-1 font-mono text-[10px]" style={{ color: "var(--muted)" }}>
                {hovered.stack.slice(0, 3).join(" · ")}
              </p>
            </div>
          )}
        </div>
      )}

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
