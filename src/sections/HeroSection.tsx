"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Check, Copy, Globe } from "lucide-react";
import { Magnetic } from "@/components/Magnetic";
import { PROFILE } from "@/data/portfolio";

const MARQUEE_ITEMS = [
  "Nesar Uddin Ifaj",
  "Full-Stack Engineer",
  "Next.js & TypeScript",
  "Django & Express",
  "PostgreSQL & MongoDB",
  "BAIUST CSE",
];

export function HeroSection() {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  // Subtle 3D tilt inspired by Bruno Simon / creative studio cards
  const onCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 8, ry: px * 10 });
  };

  return (
    <section id="home" className="relative pb-8 pt-8 sm:pt-12">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px]"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span>Open to CSE Internships</span>
            </div>

            <div
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px]"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              <Globe className="globe-spin h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
              <span>{PROFILE.location}</span>
            </div>
          </div>

          <h1 className="hero-display mt-5 font-semibold">
            {PROFILE.name}.{" "}
            <span className="font-serif font-normal italic" style={{ color: "var(--accent)" }}>
              Full-stack
            </span>{" "}
            web engineer.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed sm:text-[17px]" style={{ color: "var(--muted)" }}>
            {PROFILE.tagline}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Magnetic>
              <a
                href="#work"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl px-5 text-sm font-medium shadow-md transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
              >
                Selected Work <ArrowDownRight className="h-4 w-4" />
              </a>
            </Magnetic>

            <Magnetic strength={0.2}>
              <Link
                href="/cv"
                className="card-elevated inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-4 text-sm font-medium"
                style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
              >
                Printable CV <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Magnetic>

            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 font-mono text-xs transition-colors hover:opacity-80"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              {copiedEmail ? (
                <>
                  <Check className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" style={{ color: "var(--muted)" }} />
                  {PROFILE.email}
                </>
              )}
            </button>
          </div>

          <div
            className="mt-10 grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-3"
            style={{ borderColor: "var(--border)" }}
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                01 · Studying
              </p>
              <p className="mt-1 text-sm font-medium">B.Sc. CSE · BAIUST</p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                02 · Codebase
              </p>
              <p className="mt-1 text-sm font-medium">23 Public GitHub Repos</p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                03 · Stack
              </p>
              <p className="mt-1 text-sm font-medium">Next.js · Django · Postgres</p>
            </div>
          </div>
        </div>

        <div className="relative lg:col-span-5" style={{ perspective: "900px" }}>
          {/* Delicate botanical cherry blossom branch peeking from top-right frame */}
          <svg
            viewBox="0 0 180 140"
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 -right-4 z-10 h-28 w-36 opacity-85"
          >
            <path
              d="M178 14 Q 126 24 88 64 Q 58 92 26 98"
              fill="none"
              stroke="rgba(161, 98, 7, 0.5)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M118 42 Q 112 18 96 10"
              fill="none"
              stroke="rgba(161, 98, 7, 0.42)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {[
              { cx: 148, cy: 20, r: 9, c: "#fbcfe8" },
              { cx: 118, cy: 36, r: 10, c: "#f9a8d4" },
              { cx: 95, cy: 14, r: 7.5, c: "#fecdd3" },
              { cx: 86, cy: 62, r: 11, c: "#fbcfe8" },
              { cx: 52, cy: 86, r: 8.5, c: "#f9a8d4" },
              { cx: 28, cy: 96, r: 6.5, c: "#fecdd3" },
            ].map((b, i) => (
              <g key={i} transform={`translate(${b.cx}, ${b.cy})`}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse
                    key={deg}
                    cx="0"
                    cy={-b.r * 0.52}
                    rx={b.r * 0.38}
                    ry={b.r * 0.58}
                    fill={b.c}
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r={b.r * 0.24} fill="#f43f5e" opacity="0.55" />
              </g>
            ))}
          </svg>

          <div
            ref={cardRef}
            onMouseMove={onCardMove}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
            className="card-elevated overflow-hidden rounded-3xl border p-2.5 transition-transform duration-200 ease-out"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border-strong)",
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl">
              <Image
                src={PROFILE.portrait}
                alt={PROFILE.name}
                fill
                priority
                className="object-cover object-top"
                sizes="(max-width: 1024px) 100vw, 400px"
              />
            </div>
            <div className="flex items-center justify-between px-2.5 pt-3 pb-1.5 font-mono text-[11px]">
              <span>{PROFILE.name}</span>
              <span style={{ color: "var(--accent)" }}>Level 3 · Term 2</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dennis Snellenberg inspired marquee ribbon with soft edge fade */}
      <div
        className="marquee-wrap marquee-mask mt-12 overflow-hidden border-y py-3.5"
        style={{ borderColor: "var(--border)" }}
        aria-hidden="true"
      >
        <div className="marquee-track font-mono text-xs uppercase tracking-[0.2em]" style={{ color: "var(--muted)" }}>
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
              {MARQUEE_ITEMS.map((item) => (
                <span key={`${dup}-${item}`} className="flex items-center gap-8">
                  <span>{item}</span>
                  <span style={{ color: "var(--accent)" }}>—</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
