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
    <section id="home" className="pb-8 pt-8 sm:pt-12">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11.5px]"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <Globe className="globe-spin h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
            <span>Located in {PROFILE.location}</span>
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
                className="inline-flex min-h-11 items-center gap-2 rounded-lg px-5 text-sm font-medium transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
              >
                Selected Work <ArrowDownRight className="h-4 w-4" />
              </a>
            </Magnetic>

            <Magnetic strength={0.2}>
              <Link
                href="/cv"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-4 text-sm font-medium transition-colors hover:opacity-80"
                style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
              >
                Printable CV <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Magnetic>

            <button
              type="button"
              onClick={copyEmail}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-3.5 font-mono text-xs transition-colors hover:opacity-80"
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
              <p className="mt-1 text-sm font-medium">20+ Public GitHub Repos</p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                03 · Stack
              </p>
              <p className="mt-1 text-sm font-medium">Next.js · Django · Postgres</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5" style={{ perspective: "900px" }}>
          <div
            ref={cardRef}
            onMouseMove={onCardMove}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
            className="overflow-hidden rounded-2xl border p-2.5 transition-transform duration-200 ease-out"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl">
              <Image
                src={PROFILE.portrait}
                alt={PROFILE.name}
                fill
                priority
                className="object-cover object-top"
                sizes="(max-width: 1024px) 100vw, 400px"
              />
            </div>
            <div className="flex items-center justify-between px-2 pt-3 pb-1 font-mono text-[11px]">
              <span>{PROFILE.name}</span>
              <span style={{ color: "var(--muted)" }}>Level 3 · Term 2</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dennis Snellenberg inspired marquee ribbon */}
      <div
        className="marquee-wrap mt-12 overflow-hidden border-y py-3"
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
