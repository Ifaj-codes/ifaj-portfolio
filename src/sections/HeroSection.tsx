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
    <section id="home" className="pb-14 pt-8 sm:pt-12">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs tracking-wide" style={{ color: "var(--muted)" }}>
            {PROFILE.location} · Open to SWE Internships
          </p>

          <h1 className="hero-display mt-4 font-semibold">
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
              Printable CV <ArrowUpRight className="h-4 w-4" />
            </Link>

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
                Studying
              </p>
              <p className="mt-1 text-sm font-medium">B.Sc. CSE · BAIUST</p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                Repositories
              </p>
              <p className="mt-1 text-sm font-medium">20+ Public GitHub Repos</p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                Primary Stack
              </p>
              <p className="mt-1 text-sm font-medium">Next.js · Django · Postgres</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div
            className="overflow-hidden rounded-2xl border p-2.5"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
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
    </section>
  );
}
