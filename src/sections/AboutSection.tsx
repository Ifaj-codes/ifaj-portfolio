import { PROFILE } from "@/data/portfolio";

export function AboutSection() {
  return (
    <section
      id="about"
      className="paper-dots my-4 rounded-2xl border px-6 py-12 sm:px-10 sm:py-14"
      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
    >
      <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
        About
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
    </section>
  );
}
