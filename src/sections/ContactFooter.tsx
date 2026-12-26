"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Check, Copy, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { Magnetic } from "@/components/Magnetic";
import { PROFILE } from "@/data/portfolio";

export function ContactFooter() {
  const [copiedField, setCopiedField] = useState<"email" | "location" | null>(null);

  const copyValue = async (value: string, field: "email" | "location") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      if (field === "email") window.location.href = `mailto:${value}`;
    }
  };

  return (
    <footer id="contact" className="border-t pt-12 pb-10 sm:pt-16" style={{ borderColor: "var(--border)" }}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
            08 // Contact
          </p>
          <h2 className="section-heading mt-2 font-semibold">
            Let&apos;s work together.{" "}
            <span className="font-normal" style={{ color: "var(--muted)" }}>
              Open to internships, freelance builds, and engineering teams.
            </span>
          </h2>
        </div>
        <ArrowDownLeft className="hidden h-7 w-7 shrink-0 sm:block" style={{ color: "var(--muted)" }} />
      </div>

      {/* Heartbeat ECG divider wave with intersecting magnetic circle CTA */}
      <div className="relative mt-10 mb-10 flex items-center">
        <svg
          viewBox="0 0 900 56"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="h-14 w-full overflow-visible"
        >
          <path
            d="M 0 28 L 130 28 Q 140 21 150 28 L 164 28 L 170 33 L 180 5 L 190 49 L 198 28 L 212 28 Q 224 19 236 28 L 405 28 Q 415 21 425 28 L 439 28 L 445 33 L 455 5 L 465 49 L 473 28 L 487 28 Q 499 19 511 28 L 665 28 Q 675 21 685 28 L 699 28 L 705 33 L 715 5 L 725 49 L 733 28 L 747 28 Q 759 19 771 28 L 900 28"
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth={1.35}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 0 28 L 130 28 Q 140 21 150 28 L 164 28 L 170 33 L 180 5 L 190 49 L 198 28 L 212 28 Q 224 19 236 28 L 405 28 Q 415 21 425 28 L 439 28 L 445 33 L 455 5 L 465 49 L 473 28 L 487 28 Q 499 19 511 28 L 665 28 Q 675 21 685 28 L 699 28 L 705 33 L 715 5 L 725 49 L 733 28 L 747 28 Q 759 19 771 28 L 900 28"
            pathLength={100}
            fill="none"
            stroke="var(--accent-2)"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ecg-pulse-path"
            style={{ filter: "drop-shadow(0 0 6px var(--accent-2))" }}
          />
        </svg>
        <div className="absolute right-6 sm:right-12">
          <Magnetic strength={0.35}>
            <a
              href={`mailto:${PROFILE.email}`}
              className="grid h-24 w-24 place-items-center rounded-full text-center text-xs font-medium shadow-md transition-transform hover:scale-105 sm:h-28 sm:w-28"
              style={{ backgroundColor: "var(--accent-2)", color: "#ffffff" }}
            >
              Get in touch
            </a>
          </Magnetic>
        </div>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => copyValue(PROFILE.email, "email")}
          className="flex flex-col items-start rounded-full border px-6 py-4 text-left transition-colors hover:opacity-85"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
        >
          <span className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
            <Mail className="h-3.5 w-3.5" />
            {copiedField === "email" ? "Copied" : "Email"}
          </span>
          <span className="mt-1 flex items-center gap-1.5 text-sm font-medium break-all">
            {PROFILE.email}
            {copiedField === "email" ? (
              <Check className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent)" }} />
            ) : (
              <Copy className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--muted)" }} />
            )}
          </span>
        </button>

        <a
          href={`tel:${PROFILE.phones[0].replace(/\s+/g, "")}`}
          className="flex flex-col items-start rounded-full border px-6 py-4 transition-colors hover:opacity-85"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
        >
          <span className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
            <Phone className="h-3.5 w-3.5" /> Phone
          </span>
          <span className="mt-1 text-sm font-medium">{PROFILE.phones[0]}</span>
          <span className="font-mono text-[11px]" style={{ color: "var(--muted)" }}>
            {PROFILE.phones[1]}
          </span>
        </a>

        <button
          type="button"
          onClick={() => copyValue(PROFILE.location, "location")}
          className="flex flex-col items-start rounded-full border px-6 py-4 text-left transition-colors hover:opacity-85"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
        >
          <span className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
            <MapPin className="h-3.5 w-3.5" />
            {copiedField === "location" ? "Copied" : "Location"}
          </span>
          <span className="mt-1 text-sm font-medium">{PROFILE.location}</span>
          <span className="font-mono text-[11px]" style={{ color: "var(--muted)" }}>
            Click to copy
          </span>
        </button>
      </div>

      <ContactForm />

      {/* Oversized editorial wordmark */}
      <div className="mt-14 overflow-hidden border-t pt-8" style={{ borderColor: "var(--border)" }}>
        <p className="footer-wordmark select-none font-semibold tracking-tight">
          {PROFILE.shortName}
          <span style={{ color: "var(--accent)" }}>.</span>
        </p>

        <div className="mt-10 grid grid-cols-1 gap-8 border-t pt-8 text-xs sm:grid-cols-3" style={{ borderColor: "var(--border)" }}>
          <div>
            <p className="font-semibold">{PROFILE.name}</p>
            <p className="mt-1 leading-relaxed" style={{ color: "var(--muted)" }}>
              Full-stack CSE undergraduate at BAIUST building web software and backend systems.
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
              Pages
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <a href="#home" className="hover:underline">Home</a>
              <a href="#about" className="hover:underline">About</a>
              <a href="#work" className="hover:underline">Work</a>
              <a href="#stack" className="hover:underline">Stack</a>
              <a href="#education" className="hover:underline">Education</a>
              <Link href="/cv" className="hover:underline">Printable CV</Link>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
              Elsewhere
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 hover:underline">
                GitHub <ArrowUpRight className="h-3 w-3" />
              </a>
              <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 hover:underline">
                LinkedIn <ArrowUpRight className="h-3 w-3" />
              </a>
              <a href={PROFILE.facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 hover:underline">
                Facebook <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
