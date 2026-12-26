"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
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
    <div className="mt-10 border-t pt-6" style={{ borderColor: "var(--border)" }}>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 font-mono text-xs">
        <div className="flex items-center gap-2">
          <GitHubIcon className="h-3.5 w-3.5" />
          <span className="font-medium">Recent GitHub Activity</span>
          <span style={{ color: "var(--muted)" }}>· @{data.username}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3" style={{ color: "var(--muted)" }}>
          <span>{data.publicRepos} Public Repos</span>
          <span>·</span>
          <span>{data.topLanguages.slice(0, 3).join(" / ")}</span>
        </div>
      </div>

      <div className="divide-y border-y" style={{ borderColor: "var(--border)" }}>
        {data.recentRepos.map((repo) => (
          <a
            key={repo.name}
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid grid-cols-1 items-baseline gap-2 py-3 text-sm transition-colors hover:opacity-80 sm:grid-cols-12"
            style={{ borderColor: "var(--border)" }}
          >
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold sm:col-span-4">
              {repo.name}
              <ArrowUpRight className="h-3 w-3 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
            <span className="truncate text-xs sm:col-span-5" style={{ color: "var(--muted)" }}>
              {repo.description}
            </span>
            <span className="whitespace-nowrap font-mono text-[11px] sm:col-span-3 sm:text-right" style={{ color: "var(--muted)" }}>
              {repo.language} · {repo.updatedAt}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
