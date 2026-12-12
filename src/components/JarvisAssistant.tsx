"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Copy,
  Download,
  Maximize2,
  Mic,
  Minimize2,
  Send,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import type {
  ButlerPersona,
  GeneratedMedia,
  JarvisAction,
  JarvisLang,
  JarvisResponse,
  JarvisTraceStep,
} from "@/lib/jarvisEngine";

interface ChatTurn {
  id: string;
  role: "user" | "jarvis";
  text: string;
  lang?: JarvisLang;
  mode?: string;
  trace?: JarvisTraceStep[];
  actions?: JarvisAction[];
  generatedImage?: GeneratedMedia;
}

interface JarvisAssistantProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExecuteAction: (action: JarvisAction) => void;
}

type ModeKey = "concierge" | "fun" | "motivate" | "art" | "math";

const MODE_PROMPTS: Record<ModeKey, { label: string; chips: string[] }> = {
  concierge: {
    label: "Butler",
    chips: ["Why hire Ifaj?", "Latest GitHub repos", "Cumilla weather", "Inspect FixMate"],
  },
  fun: {
    label: "Wit & Banter",
    chips: ["Tell me a clever joke", "Ask me a riddle", "Roast me gently", "Tumi kemon acho?"],
  },
  motivate: {
    label: "Motivate",
    chips: ["Motivate me to keep coding", "Mon kharap, himmat dao", "Exam & interview grind advice"],
  },
  art: {
    label: "Visual Studio",
    chips: ["Draw an Iron Man workshop", "Create a cyber Dhaka skyline in rain", "Render futuristic mountain dawn"],
  },
  math: {
    label: "Math & Code",
    chips: ["Solve x^2 - 5x + 6 = 0", "Explain Binary Search", "System design rate limiter", "What is Quantum computing?"],
  },
};

