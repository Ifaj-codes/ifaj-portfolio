"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Box,
  Compass,
  Cpu,
  FileText,
  FolderGit2,
  Hash,
  Moon,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { PROJECTS } from "@/data/portfolio";

export interface CommandPaletteProps {
  open: boolean;
  enabled: boolean;
  onOpen: () => void;
  onClose: () => void;
  onNavigateSection: (sectionId: string) => void;
  onSelectProject: (slug: string) => void;
  onOpenLab: (persona: "jarvis" | "friday") => void;
  onEnter3D: () => void;
  onStart2DTour?: () => void;
  onOpenCv: () => void;
  onToggleTheme: () => void;
}

interface PaletteEntry {
  id: string;
  group: "Quick Actions" | "Page Sections" | "Projects";
  label: string;
  hint: string;
  keywords: string;
  icon: "cpu" | "sparkles" | "box" | "compass" | "file" | "moon" | "hash" | "project";
  run: () => void;
}

const SECTION_ITEMS = [
  { id: "home", label: "Home", hint: "Hero overview & focus" },
  { id: "about", label: "About & Telemetry", hint: "Profile + Live GitHub strip" },
  { id: "services", label: "Capabilities", hint: "Engineering & AI stack" },
  { id: "work", label: "Projects", hint: "Interactive case studies" },
  { id: "stack", label: "Tech Stack", hint: "Languages, frameworks & tools" },
  { id: "certificates", label: "Certificates", hint: "IUPC, marathon & technical credentials" },
  { id: "education", label: "Education", hint: "BAIUST, HSC & SSC background" },
  { id: "contact", label: "Contact", hint: "Direct message relay & socials" },
];

export function CommandPalette({
  open,
  enabled,
  onOpen,
  onClose,
  onNavigateSection,
  onSelectProject,
  onOpenLab,
  onEnter3D,
  onStart2DTour,
  onOpenCv,
  onToggleTheme,
}: CommandPaletteProps) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) {
          onClose();
        } else {
          onOpen();
        }
        return;
      }

      if (open && event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled, open, onOpen, onClose]);

  if (!enabled || !open) return null;

  return (
    <CommandPaletteDialog
      onClose={onClose}
      onNavigateSection={onNavigateSection}
      onSelectProject={onSelectProject}
      onOpenLab={onOpenLab}
      onEnter3D={onEnter3D}
      onStart2DTour={onStart2DTour}
      onOpenCv={onOpenCv}
      onToggleTheme={onToggleTheme}
    />
  );
}

