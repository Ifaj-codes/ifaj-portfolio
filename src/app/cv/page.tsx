import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { CERTIFICATES, EDUCATION, PROFILE, PROJECTS, SKILL_GROUPS } from "@/data/portfolio";
import { PrintCvButton } from "@/components/PrintCvButton";

export const metadata: Metadata = {
  title: `${PROFILE.name} — Curriculum Vitae`,
  description: `Printable and downloadable PDF resume for ${PROFILE.name}, ${PROFILE.role}.`,
};

export default function CvPage() {
  return (
    <div className="min-h-screen px-4 py-8 sm:px-6">
      <div className="no-print mx-auto mb-6 flex max-w-4xl flex-wrap items-center justify-between gap-3">
        <Link
          href="/?mode=2d"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors hover:opacity-80"
          style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
        >
          <ArrowLeft className="h-4 w-4" /> Back to Portfolio
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/Nesar_Uddin_Ifaj_CV.pdf"
            download="Nesar_Uddin_Ifaj_CV.pdf"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors hover:opacity-80"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <Download className="h-4 w-4" /> Download PDF
          </a>
          <PrintCvButton />
        </div>
      </div>

      <main
        className="mx-auto max-w-4xl rounded-2xl border p-8 sm:p-10 print:border-0 print:p-0"
        style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
      >
        <header className="border-b pb-5" style={{ borderColor: "var(--border)" }}>
          <h1 className="text-3xl font-bold tracking-tight">{PROFILE.name}</h1>
          <p className="mt-1 text-base font-medium" style={{ color: "var(--accent)" }}>
            {PROFILE.role}
          </p>
          <p className="mt-2 font-mono text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
            {PROFILE.location} · {PROFILE.email} · {PROFILE.phones[0]} · github.com/Ifaj-codes · linkedin.com/in/nesar-uddin-ifaj-0a8567446
          </p>
        </header>

        <section className="mt-6">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            Summary
          </h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
            {PROFILE.aboutLead} {PROFILE.aboutRest}
          </p>
        </section>

        <section className="mt-6">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            Technical Skills
          </h2>
          <div className="mt-2 space-y-1.5 text-sm">
            {SKILL_GROUPS.map((g) => (
              <p key={g.category}>
                <strong>{g.category}:</strong>{" "}
                <span style={{ color: "var(--muted)" }}>{g.items.join(", ")}</span>
              </p>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            Selected Projects
          </h2>
          <div className="mt-3 space-y-4">
            {PROJECTS.slice(0, 5).map((p) => (
              <div key={p.slug}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-semibold">
                    {p.title} — <span className="font-normal">{p.subtitle}</span>
                  </h3>
                  <span className="font-mono text-xs" style={{ color: "var(--muted)" }}>
                    {p.stack.slice(0, 5).join(" · ")}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                  {p.summary}
                </p>
                <p className="mt-0.5 font-mono text-[11px]" style={{ color: "var(--muted)" }}>
                  {p.liveUrl ? `Live: ${p.liveUrl} | ` : ""}Repo: {p.repoUrl}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            Education
          </h2>
          <div className="mt-2 space-y-2 text-sm">
            {EDUCATION.map((edu) => (
              <div key={edu.level} className="flex flex-wrap justify-between gap-2">
                <span>
                  <strong>{edu.level}</strong> — {edu.institution}
                </span>
                <span className="font-mono text-xs" style={{ color: "var(--muted)" }}>
                  {edu.result}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            Certifications &amp; Activities
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm" style={{ color: "var(--muted)" }}>
            {CERTIFICATES.map((c) => (
              <li key={c.id}>
                <strong style={{ color: "var(--ink)" }}>{c.title}</strong> ({c.issuer}, {c.date}) — {c.badge}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
