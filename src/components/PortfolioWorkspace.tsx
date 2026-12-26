"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Cpu } from "lucide-react";
import { CommandPalette } from "@/components/CommandPalette";
import { MotionChrome } from "@/components/MotionChrome";
import { Sidebar } from "@/components/Sidebar";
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
  section: "work" | "stack";
  projectSlug?: string;
}

export function PortfolioWorkspace() {
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const router = useRouter();
  const [target2D, setTarget2D] = useState<Focus2DTarget | null>(null);
  const [labOpen, setLabOpen] = useState(false);
  const [labPersona, setLabPersona] = useState<StarkPersona>("jarvis");
  const [paletteOpen, setPaletteOpen] = useState(false);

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
    if (viewMode !== "2d" || !target2D) return;
    const timer = window.setTimeout(() => {
      document.getElementById(target2D.section)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [viewMode, target2D]);

  if (viewMode === "3d") {
    return (
      <StudioCanvas
        onSwitch2D={(nextTarget) => {
          setTarget2D(nextTarget ?? null);
          setViewMode("2d");
        }}
      />
    );
  }

  return (
    <div className="min-h-screen">
      <MotionChrome />
      <Sidebar onOpenPalette={() => setPaletteOpen(true)} />

      <div className="fixed right-4 bottom-4 z-40 flex items-center gap-2 sm:right-6 sm:bottom-6">
        <button
          type="button"
          onClick={() => setLabOpen(true)}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold shadow-md transition-transform hover:-translate-y-0.5"
          style={{ backgroundColor: "#030917", color: "#38bdf8", borderColor: "rgba(56, 189, 248, 0.45)" }}
        >
          <Cpu className="h-3.5 w-3.5" /> Stark AI
        </button>

        <button
          type="button"
          onClick={() => {
            setTarget2D(null);
            setViewMode("3d");
          }}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 text-xs font-medium shadow-md transition-transform hover:-translate-y-0.5"
          style={{ backgroundColor: "var(--ink)", color: "var(--bg)", borderColor: "var(--border)" }}
        >
          <Box className="h-3.5 w-3.5" /> Enter 3D Studio
        </button>
      </div>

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
        onEnter3D={() => {
          setTarget2D(null);
          setViewMode("3d");
        }}
        onOpenCv={() => router.push("/cv")}
        onToggleTheme={handleToggleTheme}
      />

      <main className="lg:pl-60">
        <div className="mx-auto max-w-4xl px-5 sm:px-8 lg:px-12">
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
