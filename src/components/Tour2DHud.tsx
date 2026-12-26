"use client";

import { useEffect } from "react";
import { Box, ChevronLeft, ChevronRight, Moon, Pause, Play, Square, Sun } from "lucide-react";

export interface Tour2DStep {
  sectionId: string;
  title: string;
  subtitle: string;
}

export const TOUR_2D_STEPS: Tour2DStep[] = [
  {
    sectionId: "home",
    title: "Hero Overview & Focus",
    subtitle: "BAIUST CSE Full-Stack Software Engineer building fast Next.js, TypeScript, Django, and AI products.",
  },
  {
    sectionId: "about",
    title: "About & Live GitHub Telemetry",
    subtitle: "Live @Ifaj-codes GitHub repository metrics, top languages, and recent commits pulled via API.",
  },
  {
    sectionId: "services",
    title: "Engineering Capabilities",
    subtitle: "Full-stack architecture across UI engineering, Django/Node APIs, PostgreSQL, and deployment.",
  },
  {
    sectionId: "work",
    title: "Featured Projects & Case Studies",
    subtitle: "Interactive portfolio projects — click Details on any card for architecture & outcomes.",
  },
  {
    sectionId: "stack",
    title: "Technology Stack Matrix",
    subtitle: "Daily production stack spanning TypeScript, React, Next.js, Python, Django, Neon PostgreSQL, and Linux.",
  },
  {
    sectionId: "education",
    title: "Education Background",
    subtitle: "B.Sc. in Computer Science & Engineering at BAIUST with GPA 5.00 in both HSC and SSC.",
  },
  {
    sectionId: "certificates",
    title: "Certificates & Trail Runs",
    subtitle: "IUPC Inter-University volunteer leadership alongside verified 15K and 10K trail endurance finishes.",
  },
  {
    sectionId: "contact",
    title: "Direct Contact & Printable CV",
    subtitle: "Send a direct inquiry message right from the footer or toggle Daylight Paper / Dark Ink mode.",
  },
];

interface Tour2DHudProps {
  active: boolean;
  stepIndex: number;
  paused: boolean;
  onSelectStep: (idx: number) => void;
  onTogglePause: () => void;
  onEndTour: () => void;
  onToggleTheme: () => void;
  onEnter3D: () => void;
}

export function Tour2DHud({
  active,
  stepIndex,
  paused,
  onSelectStep,
  onTogglePause,
  onEndTour,
  onToggleTheme,
  onEnter3D,
}: Tour2DHudProps) {
  useEffect(() => {
    if (!active || paused) return;
    const timer = window.setTimeout(() => {
      const next = stepIndex + 1;
      if (next >= TOUR_2D_STEPS.length) {
        onEndTour();
        return;
      }
      onSelectStep(next);
    }, 3800);
    return () => window.clearTimeout(timer);
  }, [active, paused, stepIndex, onSelectStep, onEndTour]);

  if (!active || !TOUR_2D_STEPS[stepIndex]) return null;

  const current = TOUR_2D_STEPS[stepIndex];

  return (
    <aside
      aria-label="Guided 2D portfolio tour controls"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3"
    >
      <div
        className="pointer-events-auto w-full max-w-md rounded-3xl border p-4 shadow-2xl backdrop-blur-xl"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border-strong)",
          color: "var(--text)",
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                style={{
                  backgroundColor: "var(--card)",
                  color: "var(--accent)",
                  border: "1px solid var(--border)",
                }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
                2D · Step {stepIndex + 1} of {TOUR_2D_STEPS.length}
              </span>
            </div>
            <h2 className="mt-1.5 truncate text-sm font-semibold tracking-tight">{current.title}</h2>
            <p className="mt-0.5 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
              {current.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            title="Toggle Dark / Paper Day view"
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition-opacity hover:opacity-80"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--card)", color: "var(--text)" }}
          >
            <Sun className="h-3 w-3" />
            <Moon className="h-3 w-3" />
            Theme
          </button>
        </div>

        <div className="mt-3 flex items-center justify-center gap-1.5" role="tablist" aria-label="2D tour sections">
          {TOUR_2D_STEPS.map((step, idx) => {
            const activeDot = idx === stepIndex;
            return (
              <button
                key={step.sectionId}
                type="button"
                onClick={() => onSelectStep(idx)}
                aria-label={`Jump to 2D tour step ${idx + 1}: ${step.title}`}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: activeDot ? "1.75rem" : "0.5rem",
                  backgroundColor: "var(--accent)",
                  opacity: activeDot ? 1 : idx < stepIndex ? 0.5 : 0.25,
                }}
              />
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                onSelectStep((stepIndex - 1 + TOUR_2D_STEPS.length) % TOUR_2D_STEPS.length)
              }
              aria-label="Previous 2D tour section"
              className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-xl border px-2 text-xs font-medium transition-opacity hover:opacity-80 sm:px-2.5"
              style={{ borderColor: "var(--border)" }}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={paused ? "Resume 2D tour" : "Pause 2D tour"}
              className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-xl border px-2 text-xs font-medium transition-opacity hover:opacity-80 sm:px-2.5"
              style={{ borderColor: "var(--border)" }}
            >
              {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
              {paused ? "Resume" : "Pause"}
            </button>
            <button
              type="button"
              onClick={() => onSelectStep((stepIndex + 1) % TOUR_2D_STEPS.length)}
              aria-label="Next 2D tour section"
              className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-xl border px-2 text-xs font-medium transition-opacity hover:opacity-80 sm:px-2.5"
              style={{ borderColor: "var(--border)" }}
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onEnter3D}
              className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-xl border px-2.5 text-xs font-medium transition-opacity hover:opacity-80"
              style={{ borderColor: "var(--border)" }}
            >
              <Box className="h-3 w-3" />
              3D Studio
            </button>
            <button
              type="button"
              onClick={onEndTour}
              className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-xl px-2 text-xs font-medium transition-opacity hover:opacity-75"
              style={{ color: "var(--muted)" }}
            >
              <Square className="h-2.5 w-2.5" />
              End Tour
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
