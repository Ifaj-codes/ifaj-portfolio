import { LiveGithubStrip } from "@/components/LiveGithubStrip";
import { PROFILE } from "@/data/portfolio";

export function AboutSection() {
  return (
    <section id="about" className="border-t py-14 sm:py-16" style={{ borderColor: "var(--border)" }}>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>
            About &amp; Context
          </p>
          <h2 className="mt-2 font-serif text-3xl leading-tight tracking-tight">
            {PROFILE.aboutLead}
          </h2>
        </div>

        <div className="space-y-4 text-sm leading-relaxed sm:text-base lg:col-span-8" style={{ color: "var(--muted)" }}>
          <p>{PROFILE.aboutRest}</p>
          <p>{PROFILE.aboutExtra}</p>
        </div>
      </div>

      <LiveGithubStrip />
    </section>
  );
}
