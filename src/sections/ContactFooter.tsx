"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone } from "lucide-react";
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
      <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
        Contact
      </p>
      <h2 className="section-heading mt-2 font-semibold">
        Get in touch.{" "}
        <span className="font-normal" style={{ color: "var(--muted)" }}>
          Open to software internships, projects, and team collaborations.
        </span>
      </h2>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => copyValue(PROFILE.email, "email")}
          className="flex flex-col items-start rounded-xl border p-5 text-left transition-colors hover:opacity-85"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
        >
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
            <Mail className="h-3.5 w-3.5" />
            {copiedField === "email" ? "Copied" : "Email"}
          </span>
          <span className="mt-2 flex items-center gap-1.5 text-sm font-medium break-all">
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
          className="flex flex-col items-start rounded-xl border p-5 transition-colors hover:opacity-85"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
        >
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
            <Phone className="h-3.5 w-3.5" /> Phone
          </span>
          <span className="mt-2 text-sm font-medium">{PROFILE.phones[0]}</span>
          <span className="mt-0.5 font-mono text-xs" style={{ color: "var(--muted)" }}>
            {PROFILE.phones[1]}
          </span>
        </a>

        <button
          type="button"
          onClick={() => copyValue(PROFILE.location, "location")}
          className="flex flex-col items-start rounded-xl border p-5 text-left transition-colors hover:opacity-85"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
        >
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
            <MapPin className="h-3.5 w-3.5" />
            {copiedField === "location" ? "Copied" : "Location"}
          </span>
          <span className="mt-2 text-sm font-medium">{PROFILE.location}</span>
          <span className="mt-0.5 font-mono text-xs" style={{ color: "var(--muted)" }}>
            Click to copy
          </span>
        </button>
      </div>

      {/* Oversized editorial wordmark */}
      <div className="mt-16 overflow-hidden border-t pt-8" style={{ borderColor: "var(--border)" }}>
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
