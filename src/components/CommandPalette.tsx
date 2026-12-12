"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check, Copy, FileText, Moon, Search, Sun, X } from "lucide-react";
import { PROFILE, PROJECTS } from "@/data/portfolio";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  theme: "dark" | "cream";
  onToggleTheme: () => void;
  onSelectProject: (slug: string) => void;
}

interface PaletteEntry {
  id: string;
  label: string;
  meta: string;
  group: "Actions" | "Sections" | "Projects";
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  theme,
  onToggleTheme,
  onSelectProject,
}: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* fallback ignored */
    }
  }, []);

  const entries = useMemo<PaletteEntry[]>(() => {
    const base: PaletteEntry[] = [
      {
        id: "copy-email",
        label: copied ? "Email copied to clipboard" : `Copy email (${PROFILE.email})`,
        meta: "Action",
        group: "Actions",
        run: () => {
          void handleCopyEmail();
        },
      },
      {
        id: "toggle-theme",
        label: `Switch to ${theme === "dark" ? "Cream" : "Dark"} Theme`,
        meta: "Appearance",
        group: "Actions",
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: "open-cv",
        label: "Open Printable Resume / CV",
        meta: "/cv",
        group: "Actions",
        run: () => {
          router.push("/cv");
          onClose();
        },
      },
      {
        id: "sec-work",
        label: "Jump to Selected Work",
        meta: "#work",
        group: "Sections",
        run: () => {
          document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "sec-about",
        label: "Jump to About & Education",
        meta: "#about",
        group: "Sections",
        run: () => {
          document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "sec-certs",
        label: "Jump to Certificates & Marathons",
        meta: "#certificates",
        group: "Sections",
        run: () => {
          document.getElementById("certificates")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "sec-contact",
        label: "Jump to Contact",
        meta: "#contact",
        group: "Sections",
        run: () => {
          document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      ...PROJECTS.map<PaletteEntry>((p) => ({
        id: `proj-${p.slug}`,
        label: `${p.title} — ${p.subtitle}`,
        meta: p.category,
        group: "Projects",
        run: () => {
          onSelectProject(p.slug);
          onClose();
        },
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter((e) => e.label.toLowerCase().includes(q) || e.meta.toLowerCase().includes(q));
  }, [copied, handleCopyEmail, onClose, onSelectProject, onToggleTheme, query, router, theme]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (entries.length ? (i + 1) % entries.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (entries.length ? (i - 1 + entries.length) % entries.length : 0));
      } else if (e.key === "Enter" && entries[activeIndex]) {
        e.preventDefault();
        entries[activeIndex].run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, entries, onClose, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl border p-4 shadow-2xl"
        style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border-strong)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b pb-3" style={{ borderColor: "var(--border)" }}>
          <Search className="h-4 w-4 shrink-0" style={{ color: "var(--fg-muted)" }} />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Type a command, project, or section..."
            autoFocus
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: "var(--fg)" }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex min-h-11 min-w-11 items-center justify-center border transition-colors hover:bg-[var(--bg-subtle)]"
            style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 max-h-80 space-y-1 overflow-y-auto pr-1">
          {entries.length === 0 ? (
            <p className="py-6 text-center font-mono text-xs" style={{ color: "var(--fg-muted)" }}>
              No matching commands
            </p>
          ) : (
            entries.map((entry, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={entry.run}
                  className="flex min-h-11 w-full items-center justify-between gap-3 px-3 text-left text-sm transition-colors"
                  style={{
                    backgroundColor: selected ? "var(--bg-subtle)" : "transparent",
                    borderLeft: selected ? "2px solid var(--accent)" : "2px solid transparent",
                  }}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {entry.id === "copy-email" &&
                      (copied ? <Check className="h-4 w-4 shrink-0" style={{ color: "var(--ok)" }} /> : <Copy className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} />)}
                    {entry.id === "toggle-theme" &&
                      (theme === "dark" ? <Sun className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} /> : <Moon className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} />)}
                    {entry.id === "open-cv" && <FileText className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} />}
                    <span className="truncate">{entry.label}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 font-mono text-[11px]" style={{ color: "var(--fg-muted)" }}>
                    {entry.meta}
                    <ArrowUpRight className="h-3 w-3" />
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t pt-2.5 font-mono text-[11px]" style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}>
          <span>↑↓ navigate · ↵ select</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  );
}
