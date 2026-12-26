import type { AnimeCharacter, StationId } from "./buildRamenScene";
import type { OsTab } from "./IfajOsOverlay";

export interface TourChapter {
  id: string;
  title: string;
  subtitle: string;
  station: StationId;
  durationSec: number;
  startPos: [number, number, number];
  endPos: [number, number, number];
  startLook: [number, number, number];
  endLook: [number, number, number];
  orbit360?: boolean;
  actionLabel?: string;
  actionMode?: {
    chatSpeaker?: AnimeCharacter;
    fridgeFilter?: "All" | "Projects" | "Frontend" | "Backend";
    osTab?: OsTab;
  };
}

export const TOUR_CHAPTERS: TourChapter[] = [
  {
    id: "establishing",
    title: "IFAJ'S RAMEN — Full Street Overview",
    subtitle: "Cyber-ramen portfolio stall on wet reflective asphalt with swaying lanterns and ambient sky.",
    station: "overview",
    durationSec: 4.2,
    startPos: [5.9, 3.25, 5.9],
    endPos: [3.2, 2.55, 6.35],
    startLook: [-0.2, 1.55, -0.25],
    endLook: [-0.15, 1.55, -0.25],
  },
  {
    id: "rooftop",
    title: "Rooftop Marquee, Dish & Neon Bowl",
    subtitle: "Roofline neon tagline, blinking satellite uplink dish, and rotating ramen ornament.",
    station: "overview",
    durationSec: 4.0,
    startPos: [-2.8, 3.8, 4.6],
    endPos: [2.4, 4.05, 4.65],
    startLook: [-0.35, 3.25, -0.35],
    endLook: [-0.1, 3.25, -0.35],
  },
  {
    id: "diners",
    title: "J.A.R.V.I.S. & F.R.I.D.A.Y. Counter",
    subtitle: "Anime AI companions dining on steaming ramen at the timber bar — click either to voice chat.",
    station: "ramenChat",
    durationSec: 4.4,
    startPos: [-0.45, 1.62, 2.52],
    endPos: [1.1, 1.54, 2.38],
    startLook: [0.34, 1.24, -0.28],
    endLook: [0.36, 1.24, -0.28],
    actionLabel: "Talk to J.A.R.V.I.S.",
    actionMode: { chatSpeaker: "jarvis" },
  },
  {
    id: "signpost",
    title: "Street Signpost & Chalkboard Menu",
    subtitle: "Hand-painted direction plaques and corner lantern glow guiding visitors across stations.",
    station: "overview",
    durationSec: 3.6,
    startPos: [-4.15, 1.95, 3.95],
    endPos: [-1.85, 1.62, 3.65],
    startLook: [-2.3, 1.28, 1.48],
    endLook: [-2.2, 1.3, 1.4],
  },
  {
    id: "fridge",
    title: "Chilled Project & Stack Drink Cooler",
    subtitle: "Interactive vending fridge stocked with drinks for Full-Stack projects, frontend, and backend tools.",
    station: "projects",
    durationSec: 4.2,
    startPos: [4.15, 1.72, 2.75],
    endPos: [2.95, 1.46, 2.38],
    startLook: [2.42, 1.15, 0.08],
    endLook: [2.42, 1.18, 0.08],
    actionLabel: "Open Drink Fridge",
    actionMode: { fridgeFilter: "All" },
  },
  {
    id: "credentials",
    title: "Dev CRT Monitor & Achievement Wall",
    subtitle: "Interior terminal and framed wall plaques covering BAIUST CSE, IUPC volunteering, and marathons.",
    station: "about",
    durationSec: 4.2,
    startPos: [-0.85, 1.85, 2.52],
    endPos: [-1.45, 1.72, 1.76],
    startLook: [-1.62, 1.72, -0.95],
    endLook: [-1.72, 1.75, -0.78],
    actionLabel: "Inspect About & Certs",
    actionMode: { osTab: "about" },
  },
  {
    id: "contact",
    title: "Retro Contact Arcade & Easel",
    subtitle: "Direct contact terminal, printable CV shortcut, GitHub telemetry, and A-frame chalkboard.",
    station: "contact",
    durationSec: 3.8,
    startPos: [2.95, 1.68, 2.55],
    endPos: [2.15, 1.54, 2.08],
    startLook: [1.92, 1.18, -0.65],
    endLook: [1.98, 1.18, -1.05],
    actionLabel: "Open Contact & CV",
    actionMode: { osTab: "contact" },
  },
  {
    id: "flyaround",
    title: "Full 360° Exterior Flyaround",
    subtitle: "Sweeping past the timber walls, rear exhaust unit, and glowing street before returning to overview.",
    station: "overview",
    durationSec: 8.6,
    startPos: [5.05, 3.12, 5.98],
    endPos: [5.05, 3.12, 5.98],
    startLook: [-0.26, 1.48, -0.2],
    endLook: [-0.26, 1.48, -0.2],
    orbit360: true,
  },
];
