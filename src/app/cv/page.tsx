import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { CERTIFICATES, EDUCATION, PROFILE, PROJECTS, SKILL_GROUPS } from "@/data/portfolio";
import { PrintCvButton } from "@/components/PrintCvButton";

export const metadata: Metadata = {
  title: `${PROFILE.name} — Curriculum Vitae`,
  description: `1-page ATS printable and downloadable PDF resume for ${PROFILE.name}, ${PROFILE.role}.`,
};

const CV_PROJECTS = PROJECTS.filter((p) =>
  ["krishihaat", "zenspace", "fixmate", "frame-production"].includes(p.slug),
);

export default function CvPage() {
  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 print:min-h-0 print:p-0">
      <style>{`@page { size: A4; margin: 10mm 12mm; }`}</style>

      <div className="no-print mx-auto mb-5 flex max-w-4xl flex-wrap items-center justify-between gap-3">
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
        className="mx-auto max-w-4xl rounded-2xl border p-7 sm:p-9 print:max-w-none print:rounded-none print:border-0 print:p-0"
        style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
      >
        <header className="border-b pb-3.5 print:pb-2.5" style={{ borderColor: "var(--border)" }}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl print:text-2xl">{PROFILE.name}</h1>
            <span className="font-mono text-[11px] font-medium" style={{ color: "var(--accent)" }}>
              Open to Full-Stack / Backend Internships
            </span>
          </div>
          <p className="mt-0.5 text-sm font-medium print:text-xs" style={{ color: "var(--accent)" }}>
            {PROFILE.role} · BAIUST Computer Science &amp; Engineering (3rd Year, 2nd Semester)
          </p>
          <p className="mt-1.5 flex flex-wrap gap-x-2 gap-y-0.5 font-mono text-[11px] leading-relaxed print:text-[10px]" style={{ color: "var(--muted)" }}>
            <span className="whitespace-nowrap">{PROFILE.location}</span>
            <span>·</span>
            <span className="whitespace-nowrap">{PROFILE.email}</span>
            <span>·</span>
            <span className="whitespace-nowrap">{PROFILE.phones[0]}</span>
            <span>·</span>
            <span className="whitespace-nowrap">ifaj-portfolio.vercel.app/?mode=2d</span>
            <span>·</span>
            <span className="whitespace-nowrap">github.com/Ifaj-codes</span>
            <span>·</span>
            <span className="whitespace-nowrap">linkedin.com/in/nesar-uddin-ifaj-0a8567446</span>
          </p>
        </header>

        <section className="mt-4 print:mt-3">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            Engineering Summary
          </h2>
          <p className="mt-1 text-xs leading-relaxed sm:text-sm print:text-[11px] print:leading-snug" style={{ color: "var(--muted)" }}>
            {PROFILE.aboutLead} {PROFILE.aboutRest}
          </p>
        </section>

        <section className="mt-4 print:mt-3">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            Technical Skills
          </h2>
          <div className="mt-1.5 space-y-1 text-xs sm:text-sm print:space-y-0.5 print:text-[11px]">
            {SKILL_GROUPS.map((g) => (
              <p key={g.category}>
                <strong>{g.category}:</strong>{" "}
                <span style={{ color: "var(--muted)" }}>{g.items.join(", ")}</span>
              </p>
            ))}
          </div>
        </section>

        <section className="mt-4 print:mt-3">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            Selected Engineering Projects
          </h2>
          <div className="mt-2 space-y-2.5 print:mt-1.5 print:space-y-2">
            {CV_PROJECTS.map((p) => (
              <div key={p.slug}>
                <div className="flex flex-col gap-0.5">
                  <h3 className="text-xs font-semibold sm:text-sm print:text-[11.5px]">
                    {p.title} — <span className="font-normal">{p.subtitle}</span>
                  </h3>
                  <span className="font-mono text-[10.5px] print:text-[9.5px]" style={{ color: "var(--muted)" }}>
                    {p.stack.slice(0, 5).join(" · ")}
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-snug print:text-[10.5px]" style={{ color: "var(--muted)" }}>
                  {p.summary}
                </p>
                <p className="mt-0.5 font-mono text-[10.5px] print:text-[9.5px]" style={{ color: "var(--muted)" }}>
                  {p.liveUrl ? `Live: ${p.liveUrl} | ` : ""}Repo: {p.repoUrl}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-4 print:mt-3">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            Education
          </h2>
          <div className="mt-1.5 space-y-1 text-xs sm:text-sm print:space-y-0.5 print:text-[11px]">
            {EDUCATION.map((edu) => (
              <div key={edu.level} className="flex flex-col justify-between gap-0.5 sm:flex-row sm:items-baseline sm:gap-4 print:flex-row print:items-baseline print:gap-4">
                <span>
                  <strong>{edu.level}</strong> — {edu.institution}
                </span>
                <span className="shrink-0 whitespace-nowrap font-mono text-[11px] print:text-[10px]" style={{ color: "var(--muted)" }}>
                  {edu.result} ({edu.period})
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-4 print:mt-3">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
            Certifications &amp; Leadership
          </h2>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs sm:text-sm print:text-[10.5px]" style={{ color: "var(--muted)" }}>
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
