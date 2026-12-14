import { MotionChrome } from "@/components/MotionChrome";
import { Sidebar } from "@/components/Sidebar";
import { AboutSection } from "@/sections/AboutSection";
import { CertificatesSection } from "@/sections/CertificatesSection";
import { ContactFooter } from "@/sections/ContactFooter";
import { EducationSection } from "@/sections/EducationSection";
import { HeroSection } from "@/sections/HeroSection";
import { ProjectsSection } from "@/sections/ProjectsSection";
import { ServicesSection } from "@/sections/ServicesSection";
import { StackSection } from "@/sections/StackSection";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <MotionChrome />
      <Sidebar />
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
