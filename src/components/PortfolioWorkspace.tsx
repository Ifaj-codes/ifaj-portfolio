"use client";

import { useEffect, useState } from "react";
import { Box } from "lucide-react";
import { MotionChrome } from "@/components/MotionChrome";
import { Sidebar } from "@/components/Sidebar";
import { StudioCanvas } from "@/components/room/StudioCanvas";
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
  const [target2D, setTarget2D] = useState<Focus2DTarget | null>(null);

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
      <Sidebar />

      <div className="fixed right-4 bottom-4 z-40 lg:top-5 lg:right-6 lg:bottom-auto">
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
