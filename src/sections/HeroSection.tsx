"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Check, Copy } from "lucide-react";
import { PROFILE } from "@/data/portfolio";

export function HeroSection() {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <section id="home" className="relative pb-12 pt-10 sm:pb-16 sm:pt-14">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs tracking-wide" style={{ color: "var(--muted)" }}>
            Cumilla, Bangladesh · CSE @ BAIUST · Open to Internships &amp; Teams
          </p>

          <h1 className="mt-4 font-serif text-4xl leading-[1.06] tracking-tight sm:text-[3.35rem]">
            {PROFILE.name} — software engineer building web systems from schema to interface.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed sm:text-[16.5px]" style={{ color: "var(--muted)" }}>
            {PROFILE.tagline}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#work"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-5 text-sm font-medium transition-opacity hover:opacity-90"
              style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
            >
              Selected Work <ArrowDownRight className="h-4 w-4" />
            </a>

            <Link
              href="/cv"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-4 text-sm font-medium transition-colors hover:opacity-80"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              Curriculum Vitae <ArrowUpRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex min-h-11 items-center gap-2 px-2 font-mono text-xs underline-offset-4 hover:underline"
              style={{ color: "var(--muted)" }}
            >
              {copiedEmail ? (
                <>
                  <Check className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                  Copied email
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  {PROFILE.email}
                </>
              )}
            </button>
          </div>

          <div
            className="mt-10 grid grid-cols-1 gap-4 border-t pt-5 text-xs sm:grid-cols-3"
            style={{ borderColor: "var(--border)", color: "var(--muted)" }}
          >
            <div>
              <span className="block font-mono text-[10.5px] uppercase tracking-wider">Education</span>
              <span className="mt-1 block text-sm font-medium" style={{ color: "var(--ink)" }}>
                B.Sc. CSE · BAIUST
              </span>
            </div>
            <div>
              <span className="block font-mono text-[10.5px] uppercase tracking-wider">Primary Stack</span>
              <span className="mt-1 block text-sm font-medium" style={{ color: "var(--ink)" }}>
                Next.js · Django · Postgres
              </span>
            </div>
            <div>
              <span className="block font-mono text-[10.5px] uppercase tracking-wider">Open Source</span>
              <span className="mt-1 block text-sm font-medium whitespace-nowrap" style={{ color: "var(--ink)" }}>
                24 Public GitHub Repos
              </span>
            </div>
          </div>
        </div>

        <div className="relative lg:col-span-5">
          {/* Restrained botanical sakura sprig */}
          <svg
            viewBox="0 0 180 140"
            aria-hidden="true"
            className="pointer-events-none absolute -top-5 -right-3 z-10 h-24 w-32 opacity-70"
          >
            <path
              d="M178 14 Q 126 24 88 64 Q 58 92 26 98"
              fill="none"
              stroke="rgba(161, 98, 7, 0.45)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {[
              { cx: 148, cy: 20, r: 8, c: "#fbcfe8" },
              { cx: 118, cy: 36, r: 9, c: "#f9a8d4" },
              { cx: 86, cy: 62, r: 9.5, c: "#fbcfe8" },
              { cx: 52, cy: 86, r: 7.5, c: "#f9a8d4" },
            ].map((b, i) => (
              <g key={i} transform={`translate(${b.cx}, ${b.cy})`}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse
                    key={deg}
                    cx="0"
                    cy={-b.r * 0.5}
                    rx={b.r * 0.36}
                    ry={b.r * 0.54}
                    fill={b.c}
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r={b.r * 0.22} fill="#f43f5e" opacity="0.5" />
              </g>
            ))}
          </svg>

          <figure
            className="overflow-hidden rounded-xl border p-2"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg">
              <Image
                src={PROFILE.portrait}
                alt={PROFILE.name}
                fill
                priority
                className="object-cover object-top"
                sizes="(max-width: 1024px) 100vw, 400px"
              />
            </div>
            <figcaption className="flex items-center justify-between px-1.5 pt-2.5 pb-1 font-mono text-[11px]">
              <span>23°27′N · Cumilla</span>
              <span style={{ color: "var(--muted)" }}>Level 3 · Term 2</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
