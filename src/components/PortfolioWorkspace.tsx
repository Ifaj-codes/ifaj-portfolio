"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, Box, Compass, Flower2, Sparkles } from "lucide-react";
import { CherryBlossomLayer } from "@/components/CherryBlossomLayer";
import { CommandPalette } from "@/components/CommandPalette";
import { MotionChrome } from "@/components/MotionChrome";
import { Sidebar } from "@/components/Sidebar";
import { TOUR_2D_STEPS, Tour2DHud } from "@/components/Tour2DHud";
import { StudioCanvas } from "@/components/room/StudioCanvas";
import { StarkLabOverlay } from "@/components/room/StarkLabOverlay";
import type { StarkPersona } from "@/components/room/StarkHologramCanvas";
import { AboutSection } from "@/sections/AboutSection";
import { CertificatesSection } from "@/sections/CertificatesSection";
import { ContactFooter } from "@/sections/ContactFooter";
import { EducationSection } from "@/sections/EducationSection";
import { HeroSection } from "@/sections/HeroSection";
import { ProjectsSection } from "@/sections/ProjectsSection";
import { ServicesSection } from "@/sections/ServicesSection";
import { StackSection } from "@/sections/StackSection";

interface Focus2DTarget {
  section?: "work" | "stack";
  projectSlug?: string;
}

