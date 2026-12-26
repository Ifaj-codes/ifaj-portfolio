"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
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

  const visible = category === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === category);
  const featured = visible.filter((p) => p.featured && p.previewImage);
  const compact = visible.filter((p) => !(p.featured && p.previewImage));

  return (
    <section id="work" className="border-t py-14 sm:py-16" style={{ borderColor: "var(--border)" }}>
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>
            Selected Work
          </p>
          <h2 className="mt-2 font-serif text-3xl leading-tight tracking-tight sm:text-4xl">
            Production systems &amp; repositories.
          </h2>
        </div>

        <div className="flex flex-wrap gap-4 border-b pb-1" style={{ borderColor: "var(--border)" }} role="tablist" aria-label="Filter projects">
          {CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(item)}
                className="relative pb-2 text-xs font-medium transition-colors"
                style={{
                  color: active ? "var(--ink)" : "var(--muted)",
                  borderBottom: active ? "2px solid var(--accent)" : "2px solid transparent",
                }}
              >
                {item}
                <span className="ml-1 font-mono text-[10px] opacity-60">{getCount(item)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {featured.length > 0 && (
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
          {featured.map((project) => (
            <article key={project.slug} className="group flex flex-col justify-between">
              <div>
                <button
                  type="button"
                  onClick={() => setSelected(project)}
                  aria-label={`Inspect ${project.title}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden rounded-lg border text-left"
                  style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
                >
                  <Image
                    src={project.previewImage!}
                    alt={`${project.title} preview`}
                    fill
                    className="thumb-zoom object-cover object-top"
                    sizes="(max-width: 768px) 100vw, 480px"
                  />
                </button>

                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold tracking-tight">{project.title}</h3>
                  <span className="font-mono text-[11px]" style={{ color: "var(--muted)" }}>
                    {project.category}
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium" style={{ color: "var(--accent)" }}>
                  {project.subtitle}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                  {project.summary}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4 border-t pt-3 text-xs" style={{ borderColor: "var(--border)" }}>
                <span className="font-mono text-[11px]" style={{ color: "var(--muted)" }}>
                  {project.stack.slice(0, 4).join(" · ")}
                </span>
                <div className="ml-auto flex items-center gap-3 font-medium">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      Live <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:underline"
                    style={{ color: "var(--muted)" }}
                  >
                    <GitHubIcon className="h-3.5 w-3.5" /> Code
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelected(project)}
                    className="inline-flex items-center font-mono text-xs underline-offset-4 hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    Case Study →
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Clean horizontal repository index */}
      <div className="mt-12">
        <p className="mb-3 font-mono text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>
          {compact.length > 0 ? "Additional Systems & Archive" : "All Systems Index"}
        </p>
        <div className="divide-y border-y" style={{ borderColor: "var(--border)" }}>
          {(compact.length > 0 ? compact : visible).map((project) => (
            <div
              key={project.slug}
              className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h3 className="text-sm font-semibold">{project.title}</h3>
                  <span className="font-mono text-[11px]" style={{ color: "var(--muted)" }}>
                    {project.category} · {project.stack.slice(0, 3).join(", ")}
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                  {project.summary}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-4 text-xs font-medium">
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                  style={{ color: "var(--muted)" }}
                >
                  <GitHubIcon className="h-3.5 w-3.5" /> Repo
                </a>
                <button
                  type="button"
                  onClick={() => setSelected(project)}
                  className="font-mono text-xs hover:underline"
                  style={{ color: "var(--accent)" }}
                >
                  Details →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
