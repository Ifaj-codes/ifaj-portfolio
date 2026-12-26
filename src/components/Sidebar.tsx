"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, Moon, Search, Sun, X } from "lucide-react";
import { PROFILE } from "@/data/portfolio";

const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "services", label: "Architecture" },
  { id: "work", label: "Work" },
  { id: "stack", label: "Stack" },
  { id: "certificates", label: "Credentials" },
  { id: "contact", label: "Contact" },
];

function subscribeTheme(callback: () => void) {
  window.addEventListener("ifaj-theme-change", callback);
  return () => window.removeEventListener("ifaj-theme-change", callback);
}

function getThemeSnapshot(): "paper" | "dark" {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "paper";
}

function getServerTheme(): "paper" | "dark" {
  return "paper";
}

export function Sidebar({ onOpenPalette }: { onOpenPalette?: () => void }) {
  const [activeId, setActiveId] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerTheme);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: "-25% 0px -60% 0px" },
    );

    const observedIds = ["home", ...NAV_LINKS.map((l) => l.id), "education"];
    for (const id of observedIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    const next = theme === "paper" ? "dark" : "paper";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("ifaj-appearance", next);
    } catch {
      // ignore storage failure
    }
    window.dispatchEvent(new Event("ifaj-theme-change"));
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: theme === "paper" ? "rgba(246, 245, 240, 0.88)" : "rgba(15, 16, 19, 0.86)",
        borderColor: "var(--border)",
      }}
    >
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href="#home" className="flex items-baseline gap-2.5">
          <span className="text-sm font-semibold tracking-tight">{PROFILE.name}</span>
          <span className="hidden font-mono text-[11px] sm:inline" style={{ color: "var(--muted)" }}>
            · CSE @ BAIUST
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:flex">
          {NAV_LINKS.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="text-xs font-medium transition-colors hover:opacity-80"
                style={{
                  color: active ? "var(--ink)" : "var(--muted)",
                  textDecoration: active ? "underline" : "none",
                  textUnderlineOffset: "6px",
                  textDecorationColor: "var(--accent)",
                }}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          {onOpenPalette && (
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open quick command palette"
              title="Command Palette (Ctrl+K)"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2 text-xs transition-opacity hover:opacity-80"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--card)",
                color: "var(--muted)",
              }}
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden font-mono text-[10px] sm:inline">Ctrl+K</span>
            </button>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={theme === "paper" ? "Switch to dark theme" : "Switch to light paper theme"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-opacity hover:opacity-80"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            {theme === "paper" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </button>
          <Link
            href="/cv"
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
          >
            CV <ArrowUpRight className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border lg:hidden"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile sections"
          className="border-t px-5 py-3 lg:hidden"
          style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
        >
          <div className="mx-auto grid max-w-4xl grid-cols-2 gap-1.5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-10 items-center rounded-lg px-3 text-sm font-medium"
                style={{
                  backgroundColor: activeId === item.id ? "var(--card)" : "transparent",
                  color: activeId === item.id ? "var(--ink)" : "var(--muted)",
                }}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
