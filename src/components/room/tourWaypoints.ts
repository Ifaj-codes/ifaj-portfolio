import type { AnimeCharacter, RoomTheme, StationId } from "./buildRamenScene";
import type { OsTab } from "./IfajOsOverlay";

export interface TourChapter {
  id: string;
  title: string;
  subtitle: string;
  theme: RoomTheme;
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
    switchTo2DTour?: boolean;
  };
}

export const TOUR_CHAPTERS: TourChapter[] = [
  {
    id: "establishing-night",
    title: "Night View — Street Overview",
    subtitle: "Cyber-ramen portfolio stall on wet reflective asphalt under neon lanterns and night sky.",
    theme: "night",
    station: "overview",
    durationSec: 4.0,
    startPos: [5.9, 3.25, 5.9],
    endPos: [3.2, 2.55, 6.35],
    startLook: [-0.2, 1.55, -0.25],
    endLook: [-0.15, 1.55, -0.25],
  },
  {
    id: "rooftop-night",
    title: "Night Rooftop, Dish & Neon Bowl",
    subtitle: "Glowing IFAJ'S RAMEN marquee, blinking satellite uplink dish, and rotating ramen ornament.",
    theme: "night",
    station: "overview",
    durationSec: 3.8,
    startPos: [-2.8, 3.8, 4.6],
    endPos: [2.4, 4.05, 4.65],
    startLook: [-0.35, 3.25, -0.35],
    endLook: [-0.1, 3.25, -0.35],
  },
  {
    id: "diners-night",
    title: "J.A.R.V.I.S. & F.R.I.D.A.Y. Counter",
    subtitle: "Anime AI companions dining on steaming ramen at the timber bar — click either to voice chat.",
    theme: "night",
    station: "ramenChat",
    durationSec: 4.2,
    startPos: [-0.45, 1.62, 2.52],
    endPos: [1.1, 1.54, 2.38],
    startLook: [0.34, 1.24, -0.28],
    endLook: [0.36, 1.24, -0.28],
    actionLabel: "Talk to J.A.R.V.I.S.",
    actionMode: { chatSpeaker: "jarvis" },
  },
  {
    id: "fridge-night",
    title: "Chilled Project & Stack Cooler",
    subtitle: "Neon-lit vending fridge stocked with clickable project & stack drinks (KhaasBazar, ZenSpace, etc.).",
    theme: "night",
    station: "projects",
    durationSec: 4.0,
    startPos: [4.15, 1.72, 2.75],
    endPos: [2.95, 1.46, 2.38],
    startLook: [2.42, 1.15, 0.08],
    endLook: [2.42, 1.18, 0.08],
    actionLabel: "Open Drink Fridge",
    actionMode: { fridgeFilter: "All" },
  },
  {
    id: "terminal-arcade-night",
    title: "CRT Terminal, Certs & Contact Arcade",
    subtitle: "Interior terminal, framed wall achievements, contact arcade cabinet, and A-frame chalkboard.",
    theme: "night",
    station: "about",
    durationSec: 4.2,
    startPos: [-1.4, 1.76, 1.88],
    endPos: [2.15, 1.56, 2.15],
    startLook: [-1.62, 1.72, -0.95],
    endLook: [1.95, 1.18, -1.02],
    actionLabel: "Inspect About & CV",
    actionMode: { osTab: "about" },
  },
  {
    id: "day-winter-bird",
    title: "Day View — Morning Sky & Winter Bird",
    subtitle: "Switching to crisp morning sunlight featuring the singing winter robin perched atop the stall.",
    theme: "day",
    station: "overview",
    durationSec: 4.4,
    startPos: [-2.4, 3.65, 4.45],
    endPos: [1.65, 3.45, 4.15],
    startLook: [-0.2, 3.15, -0.32],
    endLook: [0.05, 3.12, -0.25],
  },
  {
    id: "day-signpost-counter",
    title: "Day View — Sunlit Stall & Signpost",
    subtitle: "Warm daylight view over the street signpost, chalkboard menu, lanterns, and front counter.",
    theme: "day",
    station: "overview",
    durationSec: 4.0,
    startPos: [-3.95, 1.92, 3.95],
    endPos: [0.65, 1.95, 4.35],
    startLook: [-2.2, 1.3, 1.35],
    endLook: [0.2, 1.35, -0.15],
  },
  {
    id: "day-flyaround-2d",
    title: "Day View — 360° Exterior Flyaround -> 2D",
    subtitle: "Full 360° daylight loop around every wall and rear unit before continuing into the 2D Portfolio tour.",
    theme: "day",
    station: "overview",
    durationSec: 7.8,
    startPos: [5.05, 3.12, 5.98],
    endPos: [5.05, 3.12, 5.98],
    startLook: [-0.26, 1.48, -0.2],
    endLook: [-0.26, 1.48, -0.2],
    orbit360: true,
    actionLabel: "Start 2D Tour",
    actionMode: { switchTo2DTour: true },
  },
];
