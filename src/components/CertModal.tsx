"use client";

import { useEffect } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import type { CertificateItem } from "@/data/portfolio";

interface CertModalProps {
  cert: CertificateItem | null;
  onClose: () => void;
}

export function CertModal({ cert, onClose }: CertModalProps) {
  useEffect(() => {
    if (!cert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cert, onClose]);

  if (!cert || cert.assetType !== "image") return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={cert.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border p-4 shadow-xl sm:p-6"
        style={{ backgroundColor: "var(--card)", borderColor: "var(--border-strong)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold">{cert.title}</h3>
            <p className="text-xs" style={{ color: "var(--muted)" }}>
              {cert.issuer} · {cert.date} · {cert.badge}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border transition-colors hover:opacity-80"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border bg-white"
          style={{ borderColor: "var(--border)" }}
        >
          <Image src={cert.assetUrl} alt={cert.title} fill className="object-contain" sizes="(max-width: 768px) 100vw, 768px" />
        </div>
      </div>
    </div>
  );
}
