"use client";

import { useEffect } from "react";
import Image from "next/image";
import { ArrowUpRight, CheckCircle2, Layers, Server, X } from "lucide-react";
import { GitHubIcon } from "./BrandIcons";
import { FrameArchDiagram } from "./FrameArchDiagram";
import type { ProjectItem } from "@/data/portfolio";

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border p-6 shadow-2xl sm:p-8"
        style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-strong)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--border)" }}>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest" style={{ color: "var(--accent)" }}>
              {project.category}
            </p>
            <h3 className="mt-1.5 text-2xl font-semibold tracking-tight sm:text-3xl">{project.title}</h3>
            <p className="mt-1 text-sm" style={{ color: "var(--fg-muted)" }}>
              {project.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project dialog"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center border transition-colors hover:bg-[var(--bg-subtle)]"
            style={{ borderColor: "var(--border)" }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {project.previewImage && (
          <div className="relative mt-5 aspect-[16/10] w-full overflow-hidden border" style={{ borderColor: "var(--border)" }}>
            <Image
              src={project.previewImage}
              alt={`${project.title} live preview`}
              fill
              className="object-cover object-top"
              sizes="(max-width: 768px) 100vw, 640px"
            />
          </div>
        )}
        {!project.previewImage && project.diagramType === "frame-arch" && (
          <div className="mt-5 overflow-hidden border" style={{ borderColor: "var(--border)" }}>
            <FrameArchDiagram />
          </div>
        )}

        <p className="mt-5 text-sm leading-relaxed sm:text-base">{project.summary}</p>

        <div className="mt-5 border-l-2 pl-4" style={{ borderColor: "var(--accent)" }}>
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            <Layers className="h-4 w-4" /> System Architecture
          </p>
          <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--fg-muted)" }}>
            {project.architecture}
          </p>
        </div>

        <ul className="mt-5 space-y-2">
          {project.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--ok)" }} />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <p className="mt-5 font-mono text-xs leading-relaxed" style={{ color: "var(--fg-muted)" }}>
          Stack: {project.stack.join(" · ")}
        </p>

        <div className="mt-6 flex flex-wrap gap-3 border-t pt-5" style={{ borderColor: "var(--border)" }}>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 px-4 text-sm font-medium transition-opacity hover:opacity-90"
              style={{ backgroundColor: "var(--accent)", color: "var(--accent-fg)" }}
            >
              Live Site <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
          {project.apiUrl && (
            <a
              href={project.apiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 border px-4 text-sm font-medium hover:bg-[var(--bg-subtle)]"
              style={{ borderColor: "var(--border-strong)" }}
            >
              <Server className="h-4 w-4" /> Live API <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 border px-4 text-sm font-medium hover:bg-[var(--bg-subtle)]"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <GitHubIcon className="h-4 w-4" /> Source <ArrowUpRight className="h-4 w-4" />
          </a>
          {project.secondaryRepoUrl && (
            <a
              href={project.secondaryRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 border px-4 text-sm font-medium hover:bg-[var(--bg-subtle)]"
              style={{ borderColor: "var(--border-strong)" }}
            >
              <GitHubIcon className="h-4 w-4" /> {project.secondaryRepoLabel ?? "Secondary Repo"} <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
