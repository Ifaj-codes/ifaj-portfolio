"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Check, Copy, Layers, Server, X } from "lucide-react";
import { GitHubIcon } from "./BrandIcons";
import type { ProjectItem } from "@/data/portfolio";

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  if (!project) return null;

  const copyCredential = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      window.setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border p-6 shadow-xl sm:p-8 [scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.38)_transparent]"
        style={{ backgroundColor: "var(--card)", borderColor: "var(--border-strong)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b pb-4" style={{ borderColor: "var(--border)" }}>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest" style={{ color: "var(--accent)" }}>
              {project.category}
            </p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight">{project.title}</h3>
            <p className="mt-0.5 text-sm" style={{ color: "var(--muted)" }}>
              {project.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project dialog"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border transition-colors hover:opacity-80"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {project.previewImage && (
          <div
            className="relative mt-5 aspect-[16/10] w-full overflow-hidden rounded-xl border"
            style={{ borderColor: "var(--border)" }}
          >
            <Image
              src={project.previewImage}
              alt={`${project.title} preview`}
              fill
              className="object-cover object-top"
              sizes="(max-width: 768px) 100vw, 640px"
            />
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border p-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
            <p className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
              Scope &amp; Goal
            </p>
            <p className="mt-1.5 text-sm leading-relaxed">{project.summary}</p>
          </div>

          <div className="rounded-xl border p-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
            <p className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
              <Layers className="h-3.5 w-3.5" /> System Architecture
            </p>
            <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
              {project.architecture}
            </p>
          </div>
        </div>

        {project.architectureFlow && project.architectureFlow.length > 0 && (
          <div className="mt-5 rounded-xl border p-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
            <p className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
              System Topology Flow
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {project.architectureFlow.map((node, idx) => (
                <div key={node} className="flex items-center gap-2">
                  <span
                    className="rounded-lg border px-3 py-1.5 font-mono text-[11px] font-medium"
                    style={{ backgroundColor: "var(--bg)", borderColor: "var(--border-strong)", color: "var(--ink)" }}
                  >
                    {node}
                  </span>
                  {idx < project.architectureFlow!.length - 1 && (
                    <span className="font-mono text-xs font-semibold" style={{ color: "var(--accent)" }} aria-hidden="true">
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 rounded-xl border p-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
          <p className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            Key Engineering Outcomes
          </p>
          <ul className="mt-2.5 space-y-2">
            {project.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border px-2 py-0.5 font-mono text-[11px]"
              style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)", color: "var(--muted)" }}
            >
              {tech}
            </span>
          ))}
        </div>

        {project.demoAccounts && project.demoAccounts.length > 0 && (
          <div className="mt-5 rounded-xl border p-4" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
            <p className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
              Demo Login Credentials
            </p>
            <div className="mt-2.5 space-y-2">
              {project.demoAccounts.map((cred) => (
                <div
                  key={cred.role + cred.email}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
                  style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
                >
                  <div className="min-w-0">
                    <span className="font-semibold">{cred.role}:</span>{" "}
                    <code className="font-mono" style={{ color: "var(--muted)" }}>
                      {cred.email}
                    </code>{" "}
                    <span style={{ color: "var(--muted)" }}>/</span>{" "}
                    <code className="font-mono" style={{ color: "var(--muted)" }}>
                      {cred.password}
                    </code>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyCredential(`${cred.role}-email`, cred.email)}
                      className="inline-flex h-7 items-center gap-1 rounded-md border px-2 font-mono text-[10.5px] transition-opacity hover:opacity-80"
                      style={{ borderColor: "var(--border)" }}
                    >
                      {copiedField === `${cred.role}-email` ? (
                        <Check className="h-3 w-3" style={{ color: "var(--accent)" }} />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      Email
                    </button>
                    <button
                      type="button"
                      onClick={() => copyCredential(`${cred.role}-pass`, cred.password)}
                      className="inline-flex h-7 items-center gap-1 rounded-md border px-2 font-mono text-[10.5px] transition-opacity hover:opacity-80"
                      style={{ borderColor: "var(--border)" }}
                    >
                      {copiedField === `${cred.role}-pass` ? (
                        <Check className="h-3 w-3" style={{ color: "var(--accent)" }} />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      Pass
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2.5 border-t pt-5" style={{ borderColor: "var(--border)" }}>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-medium transition-opacity hover:opacity-90"
              style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
            >
              Live Demo <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors hover:opacity-80"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            <GitHubIcon className="h-4 w-4" /> GitHub Repo
          </a>
          {project.secondaryRepoUrl && (
            <a
              href={project.secondaryRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors hover:opacity-80"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              <GitHubIcon className="h-4 w-4" /> {project.secondaryRepoLabel ?? "Secondary Repo"}
            </a>
          )}
          {project.apiUrl && (
            <a
              href={project.apiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors hover:opacity-80"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              <Server className="h-4 w-4" /> API Endpoint
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
