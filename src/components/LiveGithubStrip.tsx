"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, GitBranch, Star } from "lucide-react";
import { GitHubIcon } from "@/components/BrandIcons";

interface RepoSummary {
  name: string;
  description: string;
  language: string;
  stars: number;
  url: string;
  updatedAt: string;
}

interface GithubTelemetry {
  username: string;
  publicRepos: number;
  followers: number;
  topLanguages: string[];
  recentRepos: RepoSummary[];
  unavailable?: boolean;
}

export function LiveGithubStrip() {
  const [data, setData] = useState<GithubTelemetry | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/github")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: GithubTelemetry | null) => {
        if (active && d && !d.unavailable) setData(d);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  if (!data || data.recentRepos.length === 0) return null;

  return (
    <div
      className="mt-8 rounded-xl border p-4 sm:p-5"
      style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
          <GitHubIcon className="h-4 w-4" />
          <span className="font-semibold">Live GitHub Telemetry</span>
          <span style={{ color: "var(--muted)" }}>· @{data.username}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="rounded-md border px-2 py-0.5" style={{ borderColor: "var(--border)", color: "var(--ink)" }}>
            {data.publicRepos} Public Repos
          </span>
          {data.topLanguages.slice(0, 3).map((lang) => (
            <span
              key={lang}
              className="rounded-md border px-2 py-0.5"
              style={{ borderColor: "var(--border)", color: "var(--accent)" }}
            >
              {lang}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {data.recentRepos.map((repo) => (
          <a
            key={repo.name}
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-lg border p-3 transition-colors hover:opacity-85"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div>
              <div className="flex items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5 truncate font-mono text-xs font-semibold">
                  <GitBranch className="h-3 w-3 shrink-0" style={{ color: "var(--accent)" }} />
                  {repo.name}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug" style={{ color: "var(--muted)" }}>
                {repo.description}
              </p>
            </div>

            <div className="mt-2.5 flex items-center justify-between font-mono text-[10px]" style={{ color: "var(--muted)" }}>
              <span>{repo.language}</span>
              <span className="inline-flex items-center gap-2">
                {repo.stars > 0 && (
                  <span className="inline-flex items-center gap-0.5">
                    <Star className="h-2.5 w-2.5" /> {repo.stars}
                  </span>
                )}
                <span>{repo.updatedAt}</span>
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