function FormattedMessage({ text }: { text: string }) {
  const blocks = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-2.5 leading-relaxed">
      {blocks.map((block, idx) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const inner = block.slice(3, -3).replace(/^[a-z]+\n/i, "").trim();
          return (
            <div key={idx} className="overflow-hidden rounded-xl border border-cyan-400/20 bg-[#050811]">
              <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5 font-mono text-[10px] text-cyan-300/80">
                <span>CODE SNIPPET</span>
                <button
                  type="button"
                  onClick={() => void navigator.clipboard?.writeText(inner)}
                  className="inline-flex items-center gap-1 hover:text-white"
                >
                  <Copy className="h-3 w-3" /> Copy
                </button>
              </div>
              <pre className="overflow-x-auto p-3 font-mono text-xs text-slate-100">{inner}</pre>
            </div>
          );
        }
        // Format **bold** and `code` cleanly
        const parts = block.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
        return (
          <p key={idx} className="whitespace-pre-wrap">
            {parts.map((part, i) => {
              if (part.startsWith("**") && part.endsWith("**")) {
                return (
                  <strong key={i} className="font-semibold text-white">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith("`") && part.endsWith("`")) {
                return (
                  <code key={i} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-cyan-300">
                    {part.slice(1, -1)}
                  </code>
                );
              }
              return <span key={i}>{part}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

function selectFallbackVoice(voices: SpeechSynthesisVoice[], lang: JarvisLang): { voice?: SpeechSynthesisVoice; pitch: number; rate: number } {
  if (!voices.length) return { pitch: 1.0, rate: 1.02 };
  if (lang === "bn" || lang === "banglish") {
    const v = voices.find((x) => x.lang.toLowerCase().startsWith("bn"));
    return { voice: v, pitch: 1.0, rate: 1.0 };
  }
  if (lang === "hi") {
    const v = voices.find((x) => x.lang.toLowerCase().startsWith("hi"));
    return { voice: v, pitch: 1.0, rate: 1.0 };
  }
  if (lang === "ur") {
    const v = voices.find((x) => x.lang.toLowerCase().startsWith("ur"));
    return { voice: v, pitch: 1.0, rate: 1.0 };
  }
  const preferredNames = ["online (natural)", "google uk english male", "microsoft ryan", "daniel", "arthur"];
  const byName = voices.find((v) => preferredNames.some((n) => v.name.toLowerCase().includes(n)));
  const byUk = voices.find((v) => v.lang.toLowerCase() === "en-gb");
  return { voice: byName || byUk || voices[0], pitch: 1.0, rate: 1.02 };
}

const WELCOME_TURN: ChatTurn = {
  id: "welcome",
  role: "jarvis",
  lang: "en",
  mode: "jarvis-core",
  text: "At your service. I am **JARVIS**, Ifaj's **AI Butler** — fluent in **English, বাংলা, Banglish, हिन्दी, and اردو**. Switch between **JARVIS** & **FRIDAY** voices above, generate **any custom AI artwork**, solve **math & DSA**, check live city weather or GitHub activity, or explore witty banter.",
  trace: [{ tool: "butler_core('v3.0')", result: "JARVIS & FRIDAY Voices · Flux Art · Math · Weather · GitHub" }],
  actions: [
    { type: "scroll", value: "work", label: "Explore Work" },
    { type: "open_cv", label: "Printable CV" },
  ],
};

export function JarvisAssistant({ open, onOpenChange, onExecuteAction }: JarvisAssistantProps) {
  const [input, setInput] = useState("");
  const [activeMode, setActiveMode] = useState<ModeKey>("concierge");
  const [persona, setPersona] = useState<ButlerPersona>("jarvis");
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [provider, setProvider] = useState<"auto" | "gemini" | "claude" | "openai" | "openrouter" | "groq">("auto");
  const [byokKey, setByokKey] = useState("");
  const [elevenKey, setElevenKey] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([WELCOME_TURN]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const speakSeqRef = useRef(0);
  const seqRef = useRef(0);
  const turnSeedRef = useRef(0);

  const nextId = (prefix: string) => {
    seqRef.current += 1;
    return `${prefix}-${seqRef.current}`;
  };

  const stopAudio = () => {
    speakSeqRef.current += 1;
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [turns, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpenChange, open]);

  const getVoicesSafe = async (): Promise<SpeechSynthesisVoice[]> => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
    const current = window.speechSynthesis.getVoices();
    if (current.length > 0) return current;
    return await new Promise<SpeechSynthesisVoice[]>((resolve) => {
      const done = () => {
        window.speechSynthesis.removeEventListener("voiceschanged", done);
        resolve(window.speechSynthesis.getVoices());
      };
      window.speechSynthesis.addEventListener("voiceschanged", done);
      setTimeout(() => {
        window.speechSynthesis.removeEventListener("voiceschanged", done);
        resolve(window.speechSynthesis.getVoices());
      }, 250);
    });
  };

  const speakFallback = async (text: string, lang: JarvisLang, activePersona: ButlerPersona, seqId: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (seqId !== speakSeqRef.current) return;
    try {
      const plain = text.replace(/```[\s\S]*?```/g, "Code block shown on screen.").replace(/[*_`#>~]/g, "");
      const utter = new SpeechSynthesisUtterance(plain);
      const voices = await getVoicesSafe();
      if (seqId !== speakSeqRef.current) return;

      const femaleHint =
        activePersona === "friday"
          ? voices.find((v) => /emily|sonia|hazel|libby|samantha|aria|jenny|female/i.test(v.name) && /en/i.test(v.lang))
          : undefined;
      const tuned = femaleHint
        ? { voice: femaleHint, pitch: 1.02, rate: 1.02 }
        : selectFallbackVoice(voices, lang);

      if (tuned.voice) utter.voice = tuned.voice;
      utter.pitch = tuned.pitch;
      utter.rate = tuned.rate;
      utter.onstart = () => {
        if (seqId === speakSeqRef.current) setSpeaking(true);
      };
      utter.onend = () => {
        if (seqId === speakSeqRef.current) setSpeaking(false);
      };
      utter.onerror = () => {
        if (seqId === speakSeqRef.current) setSpeaking(false);
      };
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter);
    } catch {
      if (seqId === speakSeqRef.current) setSpeaking(false);
    }
  };

  const speak = async (text: string, lang: JarvisLang = "en", force = false, voiceOverride?: ButlerPersona) => {
    if (!force && !voiceEnabled) return;
    stopAudio();
    const mySeq = speakSeqRef.current;
    const activePersona = voiceOverride ?? persona;
    const controller = new AbortController();
    ttsAbortRef.current = controller;
    setSpeaking(true);

    try {
      const clean = text.replace(/```[\s\S]*?```/g, "See the code snippet in the chat.");
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          text: clean,
          lang,
          persona: activePersona,
          elevenKey: elevenKey.trim() || undefined,
          openaiKey: provider === "openai" && byokKey.trim() ? byokKey.trim() : undefined,
        }),
      });
      if (mySeq !== speakSeqRef.current) return;
      if (!res.ok) throw new Error("TTS HTTP error");

      const quality = res.headers.get("X-Jarvis-Voice-Quality");
      if (quality === "fallback") {
        const voices = await getVoicesSafe();
        if (mySeq !== speakSeqRef.current) return;
        const tuned = selectFallbackVoice(voices, lang);
        if (tuned.voice && /natural|google uk|daniel|arthur|emily|sonia/i.test(tuned.voice.name)) {
          await speakFallback(text, lang, activePersona, mySeq);
          return;
        }
      }

      const blob = await res.blob();
      if (mySeq !== speakSeqRef.current) return;
      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => {
        if (mySeq === speakSeqRef.current) setSpeaking(false);
      };
      audio.onerror = () => {
        if (mySeq === speakSeqRef.current) setSpeaking(false);
      };
      await audio.play();
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (mySeq !== speakSeqRef.current) return;
      setSpeaking(false);
      await speakFallback(text, lang, activePersona, mySeq);
    }
  };

  const handleVoiceInput = () => {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; start: () => void };
      webkitSpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; start: () => void };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = "en-US";
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript;
      if (transcript) void sendMessage(transcript);
    };
    rec.start();
  };

  const downloadArtworkPng = (media: GeneratedMedia) => {
    if (media.url.startsWith("data:image/jpeg") || media.url.startsWith("data:image/png")) {
      const a = document.createElement("a");
      a.href = media.url;
      a.download = `jarvis-art-${media.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 24) || "render"}.jpg`;
      a.click();
      return;
    }
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 800;
      canvas.height = 500;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 800, 500);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `jarvis-art-${media.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 24) || "render"}.png`;
      a.click();
    };
    img.src = media.url;
  };

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;

    const userTurn: ChatTurn = { id: nextId("u"), role: "user", text: clean };
    setTurns((prev) => [...prev, userTurn]);
    setInput("");
    setLoading(true);
    turnSeedRef.current += 1;

    try {
      const res = await fetch("/api/jarvis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          provider,
          persona,
          byokKey: byokKey.trim() || undefined,
          turnSeed: turnSeedRef.current,
        }),
      });
      const data = (await res.json()) as JarvisResponse;
      const jarvisTurn: ChatTurn = {
        id: nextId("j"),
        role: "jarvis",
        text: data.reply,
        lang: data.lang,
        mode: data.mode,
        trace: data.trace,
        actions: data.actions,
        generatedImage: data.generatedImage,
      };
      setTurns((prev) => [...prev, jarvisTurn]);
      void speak(data.reply, data.lang);

      const auto = data.actions?.find((a) => a.autoExecute);
      if (auto) {
        onExecuteAction(auto);
      }
    } catch {
      setTurns((prev) => [
        ...prev,
        {
          id: nextId("err"),
          role: "jarvis",
          text: "Connection hiccup reaching the server. Please try again in a second, or inspect any project directly.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Open JARVIS AI Butler"
          className="no-print float-gentle fixed right-4 bottom-4 z-40 inline-flex min-h-13 items-center gap-3 rounded-full border border-slate-700/80 bg-[#090d16]/95 px-4 py-2.5 text-slate-100 shadow-2xl backdrop-blur-xl transition-transform hover:-translate-y-0.5 hover:border-cyan-400/50 sm:right-6 sm:bottom-6"
          style={{
            boxShadow: "0 18px 42px -12px rgba(0, 0, 0, 0.75), 0 0 28px -10px rgba(34, 211, 238, 0.25)",
          }}
        >
          <span className="relative flex h-7 w-7 items-center justify-center">
            <span
              aria-hidden="true"
              className="jarvis-orb-ring absolute inset-0 rounded-full border border-dashed border-cyan-400/65"
            />
            <span
              className={`h-2.5 w-2.5 rounded-full ${persona === "friday" ? "bg-amber-400" : "bg-cyan-400"}`}
              style={{ boxShadow: persona === "friday" ? "0 0 12px #fbbf24" : "0 0 12px #22d3ee" }}
            />
          </span>
          <span className="text-left">
            <span className="block font-mono text-xs font-semibold tracking-widest text-slate-100">
              {persona === "friday" ? "FRIDAY" : "JARVIS"}
            </span>
            <span className="block text-[10px] text-slate-400">AI Butler · ⌘J</span>
          </span>
        </button>
      )}

      {open && (
        <>
          {expanded && (
            <div
              aria-hidden="true"
              onClick={() => onOpenChange(false)}
              className="no-print fixed inset-0 z-40 bg-black/60 backdrop-blur-xs"
            />
          )}
          <aside
            aria-label="JARVIS AI Butler"
            role="dialog"
            aria-modal={expanded}
            className={`no-print fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#080b12]/96 text-slate-100 shadow-2xl backdrop-blur-2xl transition-all ${
              expanded
                ? "inset-4 mx-auto my-auto h-[min(86vh,820px)] w-[min(900px,calc(100vw-32px))]"
                : "right-3 bottom-3 h-[min(650px,88vh)] w-[min(460px,calc(100vw-24px))] sm:right-6 sm:bottom-6"
            }`}
          style={{
            boxShadow:
              "0 30px 90px -18px rgba(0, 0, 0, 0.9), 0 0 38px -16px rgba(34, 211, 238, 0.18), inset 0 1px 0 rgba(255,255,255,0.08)",
          }}
        >
          {/* Assistant header */}
          <div
            className="flex items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2.5"
            style={{
              background:
                "linear-gradient(135deg, rgba(15, 23, 42, 0.94) 0%, rgba(11, 17, 30, 0.96) 65%, rgba(28, 25, 23, 0.72) 100%)",
            }}
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
                <span
                  aria-hidden="true"
                  className={`jarvis-orb-ring absolute inset-0 rounded-full border-2 border-dashed ${
                    persona === "friday" ? "border-amber-400/55" : "border-cyan-400/55"
                  }`}
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-1.5 rounded-full border border-white/15"
                />
                <span
                  className={`h-2.5 w-2.5 rounded-full ${persona === "friday" ? "bg-amber-400" : "bg-cyan-400"}`}
                  style={{
                    boxShadow:
                      loading || speaking
                        ? persona === "friday"
                          ? "0 0 20px #fbbf24, 0 0 32px #ea580c"
                          : "0 0 20px #22d3ee, 0 0 32px #38bdf8"
                        : "0 0 10px rgba(34, 211, 238, 0.6)",
                  }}
                />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate font-mono text-xs font-semibold tracking-wider text-slate-100">
                    {persona === "friday" ? "FRIDAY" : "JARVIS"} ·{" "}
                    <span className="text-cyan-300">AI Butler</span>
                  </p>
                  {speaking ? (
                    <span className="inline-flex h-3 shrink-0 items-end gap-0.5" aria-hidden="true">
                      <span className="jarvis-eq-bar h-3 w-0.5 rounded bg-cyan-400" style={{ animationDelay: "0ms" }} />
                      <span className="jarvis-eq-bar h-3 w-0.5 rounded bg-amber-400" style={{ animationDelay: "150ms" }} />
                      <span className="jarvis-eq-bar h-3 w-0.5 rounded bg-cyan-400" style={{ animationDelay: "300ms" }} />
                    </span>
                  ) : (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  )}
                </div>
                <p className="truncate font-mono text-[10px] text-slate-400">
                  {speaking
                    ? `${persona === "friday" ? "FRIDAY" : "JARVIS"} speaking...`
                    : loading
                    ? "Thinking..."
                    : "Math · Art · Weather · GitHub · EN/বাংলা/HI/UR"}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setTurns([WELCOME_TURN]);
                }}
                aria-label="Clear JARVIS chat"
                className="inline-flex min-h-9 min-w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-label={expanded ? "Dock JARVIS" : "Expand JARVIS"}
                className="inline-flex min-h-9 min-w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen((v) => !v)}
                aria-label="Configure AI Provider"
                className={`inline-flex min-h-9 min-w-8 items-center justify-center rounded-lg transition-colors hover:bg-white/10 ${
                  settingsOpen || byokKey ? "text-cyan-300" : "text-slate-400"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (voiceEnabled) stopAudio();
                  setVoiceEnabled((v) => !v);
                }}
                aria-label={voiceEnabled ? "Mute JARVIS voice" : "Enable JARVIS voice"}
                className={`inline-flex min-h-9 min-w-8 items-center justify-center rounded-lg transition-colors hover:bg-white/10 ${
                  voiceEnabled ? "text-cyan-300" : "text-slate-400"
                }`}
              >
                {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Back to Portfolio"
                className="ml-1 inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 font-mono text-[11px] font-medium text-slate-200 transition-colors hover:border-cyan-400/40 hover:bg-white/10 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-cyan-300" />
                <span className="sm:hidden">Back</span>
                <span className="hidden sm:inline">Portfolio</span>
              </button>
            </div>
          </div>

          {/* Mode tabs and voice switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0a101f] px-3 py-2">
            <div className="flex flex-wrap gap-1">
              {(Object.keys(MODE_PROMPTS) as ModeKey[]).map((m) => {
                const active = activeMode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setActiveMode(m)}
                    className={`rounded-lg px-2 py-1 font-mono text-[10px] transition-colors ${
                      active ? "bg-cyan-400/20 text-cyan-200 border border-cyan-400/40" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                    }`}
                  >
                    {MODE_PROMPTS[m].label}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Butler voice persona"
              className="inline-flex shrink-0 rounded-lg border border-white/10 bg-[#060911] p-0.5 font-mono text-[10px]"
            >
              {(["jarvis", "friday"] as const).map((p) => {
                const active = persona === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setPersona(p);
                    }}
                    className={`rounded-md px-2 py-0.5 uppercase transition-colors ${
                      active
                        ? p === "friday"
                          ? "bg-amber-500/20 text-amber-200"
                          : "bg-cyan-400/20 text-cyan-200"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional API key settings */}
          {settingsOpen && (
            <div className="space-y-2 border-b border-white/10 bg-[#0b1326] px-4 py-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="jarvis-provider" className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                  Cloud AI Brain (Optional)
                </label>
                <select
                  id="jarvis-provider"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value as typeof provider)}
                  className="rounded-lg border border-cyan-400/30 bg-[#060913] px-2 py-1 font-mono text-xs text-slate-100 outline-none"
                >
                  <option value="auto">Auto (Env / Hybrid Core)</option>
                  <option value="gemini">Google Gemini</option>
                  <option value="claude">Anthropic Claude</option>
                  <option value="openai">OpenAI ChatGPT + DALL·E 3</option>
                  <option value="openrouter">OpenRouter</option>
                  <option value="groq">Groq Llama</option>
                </select>
              </div>
              <input
                type="password"
                value={byokKey}
                onChange={(e) => setByokKey(e.target.value)}
                placeholder="LLM API key: Gemini / Groq / OpenAI / Claude (session only)"
                className="w-full rounded-lg border border-white/15 bg-[#060913] px-2.5 py-1.5 font-mono text-[11px] text-slate-100 outline-none focus:border-cyan-400"
              />
              <input
                type="password"
                value={elevenKey}
                onChange={(e) => setElevenKey(e.target.value)}
                placeholder="Optional ElevenLabs key (default: free Kokoro-82M / Edge Neural)"
                className="w-full rounded-lg border border-white/15 bg-[#060913] px-2.5 py-1.5 font-mono text-[11px] text-slate-100 outline-none focus:border-cyan-400"
              />
              <p className="font-mono text-[10px] text-slate-400">
                Free mode includes Flux Art, Kokoro UK voice, Math &amp; Wiki. Add a free Gemini/Groq key here or in Vercel Env for unlimited chat.
              </p>
            </div>
          )}

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
            {turns.map((turn) => (
              <div key={turn.id} className={turn.role === "user" ? "flex justify-end" : "space-y-2"}>
                {turn.role === "user" ? (
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-amber-500/35 bg-gradient-to-br from-[#9a3412]/90 to-[#7c2d12]/90 px-3.5 py-2.5 text-sm text-amber-50 shadow-md">
                    {turn.text}
                  </div>
                ) : (
                  <div className="rounded-2xl rounded-bl-sm border border-white/10 bg-[#0d121d]/95 p-3.5 text-sm text-slate-200 shadow-lg">
                    {turn.trace && turn.trace.length > 0 && (
                      <div className="mb-2.5 space-y-1 border-b border-white/10 pb-2">
                        {turn.trace.map((st, idx) => (
                          <p key={idx} className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
                            <Terminal className="h-3 w-3 shrink-0 text-cyan-400" />
                            <span className="truncate">
                              <strong className="text-cyan-200">{st.tool}</strong> → {st.result}
                            </span>
                          </p>
                        ))}
                      </div>
                    )}

                    <FormattedMessage text={turn.text} />

                    {turn.generatedImage && (
                      <div className="mt-3 overflow-hidden rounded-xl border border-cyan-400/30 bg-black/50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={turn.generatedImage.url}
                          alt={turn.generatedImage.title}
                          className="h-auto w-full object-cover"
                        />
                        <div className="flex items-center justify-between bg-[#060913] px-3 py-2 font-mono text-[10px]">
                          <span className="flex items-center gap-1.5 text-cyan-300">
                            <Sparkles className="h-3 w-3" /> {turn.generatedImage.styleTag}
                          </span>
                          <button
                            type="button"
                            onClick={() => downloadArtworkPng(turn.generatedImage!)}
                            className="inline-flex items-center gap-1 font-medium text-amber-400 hover:underline"
                          >
                            <Download className="h-3 w-3" /> Download
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void speak(turn.text, turn.lang ?? "en", true, persona)}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1 font-mono text-[10px] text-slate-300 transition-colors hover:border-cyan-400/35 hover:bg-white/10"
                      >
                        <Volume2 className="h-3 w-3 text-cyan-400" /> Listen ({persona.toUpperCase()})
                      </button>
                      {turn.mode && (
                        <span className="font-mono text-[10px] text-slate-500">· {turn.mode}</span>
                      )}
                    </div>

                    {turn.actions && turn.actions.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {turn.actions.map((act, i) => (
                          <button
                            key={`${act.type}-${i}`}
                            type="button"
                            onClick={() => onExecuteAction(act)}
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-2.5 font-mono text-[11px] text-cyan-200 transition-colors hover:bg-cyan-400/20"
                          >
                            {act.label} <ArrowUpRight className="h-3 w-3" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Mode Quick Chips */}
          <div className="flex flex-wrap gap-1.5 border-t border-white/10 bg-[#080d1a] px-3 py-2.5">
            {MODE_PROMPTS[activeMode].chips.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendMessage(prompt)}
                className="rounded-full border border-cyan-400/25 bg-cyan-400/5 px-2.5 py-1 font-mono text-[10px] text-cyan-200/90 transition-colors hover:bg-cyan-400/15"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-white/10 bg-[#060913] p-3"
          >
            <button
              type="button"
              onClick={handleVoiceInput}
              aria-label="Speak to JARVIS"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-cyan-300"
            >
              <Mic className="h-4 w-4" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI Butler · Render art · Math · Code · Weather · বাংলা/HI/UR..."
              className="min-h-11 flex-1 rounded-xl border border-white/15 bg-[#0c1222] px-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message to AI Butler"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-600 to-sky-600 text-white shadow-lg transition-opacity hover:opacity-95 disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </aside>
        </>
      )}
    </>
  );
}