export function PortfolioWorkspace() {
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const router = useRouter();
  const [target2D, setTarget2D] = useState<Focus2DTarget | null>(null);
  const [labOpen, setLabOpen] = useState(false);
  const [labPersona, setLabPersona] = useState<StarkPersona>("jarvis");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [tour2DActive, setTour2DActive] = useState(false);
  const [tour2DStep, setTour2DStep] = useState(0);
  const [tour2DPaused, setTour2DPaused] = useState(false);
  const [blossomsEnabled, setBlossomsEnabled] = useState(true);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSelect2DStep = useCallback((idx: number) => {
    const safe = ((idx % TOUR_2D_STEPS.length) + TOUR_2D_STEPS.length) % TOUR_2D_STEPS.length;
    setTour2DStep(safe);
    const id = TOUR_2D_STEPS[safe]?.sectionId;
    if (id) {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleStart2DTour = useCallback(() => {
    setTour2DStep(0);
    setTour2DPaused(false);
    setTour2DActive(true);
    window.setTimeout(() => {
      document.getElementById(TOUR_2D_STEPS[0].sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }, []);

  const handleEnd2DTour = useCallback(() => {
    setTour2DActive(false);
    setTour2DPaused(false);
  }, []);

  const handleToggleTheme = useCallback(() => {
    const current =
      document.documentElement.getAttribute("data-theme") === "paper" ? "paper" : "dark";
    const next = current === "dark" ? "paper" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("ifaj-appearance", next);
    } catch {
      // ignore storage failure
    }
    window.dispatchEvent(new Event("ifaj-theme-change"));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const modeParam = params.get("mode");
    const projectParam = params.get("project");
    const tourParam = params.get("tour");
    if (modeParam === "2d" || projectParam || tourParam === "2d") {
      queueMicrotask(() => {
        if (projectParam) {
          setTarget2D({ section: "work", projectSlug: projectParam });
        } else {
          setTarget2D(null);
        }
        if (tourParam === "2d") {
          setTour2DStep(0);
          setTour2DPaused(false);
          setTour2DActive(true);
        }
        setViewMode("2d");
      });
    }
  }, []);

  useEffect(() => {
    const sec = target2D?.section;
    if (viewMode !== "2d" || !sec) return;
    const timer = window.setTimeout(() => {
      document.getElementById(sec)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [viewMode, target2D]);

  if (viewMode === "3d") {
    return (
      <StudioCanvas
        onSwitch2D={(nextTarget) => {
          if (nextTarget?.startTour2D) {
            setTarget2D(null);
            setTour2DStep(0);
            setTour2DPaused(false);
            setTour2DActive(true);
            setViewMode("2d");
            return;
          }
          setTour2DActive(false);
          setTarget2D(
            nextTarget?.section
              ? { section: nextTarget.section, projectSlug: nextTarget.projectSlug }
              : null,
          );
          setViewMode("2d");
        }}
      />
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-96 opacity-65"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 78% 0%, var(--blossom-soft), transparent 72%), radial-gradient(ellipse 55% 45% at 24% 0%, var(--accent-soft), transparent 72%)",
        }}
      />
      <CherryBlossomLayer enabled={blossomsEnabled} />
      <MotionChrome />
      <Sidebar onOpenPalette={() => setPaletteOpen(true)} />

      {!tour2DActive && (
        <div
          className="fixed right-4 bottom-4 z-40 flex items-center gap-1 rounded-2xl border p-1.5 shadow-xl backdrop-blur-xl sm:right-6 sm:bottom-6"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border-strong)",
            color: "var(--text)",
          }}
        >
          <button
            type="button"
            onClick={() => setBlossomsEnabled((v) => !v)}
            aria-label={blossomsEnabled ? "Pause cherry blossoms" : "Show cherry blossoms"}
            title={blossomsEnabled ? "Hide cherry blossoms" : "Show cherry blossoms"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl transition-colors hover:opacity-85"
            style={{
              backgroundColor: blossomsEnabled ? "var(--blossom-soft)" : "transparent",
              color: blossomsEnabled ? "var(--blossom)" : "var(--muted)",
            }}
          >
            <Flower2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleStart2DTour}
            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-xs font-medium transition-opacity hover:opacity-80 sm:px-2.5"
            style={{ color: "var(--text)" }}
          >
            <Compass className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent)" }} />
            <span>
              <span className="hidden sm:inline">2D </span>Tour
            </span>
          </button>

          <button
            type="button"
            onClick={() => setLabOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-xs font-semibold transition-opacity hover:opacity-85 sm:px-2.5"
            style={{ backgroundColor: "var(--card)", color: "var(--accent)" }}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" /> Stark AI
          </button>

          <button
            type="button"
            onClick={() => {
              setTarget2D(null);
              setTour2DActive(false);
              setViewMode("3d");
            }}
            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-xs font-medium transition-opacity hover:opacity-90 sm:px-3"
            style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
          >
            <Box className="h-3.5 w-3.5 shrink-0" />
            <span>
              <span className="hidden sm:inline">Enter </span>3D Studio
            </span>
          </button>

          {showScrollTop && (
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Scroll back to top"
              title="Back to top"
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border transition-opacity hover:opacity-80"
              style={{ borderColor: "var(--border)", color: "var(--text)" }}
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      <Tour2DHud
        active={tour2DActive}
        stepIndex={tour2DStep}
        paused={tour2DPaused}
        onSelectStep={handleSelect2DStep}
        onTogglePause={() => setTour2DPaused((p) => !p)}
        onEndTour={handleEnd2DTour}
        onToggleTheme={handleToggleTheme}
        onEnter3D={() => {
          setTarget2D(null);
          setTour2DActive(false);
          setViewMode("3d");
        }}
      />

      <StarkLabOverlay
        open={labOpen}
        speaker={labPersona}
        onSpeakerChange={setLabPersona}
        onTalkingChange={() => undefined}
        onClose={() => setLabOpen(false)}
      />

      <CommandPalette
        open={paletteOpen}
        enabled={viewMode === "2d"}
        onOpen={() => setPaletteOpen(true)}
        onClose={() => setPaletteOpen(false)}
        onNavigateSection={(sectionId) => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
        onSelectProject={(slug) => {
          setTarget2D({ section: "work", projectSlug: slug });
        }}
        onOpenLab={(persona) => {
          setLabPersona(persona);
          setLabOpen(true);
        }}
        onStart2DTour={handleStart2DTour}
        onEnter3D={() => {
          setTarget2D(null);
          setTour2DActive(false);
          setViewMode("3d");
        }}
        onOpenCv={() => router.push("/cv")}
        onToggleTheme={handleToggleTheme}
      />

      <main>
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <HeroSection />
          <AboutSection />
          <ServicesSection />
          <ProjectsSection key={target2D?.projectSlug ?? "all"} initialProjectSlug={target2D?.projectSlug} />
          <StackSection />
          <EducationSection />
          <CertificatesSection />
          <ContactFooter />
        </div>
      </main>
    </div>
  );
}
