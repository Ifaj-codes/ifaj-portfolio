export interface WolfSoundOption {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  src: string;
}

// Verified public-domain (USFWS / Wikimedia Commons) and CC-BY real wolf field recordings
export const WOLF_SOUNDS: WolfSoundOption[] = [
  {
    id: "lone-timber",
    title: "Lone Timber Alpha",
    subtitle: "USFWS grey wolf field call",
    duration: "4.8s",
    src: "/audio/wolves/lone-timber-howl.mp3",
  },
  {
    id: "midnight-forest",
    title: "Midnight Echo Howl",
    subtitle: "Distant deep timber howl",
    duration: "5.0s",
    src: "/audio/wolves/midnight-forest-howl.mp3",
  },
  {
    id: "pack-rally",
    title: "Pack Rally Chorus",
    subtitle: "Multi-wolf pack vocalization",
    duration: "6.0s",
    src: "/audio/wolves/pack-rally-chorus.mp3",
  },
  {
    id: "wild-solo",
    title: "Close Wild Cry",
    subtitle: "Sharp solo timber cry",
    duration: "2.9s",
    src: "/audio/wolves/wild-solo-cry.mp3",
  },
];

const STORAGE_KEY = "ifaj-wolf-sound";

export function getSelectedWolfId(): string {
  if (typeof window === "undefined") return WOLF_SOUNDS[0].id;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && WOLF_SOUNDS.some((w) => w.id === saved)) return saved;
  } catch {
    // ignore storage read error
  }
  return WOLF_SOUNDS[0].id;
}

export function setSelectedWolfId(id: string): WolfSoundOption {
  const match = WOLF_SOUNDS.find((w) => w.id === id) ?? WOLF_SOUNDS[0];
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, match.id);
    } catch {
      // ignore storage write error
    }
  }
  return match;
}

export function getSelectedWolfSound(): WolfSoundOption {
  const id = getSelectedWolfId();
  return WOLF_SOUNDS.find((w) => w.id === id) ?? WOLF_SOUNDS[0];
}
