"use client";

import { useState } from "react";
import { MapPin, Minus, Plus } from "lucide-react";
import { EDUCATION } from "@/data/portfolio";

const DETAILS_MAP: Record<string, string[]> = {
  "B.Sc. in Computer Science & Engineering (CSE)": [
    "Data Structures & Algorithms",
    "Web Technologies",
    "Database Systems",
    "Software Engineering",
  ],
  "Higher Secondary Certificate (HSC)": ["Physics", "Higher Math", "ICT", "Board GPA 5.00"],
  "Secondary School Certificate (SSC)": ["General Science", "Higher Math", "Board GPA 5.00"],
};

export function EducationSection() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section id="education" className="border-t py-12 sm:py-16" style={{ borderColor: "var(--border)" }}>
      <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
        06 // Education
      </p>
      <h2 className="section-heading mt-2 font-semibold">
        Academic timeline.{" "}
        <span className="font-normal" style={{ color: "var(--muted)" }}>
          Undergraduate engineering at BAIUST and school records.
        </span>
      </h2>

      {/* Tamal Sen style interactive accordion */}
      <div className="mt-8 space-y-2.5">
        {EDUCATION.map((item, idx) => {
          const open = openIndex === idx;
          const tags = DETAILS_MAP[item.level] ?? [];
          return (
            <div
              key={item.level}
              className="overflow-hidden rounded-xl border transition-colors"
              style={{ borderColor: open ? "var(--border-strong)" : "var(--border)" }}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(open ? -1 : idx)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors"
                style={{
                  backgroundColor: open ? "var(--ink)" : "var(--card)",
                  color: open ? "var(--bg)" : "var(--ink)",
                }}
              >
                <div>
                  <h3 className="text-sm font-semibold sm:text-base">{item.level}</h3>
                  <p className="mt-0.5 font-mono text-xs opacity-75">{item.period}</p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className="rounded-md px-2.5 py-1 font-mono text-xs font-medium"
                    style={{
                      backgroundColor: open ? "rgba(255,255,255,0.14)" : "var(--surface)",
                      color: open ? "var(--bg)" : "var(--accent)",
                    }}
                  >
                    {item.result}
                  </span>
                  <span
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border"
                    style={{ borderColor: open ? "rgba(255,255,255,0.28)" : "var(--border)" }}
                  >
                    {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                </div>
              </button>

              {open && (
                <div className="px-5 py-4" style={{ backgroundColor: "var(--card)" }}>
                  <p className="flex items-center gap-1.5 text-sm font-medium">
                    <MapPin className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                    {item.institution} · {item.detail}
                  </p>
                  {tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border px-2.5 py-0.5 font-mono text-[11px]"
                          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--muted)" }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
