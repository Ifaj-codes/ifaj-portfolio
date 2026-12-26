"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Award } from "lucide-react";
import { CertModal } from "@/components/CertModal";
import { CERTIFICATES, type CertificateItem } from "@/data/portfolio";

export function CertificatesSection() {
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  const imageCerts = CERTIFICATES.filter((c) => c.assetType === "image");
  const pdfCerts = CERTIFICATES.filter((c) => c.assetType === "pdf");

  return (
    <section id="certificates" className="border-t py-12 sm:py-16" style={{ borderColor: "var(--border)" }}>
      <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
        07 // Credentials
      </p>
      <h2 className="section-heading mt-2 font-semibold">
        Certificates, volunteering &amp; races.{" "}
        <span className="font-normal" style={{ color: "var(--muted)" }}>
          University contests, volunteering, and official marathon finishes.
        </span>
      </h2>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {imageCerts.map((cert) => (
          <div
            key={cert.id}
            className="group card-elevated rounded-2xl border p-4"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <button
              type="button"
              onClick={() => setActiveCert(cert)}
              aria-label={`Preview ${cert.title}`}
              className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl border bg-white"
              style={{ borderColor: "var(--border)" }}
            >
              <Image
                src={cert.assetUrl}
                alt={cert.title}
                fill
                className="thumb-zoom object-contain p-1.5"
                sizes="(max-width: 768px) 100vw, 480px"
              />
            </button>
            <div className="mt-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{cert.title}</p>
                <p className="mt-0.5 font-mono text-[11px]" style={{ color: "var(--muted)" }}>
                  {cert.issuer} · {cert.badge}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCert(cert)}
                className="inline-flex min-h-10 shrink-0 items-center rounded-lg border px-3 font-mono text-xs transition-colors hover:opacity-80"
                style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
              >
                Zoom ↗
              </button>
            </div>
          </div>
        ))}

        {pdfCerts.map((cert) => (
          <div
            key={cert.id}
            className="flex flex-col justify-between rounded-xl border p-5"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px]"
                  style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
                >
                  <Award className="h-3.5 w-3.5" /> {cert.kind}
                </span>
                <span className="font-mono text-xs" style={{ color: "var(--muted)" }}>
                  {cert.date}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold">{cert.title}</h3>
              <p className="mt-1 font-mono text-xs" style={{ color: "var(--muted)" }}>
                {cert.issuer} · {cert.badge}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                {cert.detail}
              </p>
            </div>

            <div className="mt-4 border-t pt-3.5" style={{ borderColor: "var(--border)" }}>
              <a
                href={cert.assetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 text-xs font-medium hover:underline"
                style={{ color: "var(--accent)" }}
              >
                Open Certificate PDF <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>

      <CertModal cert={activeCert} onClose={() => setActiveCert(null)} />
    </section>
  );
}
