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

export function ProjectsSection() {
  const [category, setCategory] = useState<"All" | ProjectCategory>("All");
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  const visible = category === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === category);
  const featured = visible.filter((p) => p.featured && p.previewImage);
  const compact = visible.filter((p) => !(p.featured && p.previewImage));

  return (
    <section id="work" className="border-t py-12 sm:py-16" style={{ borderColor: "var(--border)" }}>
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
            Selected Work
          </p>
          <h2 className="section-heading mt-2 font-semibold">
            Projects built and deployed.{" "}
            <span className="font-normal" style={{ color: "var(--muted)" }}>
              Click any card for architecture notes.
            </span>
          </h2>
        </div>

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
                className="min-h-10 rounded-lg border px-3 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: active ? "var(--ink)" : "var(--card)",
                  color: active ? "var(--bg)" : "var(--muted)",
                  borderColor: active ? "var(--ink)" : "var(--border)",
                }}
              >
                {item}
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
              className="group flex flex-col justify-between overflow-hidden rounded-xl border transition-colors"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              <div>
                <button
                  type="button"
                  onClick={() => setSelected(project)}
                  aria-label={`Inspect ${project.title}`}
                  className="block w-full border-b text-left"
                  style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
                >
                  <div
                    className="flex items-center justify-between border-b px-3.5 py-2 font-mono text-[11px]"
                    style={{ borderColor: "var(--border)", color: "var(--muted)" }}
                  >
                    <span className="truncate">{project.liveUrl?.replace("https://", "") ?? project.slug}</span>
                    <span>Inspect ↗</span>
                  </div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={project.previewImage!}
                      alt={`${project.title} preview`}
                      fill
                      className="thumb-zoom object-cover object-top"
                      sizes="(max-width: 768px) 100vw, 480px"
                    />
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
                    Details →
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {compact.length > 0 && (
        <div className="mt-8">
          <p className="mb-3 font-mono text-xs uppercase tracking-widest" style={{ color: "var(--muted)" }}>
            Additional Repositories
          </p>
          <div className="divide-y rounded-xl border" style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}>
            {compact.map((project) => (
              <div
                key={project.slug}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-5"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold">{project.title}</h3>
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
      )}

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
