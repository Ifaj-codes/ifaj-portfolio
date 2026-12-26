"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Sparkles, X } from "lucide-react";
import { PROJECTS } from "@/data/portfolio";

export interface FridgeDrink {
  id: string;
  drinkName: string;
  flavorTag: string;
  subject: string;
  category: "Projects" | "Frontend" | "Backend";
  accent: string;
  bottleBg: string;
  features: string[];
  targetSection: "work" | "stack";
  projectSlug?: string;
  liveUrl?: string;
}

const FRIDGE_DRINKS: FridgeDrink[] = [
  {
    id: "drink-krishihaat",
    drinkName: "Harvest Mint Sparkler",
    flavorTag: "Cold-Pressed Agri Fizz",
    subject: "KrishiHaat",
    category: "Projects",
    accent: "#4ade80",
    bottleBg: "linear-gradient(160deg, #14532d 0%, #15803d 100%)",
    features: ["Next.js 16 + Express 5 + MongoDB", "BetterAuth + JWT + SSLCommerz", "Gemini AI Harvest Assistant", "64-district Buyer/Farm RBAC"],
    targetSection: "work",
    projectSlug: "krishihaat",
    liveUrl: PROJECTS.find((p) => p.slug === "krishihaat")?.liveUrl,
  },
  {
    id: "drink-zenspace",
    drinkName: "Zen Matcha Soda",
    flavorTag: "Sparkling Matcha Tonic",
    subject: "ZenSpace",
    category: "Projects",
    accent: "#22c55e",
    bottleBg: "linear-gradient(160deg, #14532d 0%, #16a34a 100%)",
    features: ["Daily tasks & calendar sync", "3-ring focus timers", "#tag Markdown notes", "Neon PostgreSQL + JWT"],
    targetSection: "work",
    projectSlug: "zenspace",
    liveUrl: PROJECTS.find((p) => p.slug === "zenspace")?.liveUrl,
  },
  {
    id: "drink-fixmate",
    drinkName: "Volt Citrus Fizz",
    flavorTag: "Electric Blue Citrus",
    subject: "FixMate",
    category: "Projects",
    accent: "#38bdf8",
    bottleBg: "linear-gradient(160deg, #0c4a6e 0%, #0284c7 100%)",
    features: ["7 appliance repair categories", "Admin / Tech / User RBAC", "Stripe checkout + jsPDF", "Next.js 15 + MongoDB"],
    targetSection: "work",
    projectSlug: "fixmate",
    liveUrl: PROJECTS.find((p) => p.slug === "fixmate")?.liveUrl,
  },
  {
    id: "drink-devstack",
    drinkName: "Amber Nitro Brew",
    flavorTag: "Cold Brew Espresso Can",
    subject: "Dev Stack Builder",
    category: "Projects",
    accent: "#f97316",
    bottleBg: "linear-gradient(160deg, #7c2d12 0%, #ea580c 100%)",
    features: ["Interactive stack composer", "Duplicate selection guards", "Responsive mobile sidebar", "React + Tailwind + DaisyUI"],
    targetSection: "work",
    projectSlug: "dev-stack-builder",
    liveUrl: PROJECTS.find((p) => p.slug === "dev-stack-builder")?.liveUrl,
  },
  {
    id: "drink-fitlog",
    drinkName: "Berry Electro Boost",
    flavorTag: "Mixed Berry Hydration",
    subject: "Fit-Log",
    category: "Projects",
    accent: "#c084fc",
    bottleBg: "linear-gradient(160deg, #4c1d95 0%, #9333ea 100%)",
    features: ["12-exercise catalog", "Duration & calorie sorting", "Live workout totals", "Next.js + TypeScript"],
    targetSection: "work",
    projectSlug: "fit-log",
    liveUrl: PROJECTS.find((p) => p.slug === "fit-log")?.liveUrl,
  },
  {
    id: "drink-frame",
    drinkName: "Obsidian Cola",
    flavorTag: "Craft Nitro Cola",
    subject: "Frame Production",
    category: "Projects",
    accent: "#94a3b8",
    bottleBg: "linear-gradient(160deg, #0f172a 0%, #334155 100%)",
    features: ["Electron 34 Windows app", "Workstation telemetry & breaks", "Offline JSON queue sync", "4-tier role permissions"],
    targetSection: "work",
    projectSlug: "frame-production",
  },
  {
    id: "drink-bazardor",
    drinkName: "Spiced Tamarind Spark",
    flavorTag: "Tangy Craft Soda",
    subject: "Bazar-Dor",
    category: "Projects",
    accent: "#fbbf24",
    bottleBg: "linear-gradient(160deg, #78350f 0%, #d97706 100%)",
    features: ["BD daily commodity rates", "Division-level price ranges", "Percentage delta sorting", "Next.js + Better Auth"],
    targetSection: "work",
    projectSlug: "bazar-dor",
  },
  {
    id: "drink-foodswifts",
    drinkName: "Crimson Ginger Ale",
    flavorTag: "Spiced Ginger Draft",
    subject: "FoodSwifts & Django",
    category: "Projects",
    accent: "#f87171",
    bottleBg: "linear-gradient(160deg, #7f1d1d 0%, #dc2626 100%)",
    features: ["Python & Django MVT", "Template inheritance", "Relational CRUD views", "Modular URL routing"],
    targetSection: "work",
    projectSlug: "foodswifts-django",
  },
  {
    id: "drink-frontend-next",
    drinkName: "Arctic Ramune Glass",
    flavorTag: "Classic Marble Soda",
    subject: "Next.js 16 & React 19",
    category: "Frontend",
    accent: "#38bdf8",
    bottleBg: "linear-gradient(160deg, #075985 0%, #0ea5e9 100%)",
    features: ["App Router & Server Actions", "React 19 concurrent UI", "Three.js & WebGL scenes", "Fluid responsive grids"],
    targetSection: "stack",
  },
  {
    id: "drink-frontend-ts",
    drinkName: "Cobalt Blue Tonic",
    flavorTag: "Botanical Dry Tonic",
    subject: "TypeScript & Tailwind",
    category: "Frontend",
    accent: "#60a5fa",
    bottleBg: "linear-gradient(160deg, #1e3a8a 0%, #2563eb 100%)",
    features: ["Strict static contracts", "Design system tokens", "Accessible WCAG layouts", "Zero-runtime utility styling"],
    targetSection: "stack",
  },
  {
    id: "drink-backend-pg",
    drinkName: "Slate Mineral Reserve",
    flavorTag: "Chilled Sparkling Water",
    subject: "PostgreSQL & Neon",
    category: "Backend",
    accent: "#34d399",
    bottleBg: "linear-gradient(160deg, #064e3b 0%, #059669 100%)",
    features: ["Normalized SQL schemas", "Serverless Neon branching", "MongoDB Atlas & Prisma", "JWT, bcrypt & RBAC auth"],
    targetSection: "stack",
  },
  {
    id: "drink-backend-api",
    drinkName: "Emerald Herbal Craft",
    flavorTag: "Botanical Cold Infusion",
    subject: "Django, Express & REST",
    category: "Backend",
    accent: "#4ade80",
    bottleBg: "linear-gradient(160deg, #14532d 0%, #15803d 100%)",
    features: ["Node.js & Express ES APIs", "Python / Django backends", "Stripe payment pipelines", "Edge TTS & API integrations"],
    targetSection: "stack",
  },
];

