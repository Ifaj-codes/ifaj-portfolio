"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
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
    <section id="education" className="border-t py-14 sm:py-16" style={{ borderColor: "var(--border)" }}>
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>
          Education
        </p>
        <h2 className="mt-2 font-serif text-3xl leading-tight tracking-tight sm:text-4xl">
          Academic record.
        </h2>
      </div>

      <div className="mt-8 divide-y border-y" style={{ borderColor: "var(--border)" }}>
        {EDUCATION.map((item, idx) => {
          const open = openIndex === idx;
          const tags = DETAILS_MAP[item.level] ?? [];
          return (
            <div key={item.level} style={{ borderColor: "var(--border)" }}>
              <button
                type="button"
                onClick={() => setOpenIndex(open ? -1 : idx)}
                aria-expanded={open}
                className="flex w-full items-baseline justify-between gap-4 py-4 text-left transition-opacity hover:opacity-80"
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold sm:text-base">{item.level}</h3>
                  <p className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
                    {item.institution} · {item.period}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-mono text-xs font-medium" style={{ color: "var(--accent)" }}>
                    {item.result}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    style={{ color: "var(--muted)" }}
                  />
                </div>
              </button>

              {open && (
                <div className="pb-4 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                  <p>{item.detail}</p>
                  {tags.length > 0 && (
                    <p className="mt-1.5 font-mono text-[11px]" style={{ color: "var(--ink)" }}>
                      Coursework: {tags.join(" · ")}
                    </p>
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
