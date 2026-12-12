"use client";

import { Printer } from "lucide-react";

export function PrintCvButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-medium transition-opacity hover:opacity-90"
      style={{ backgroundColor: "var(--accent)", color: "var(--accent-fg)" }}
    >
      <Printer className="h-4 w-4" /> Print / Save PDF
    </button>
  );
}