interface DrinkFridgeModalProps {
  open: boolean;
  initialFilter?: "All" | "Projects" | "Frontend" | "Backend";
  onClose: () => void;
  onOpenDrink2D: (drink: FridgeDrink) => void;
}

export function DrinkFridgeModal({
  open,
  initialFilter = "All",
  onClose,
  onOpenDrink2D,
}: DrinkFridgeModalProps) {
  const [filter, setFilter] = useState<"All" | "Projects" | "Frontend" | "Backend">(initialFilter);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const visibleDrinks =
    filter === "All" ? FRIDGE_DRINKS : FRIDGE_DRINKS.filter((d) => d.category === filter);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Chilled Drink Fridge Showcase"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border shadow-2xl"
        style={{
          backgroundColor: "#141116",
          borderColor: "rgba(255, 240, 224, 0.14)",
          color: "#faf5ee",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warm Ceramic Chilled Cooler Header */}
        <div
          className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-6"
          style={{
            background: "linear-gradient(90deg, rgba(251,191,36,0.12) 0%, rgba(24,20,26,0.95) 100%)",
            borderColor: "rgba(255, 240, 224, 0.12)",
          }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium text-stone-100 hover:bg-white/10"
              style={{ borderColor: "rgba(255,240,224,0.16)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" /> 3D Shop
            </button>
            <div>
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-tight text-amber-300">
                <Sparkles className="h-3.5 w-3.5" /> Chilled Drink Fridge · Projects &amp; Stack
              </p>
              <p className="text-[11px] text-stone-400">
                Select any craft drink to jump straight to its 2D project card &amp; live architecture
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Drink Fridge"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border text-stone-200 hover:bg-white/10"
            style={{ borderColor: "rgba(255,240,224,0.16)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Filter Shelf Bar */}
        <div
          className="flex shrink-0 flex-wrap items-center gap-1.5 border-b px-4 py-2.5 sm:px-6"
          style={{ backgroundColor: "rgba(255,255,255,0.025)", borderColor: "rgba(255,240,224,0.09)" }}
          role="tablist"
        >
          {(["All", "Projects", "Frontend", "Backend"] as const).map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab)}
                className="rounded-xl px-3 py-1 text-xs font-medium transition-all"
                style={{
                  backgroundColor: active ? "#faf3e8" : "rgba(255,255,255,0.05)",
                  color: active ? "#1c1917" : "#d6d3d1",
                }}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Refrigerated Shelf Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 [scrollbar-width:thin] [scrollbar-color:rgba(251,191,36,0.35)_transparent]">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleDrinks.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onOpenDrink2D(d)}
                className="group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:bg-white/[0.06]"
                style={{
                  backgroundColor: "rgba(255,255,255,0.03)",
                  borderColor: "rgba(255,240,224,0.12)",
                }}
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    {/* Stylized Chilled Can Illustration */}
                    <div
                      className="relative flex h-20 w-12 shrink-0 flex-col items-center justify-between overflow-hidden rounded-xl border shadow-md"
                      style={{
                        background: d.bottleBg,
                        borderColor: "rgba(255,255,255,0.25)",
                      }}
                    >
                      <div className="h-2 w-full bg-stone-200/80" />
                      <span className="px-1 text-center font-mono text-[8.5px] font-bold leading-tight text-white uppercase">
                        {d.subject.split(" ")[0]}
                      </span>
                      <div className="mb-1 h-1 w-8 rounded-full bg-white/45" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                          style={{ backgroundColor: `${d.accent}24`, color: d.accent }}
                        >
                          {d.category}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-300" />
                      </div>
                      <h3 className="mt-1.5 text-sm font-semibold text-stone-50">{d.subject}</h3>
                      <p className="text-[11px] text-amber-200/85">
                        {d.drinkName} · {d.flavorTag}
                      </p>
                    </div>
                  </div>

                  <ul className="mt-3.5 space-y-1 border-t pt-2.5 text-[11.5px] text-stone-300" style={{ borderColor: "rgba(255,240,224,0.08)" }}>
                    {d.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-1.5">
                        <span style={{ color: d.accent }}>•</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-3 flex items-center justify-between pt-1 text-[11px] font-medium text-amber-300">
                  <span>Open 2D Page →</span>
                  {d.liveUrl && (
                    <span className="truncate pl-2 font-mono text-[10px] text-stone-400">
                      {d.liveUrl.replace("https://", "")}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
