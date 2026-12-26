import { InteractiveGrid } from "@/components/InteractiveGrid";
import { LiveGithubStrip } from "@/components/LiveGithubStrip";
import { PROFILE } from "@/data/portfolio";

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative my-6 overflow-hidden rounded-2xl border px-6 py-12 sm:px-10 sm:py-14"
      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
    >
      <InteractiveGrid />
      <div className="relative z-10">
        <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
          02 // About
        </p>
        <h2 className="section-heading mt-3 max-w-3xl font-semibold">
          {PROFILE.aboutLead}{" "}
          <span className="font-normal" style={{ color: "var(--muted)" }}>
            {PROFILE.aboutRest}
          </span>
        </h2>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed sm:text-base" style={{ color: "var(--muted)" }}>
          {PROFILE.aboutExtra}
        </p>
        <LiveGithubStrip />
      </div>
    </section>
  );
}