function CommandPaletteDialog({
  onClose,
  onNavigateSection,
  onSelectProject,
  onOpenLab,
  onEnter3D,
  onStart2DTour,
  onOpenCv,
  onToggleTheme,
}: Omit<CommandPaletteProps, "open" | "enabled" | "onOpen">) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const entries = useMemo<PaletteEntry[]>(() => {
    const quickActions: PaletteEntry[] = [
      {
        id: "action-jarvis",
        group: "Quick Actions",
        label: "Stark AI Lab — J.A.R.V.I.S.",
        hint: "Launch voice & technical AI assistant",
        keywords: "jarvis ai lab stark voice chat assistant",
        icon: "cpu",
        run: () => onOpenLab("jarvis"),
      },
      {
        id: "action-friday",
        group: "Quick Actions",
        label: "Stark AI Lab — F.R.I.D.A.Y.",
        hint: "Launch energetic female AI companion",
        keywords: "friday ai lab stark voice chat assistant",
        icon: "sparkles",
        run: () => onOpenLab("friday"),
      },
      ...(onStart2DTour
        ? [
            {
              id: "action-tour-2d",
              group: "Quick Actions" as const,
              label: "Start 2D Guided Tour",
              hint: "Auto-walkthrough across all 8 2D portfolio sections",
              keywords: "tour guided walkthrough 2d sections",
              icon: "compass" as const,
              run: onStart2DTour,
            },
          ]
        : []),
      {
        id: "action-3d",
        group: "Quick Actions",
        label: "Enter 3D Ramen Studio",
        hint: "Return to interactive 3D night stall scene",
        keywords: "3d studio ramen webgl scene enter",
        icon: "box",
        run: onEnter3D,
      },
      {
        id: "action-cv",
        group: "Quick Actions",
        label: "Open Printable CV",
        hint: "View ATS-friendly resume & print layout",
        keywords: "cv resume printable pdf ats",
        icon: "file",
        run: onOpenCv,
      },
      {
        id: "action-theme",
        group: "Quick Actions",
        label: "Toggle Dark / Paper Theme",
        hint: "Switch between dark ink and paper mode",
        keywords: "theme dark light paper mode toggle",
        icon: "moon",
        run: onToggleTheme,
      },
    ];

    const sectionEntries: PaletteEntry[] = SECTION_ITEMS.map((section) => ({
      id: `section-${section.id}`,
      group: "Page Sections",
      label: section.label,
      hint: section.hint,
      keywords: `section jump ${section.id} ${section.label} ${section.hint}`,
      icon: "hash",
      run: () => onNavigateSection(section.id),
    }));

    const projectEntries: PaletteEntry[] = PROJECTS.map((project) => ({
      id: `project-${project.slug}`,
      group: "Projects",
      label: project.title,
      hint: `${project.category} · ${project.stack.slice(0, 3).join(", ")}`,
      keywords: `project case study ${project.slug} ${project.title} ${project.subtitle} ${project.category} ${project.stack.join(" ")}`,
      icon: "project",
      run: () => onSelectProject(project.slug),
    }));

    return [...quickActions, ...sectionEntries, ...projectEntries];
  }, [onOpenLab, onEnter3D, onStart2DTour, onOpenCv, onToggleTheme, onNavigateSection, onSelectProject]);

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return entries;
    const tokens = trimmed.split(/\s+/);
    return entries.filter((entry) => {
      const haystack = `${entry.label} ${entry.hint} ${entry.keywords} ${entry.group}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [entries, query]);

  const safeIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  const executeEntry = (entry: PaletteEntry | undefined) => {
    if (!entry) return;
    onClose();
    entry.run();
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filtered.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      executeEntry(filtered[safeIndex]);
    }
  };

  const renderIcon = (icon: PaletteEntry["icon"]) => {
    switch (icon) {
      case "cpu":
        return <Cpu className="h-4 w-4" />;
      case "sparkles":
        return <Sparkles className="h-4 w-4" />;
      case "box":
        return <Box className="h-4 w-4" />;
      case "compass":
        return <Compass className="h-4 w-4" />;
      case "file":
        return <FileText className="h-4 w-4" />;
      case "moon":
        return <Moon className="h-4 w-4" />;
      case "project":
        return <FolderGit2 className="h-4 w-4" />;
      default:
        return <Hash className="h-4 w-4" />;
    }
  };

  const grouped = useMemo(() => {
    const groups: PaletteEntry["group"][] = ["Quick Actions", "Page Sections", "Projects"];
    return groups
      .map((group) => ({
        group,
        items: filtered.filter((item) => item.group === group),
      }))
      .filter((bucket) => bucket.items.length > 0);
  }, [filtered]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
      style={{ backgroundColor: "rgba(9, 10, 14, 0.72)", backdropFilter: "blur(6px)" }}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          color: "var(--text)",
        }}
      >
        <div
          className="flex items-center gap-3 border-b px-4 py-3"
          style={{ borderColor: "var(--border)" }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: "var(--muted)" }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to section, open project, launch JARVIS/FRIDAY, or switch theme..."
            aria-label="Search commands"
            className="w-full bg-transparent text-sm outline-none placeholder:opacity-60"
            style={{ color: "var(--text)" }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs transition-colors"
            style={{ borderColor: "var(--border)", color: "var(--muted)" }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {grouped.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm" style={{ color: "var(--muted)" }}>
              No matching command for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            grouped.map((bucket) => (
              <div key={bucket.group} className="mb-2 last:mb-0">
                <div
                  className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider"
                  style={{ color: "var(--muted)" }}
                >
                  {bucket.group}
                </div>
                <div className="space-y-0.5">
                  {bucket.items.map((item) => {
                    const flatIndex = filtered.indexOf(item);
                    const isSelected = flatIndex === safeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={() => executeEntry(item)}
                        className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors"
                        style={{
                          backgroundColor: isSelected ? "var(--bg)" : "transparent",
                          border: isSelected ? "1px solid var(--border)" : "1px solid transparent",
                        }}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                            style={{
                              borderColor: "var(--border)",
                              color: isSelected ? "var(--accent)" : "var(--muted)",
                            }}
                          >
                            {renderIcon(item.icon)}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium">{item.label}</div>
                            <div className="truncate text-xs" style={{ color: "var(--muted)" }}>
                              {item.hint}
                            </div>
                          </div>
                        </div>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0 transition-opacity"
                          style={{
                            color: "var(--muted)",
                            opacity: isSelected ? 1 : 0.35,
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2 font-mono text-[10px]"
          style={{ borderColor: "var(--border)", color: "var(--muted)" }}
        >
          <span>Up/Down Navigate · Enter Run · Esc Close</span>
          <span>Ctrl+K / Cmd+K</span>
        </div>
      </div>
    </div>
  );
}
