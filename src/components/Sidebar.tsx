"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUpRight, FileText, Mail, Menu, Moon, Search, Sun, X } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";
import { PROFILE } from "@/data/portfolio";

const NAV_LINKS = [
  { id: "home", num: "01", label: "Home" },
  { id: "about", num: "02", label: "About" },
  { id: "services", num: "03", label: "Capabilities" },
  { id: "work", num: "04", label: "Work" },
  { id: "stack", num: "05", label: "Stack" },
  { id: "education", num: "06", label: "Education" },
  { id: "certificates", num: "07", label: "Credentials" },
  { id: "contact", num: "08", label: "Contact" },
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
  const [localTime, setLocalTime] = useState("");
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerTheme);

  useEffect(() => {
    const updateTime = () => {
      try {
        setLocalTime(
          new Intl.DateTimeFormat("en-US", {
            timeZone: PROFILE.timezone,
            hour: "2-digit",
            minute: "2-digit",
          }).format(new Date()),
        );
      } catch {
        setLocalTime("UTC+6");
      }
    };
    const initTimer = setTimeout(updateTime, 0);
    const timer = setInterval(updateTime, 30000);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: "-25% 0px -60% 0px" },
    );

    for (const item of NAV_LINKS) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => {
      clearTimeout(initTimer);
      clearInterval(timer);
      observer.disconnect();
    };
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
    <>
      {/* Mobile top bar */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md lg:hidden"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="flex h-14 items-center justify-between px-4">
          <a href="#home" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight">
            <span
              className="grid h-8 w-8 place-items-center rounded-md border font-mono text-xs font-semibold"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border-strong)" }}
            >
              NI
            </span>
            <span>{PROFILE.shortName}</span>
          </a>

          <div className="flex items-center gap-1.5">
            {onOpenPalette && (
              <button
                type="button"
                onClick={onOpenPalette}
                aria-label="Open quick command palette"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--card)",
                  color: "var(--text)",
                }}
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              {theme === "paper" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <Link
              href="/cv"
              className="inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-xs font-medium"
              style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
            >
              CV <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            aria-label="Mobile sections"
            className="border-t px-4 py-3"
            style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
          >
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium"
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

      {/* Desktop fixed left rail */}
      <aside
        className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60 lg:flex-col lg:justify-between lg:border-r lg:px-5 lg:py-7"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div>
          <a href="#home" className="flex items-center gap-3">
            <span
              className="grid h-9 w-9 place-items-center rounded-lg border font-mono text-xs font-semibold"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border-strong)" }}
            >
              NI
            </span>
            <div>
              <p className="text-sm font-semibold leading-tight tracking-tight">{PROFILE.name}</p>
              <p className="font-mono text-[11px]" style={{ color: "var(--muted)" }}>
                CSE 3-2 · BAIUST
              </p>
            </div>
          </a>

          <nav aria-label="Sidebar navigation" className="mt-8 space-y-1">
            {NAV_LINKS.map((item) => {
              const active = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors"
                  style={{
                    backgroundColor: active ? "var(--card)" : "transparent",
                    color: active ? "var(--ink)" : "var(--muted)",
                    border: active ? "1px solid var(--border)" : "1px solid transparent",
                  }}
                >
                  <span>
                    <span className="mr-2 font-mono text-[10.5px] opacity-60">{item.num}</span>
                    {item.label}
                  </span>
                  {active && (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: "var(--accent)" }}
                    />
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t pt-4" style={{ borderColor: "var(--border)" }}>
          {onOpenPalette && (
            <button
              type="button"
              onClick={onOpenPalette}
              className="flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--card)",
                color: "var(--muted)",
              }}
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-3.5 w-3.5" />
                Command Bar
              </span>
              <span
                className="rounded border px-1.5 py-0.5 font-mono text-[10px]"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              >
                Ctrl+K
              </span>
            </button>
          )}
          <Link
            href="/cv"
            className="flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors hover:opacity-90"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <span className="flex items-center gap-2">
              <FileText className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
              Printable CV
            </span>
            <ArrowUpRight className="h-3.5 w-3.5" style={{ color: "var(--muted)" }} />
          </Link>

          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors hover:opacity-80"
                style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
              >
                <GitHubIcon className="h-3.5 w-3.5" />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors hover:opacity-80"
                style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
              >
                <LinkedInIcon className="h-3.5 w-3.5" />
              </a>
              <a
                href={`mailto:${PROFILE.email}`}
                aria-label="Email"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors hover:opacity-80"
                style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
              >
                <Mail className="h-3.5 w-3.5" />
              </a>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors hover:opacity-80"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              {theme === "paper" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>
          </div>

          <p className="px-1 font-mono text-[11px]" style={{ color: "var(--muted)" }}>
            Cumilla · {localTime || "UTC+6"}
          </p>
        </div>
      </aside>
    </>
  );
}
