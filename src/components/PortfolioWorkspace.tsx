"use client";

import { useState } from "react";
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

export function PortfolioWorkspace() {
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");

  if (viewMode === "3d") {
    return <StudioCanvas onSwitch2D={() => setViewMode("2d")} />;
  }

  return (
    <div className="min-h-screen">
      <MotionChrome />
      <Sidebar />

      <div className="fixed top-16 right-4 z-40 lg:top-5 lg:right-6">
        <button
          type="button"
          onClick={() => setViewMode("3d")}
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
          <ProjectsSection />
          <StackSection />
          <EducationSection />
          <CertificatesSection />
          <ContactFooter />
        </div>
      </main>
    </div>
  );
}
