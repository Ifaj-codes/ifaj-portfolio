"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Download, ImagePlus, Play, Send, Square, Volume2, VolumeX, X } from "lucide-react";
import type { AnimeCharacter } from "./buildRamenScene";
import { WOLF_SOUNDS, getSelectedWolfId, setSelectedWolfId, type WolfSoundOption } from "@/data/wolfSounds";

let turnSeq = 0;
function nextTurnId(prefix: string): string {
  turnSeq += 1;
  return `${prefix}-${turnSeq}`;
}

let voiceAudioCtx: AudioContext | null = null;
function getVoiceAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!voiceAudioCtx) voiceAudioCtx = new Ctx();
  if (voiceAudioCtx.state === "suspended") {
    void voiceAudioCtx.resume().catch(() => undefined);
  }
  return voiceAudioCtx;
}

function playStarkHudChime(who: AnimeCharacter): void {
  const ctx = getVoiceAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const tones = who === "jarvis" ? [740, 1108] : [880, 1318];
  tones.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + idx * 0.055);
    gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
    gain.gain.linearRampToValueAtTime(0.028, now + idx * 0.055 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.055);
    osc.stop(now + idx * 0.055 + 0.16);
  });
}

function connectStarkVoiceAcoustic(audio: HTMLAudioElement): void {
  const ctx = getVoiceAudioContext();
  if (!ctx) return;
  try {
    const src = ctx.createMediaElementSource(audio);

    // Crisp Stark HUD helmet acoustics: tightened low-cut, vocal clarity & tight metallic micro-chamber
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 135;

    const presence = ctx.createBiquadFilter();
    presence.type = "peaking";
    presence.frequency.value = 2750;
    presence.Q.value = 1.25;
    presence.gain.value = 3.8;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3.5;

    const dry = ctx.createGain();
    dry.gain.value = 1.0;

    const delayA = ctx.createDelay(0.1);
    delayA.delayTime.value = 0.009;
    const delayB = ctx.createDelay(0.1);
    delayB.delayTime.value = 0.021;

    const wetFilter = ctx.createBiquadFilter();
    wetFilter.type = "lowpass";
    wetFilter.frequency.value = 3600;

    const wet = ctx.createGain();
    wet.gain.value = 0.16;

    src.connect(hp);
    hp.connect(presence);
    presence.connect(comp);
    comp.connect(dry);
    dry.connect(ctx.destination);

    comp.connect(delayA);
    delayA.connect(delayB);
    delayB.connect(wetFilter);
    wetFilter.connect(wet);
    wet.connect(ctx.destination);
  } catch {
    // Fallback to direct audio output when media routing is unavailable
  }
}

interface ChatTurn {
  id: string;
  role: "user" | "jarvis" | "friday";
  text: string;
  imageUrl?: string;
  fallbackImageUrl?: string;
  imagePrompt?: string;
  showWolfSelector?: boolean;
}

interface RamenChatOverlayProps {
  open: boolean;
  speaker: AnimeCharacter;
  onSpeakerChange: (who: AnimeCharacter) => void;
  onTalkingChange: (who: AnimeCharacter | null) => void;
  onClose: () => void;
}

const PROMPTS = [
  "Wolf sounds",
  "What is ZenSpace?",
  "Weather in Dhaka",
  "Latest AI news",
  "Draw cyberpunk wolf in mist",
  "Solve 3x + 7 = 28",
];

function AnimeAvatar({ who, talking }: { who: AnimeCharacter; talking: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="h-11 w-11 shrink-0 rounded-full border border-white/20 bg-[#1a1d2b]" aria-hidden="true">
      {/* Hair back */}
      <circle cx="32" cy="30" r="21" fill={who === "jarvis" ? "#0f172a" : "#4c1d4b"} />
      {/* Face */}
      <circle cx="32" cy="34" r="15" fill={who === "jarvis" ? "#ffe3cc" : "#ffe8d8"} />
      {/* Bangs */}
      <path
        d="M16 29 Q24 14 32 24 Q40 14 48 29 L48 18 Q32 6 16 18 Z"
        fill={who === "jarvis" ? "#0f172a" : "#4c1d4b"}
      />
      {who === "friday" && (
        <>
          <circle cx="14" cy="24" r="4" fill="#f43f5e" />
          <circle cx="50" cy="24" r="4" fill="#f43f5e" />
        </>
      )}
      {/* Eyes */}
      <ellipse cx="26" cy="34" rx="2.6" ry="3.4" fill={who === "jarvis" ? "#0284c7" : "#ec4899"} />
      <ellipse cx="38" cy="34" rx="2.6" ry="3.4" fill={who === "jarvis" ? "#0284c7" : "#ec4899"} />
      <circle cx="25.2" cy="32.8" r="1" fill="#ffffff" />
      <circle cx="37.2" cy="32.8" r="1" fill="#ffffff" />
      {/* Blush */}
      <ellipse cx="21" cy="39" rx="3" ry="1.5" fill="rgba(244,114,182,0.45)" />
      <ellipse cx="43" cy="39" rx="3" ry="1.5" fill="rgba(244,114,182,0.45)" />
      {/* Mouth */}
      {talking ? (
        <ellipse cx="32" cy="43" rx="3.2" ry="2.8" fill="#be123c" />
      ) : (
        <path d="M28 42 Q32 45 36 42" stroke="#9f1239" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      )}
      {/* Jacket/Sweater shoulders */}
      <path d="M13 60 Q32 48 51 60 Z" fill={who === "jarvis" ? "#1d4ed8" : "#e11d48"} />
    </svg>
  );
}

export function RamenChatOverlay({
  open,
  speaker,
  onSpeakerChange,
  onTalkingChange,
  onClose,
}: RamenChatOverlayProps) {
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: "init-1",
      role: "jarvis",
      text: "Good evening, sir. All telemetry at Ifaj's shop is nominal — Friday and I are reviewing his shipped builds over ramen.",
    },
    {
      id: "init-2",
      role: "friday",
      text: "Ready when you are, Boss! Open the drink fridge beside us to inspect any project or tech drink, or ask us right here.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [muted, setMuted] = useState(false);
  const [talkingWho, setTalkingWho] = useState<AnimeCharacter | null>(null);
  const [selectedWolf, setSelectedWolf] = useState<string>(() => getSelectedWolfId());
  const [previewingWolf, setPreviewingWolf] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wolfAudioRef = useRef<HTMLAudioElement | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const stopWolfPreview = () => {
    if (wolfAudioRef.current) {
      wolfAudioRef.current.pause();
      wolfAudioRef.current = null;
    }
    setPreviewingWolf(null);
  };

  const stopAudio = () => {
    stopWolfPreview();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setTalkingWho(null);
    onTalkingChange(null);
  };

  const previewWolfSound = (item: WolfSoundOption) => {
    if (previewingWolf === item.id) {
      stopWolfPreview();
      return;
    }
    stopAudio();
    if (typeof Audio === "undefined") return;
    const wolfAudio = new Audio(item.src);
    wolfAudio.volume = 0.88;
    wolfAudioRef.current = wolfAudio;
    setPreviewingWolf(item.id);
    wolfAudio.onended = () => setPreviewingWolf(null);
    wolfAudio.onerror = () => setPreviewingWolf(null);
    void wolfAudio.play().catch(() => setPreviewingWolf(null));
  };

  const selectWolfSound = (item: WolfSoundOption) => {
    const saved = setSelectedWolfId(item.id);
    setSelectedWolf(saved.id);
    previewWolfSound(saved);
  };

  const handleClose = () => {
    stopAudio();
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        stopAudio();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [turns, open]);

  const speakText = async (text: string, who: AnimeCharacter) => {
    stopAudio();
    if (muted) return;

    setTalkingWho(who);
    onTalkingChange(who);

    try {
      const res = await fetch("/api/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, speaker: who }),
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audioRef.current = audio;
        connectStarkVoiceAcoustic(audio);
        playStarkHudChime(who);
        audio.onended = () => {
          URL.revokeObjectURL(url);
          setTalkingWho(null);
          onTalkingChange(null);
        };
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          setTalkingWho(null);
          onTalkingChange(null);
        };
        await audio.play();
        return;
      }
    } catch {
      // fall through to Web Speech API
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const utt = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const targetLang = who === "jarvis" ? "en-GB" : "en-IE";
      const matched =
        voices.find((v) => v.lang.startsWith(targetLang)) ??
        voices.find((v) => v.lang.startsWith("en-GB"));
      if (matched) utt.voice = matched;
      utt.pitch = who === "friday" ? 1.06 : 0.86;
      utt.rate = who === "friday" ? 1.03 : 0.94;
      utt.onend = () => {
        setTalkingWho(null);
        onTalkingChange(null);
      };
      utt.onerror = () => {
        setTalkingWho(null);
        onTalkingChange(null);
      };
      window.speechSynthesis.speak(utt);
    } else {
      setTalkingWho(null);
      onTalkingChange(null);
    }
  };

  const sendMessage = async (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || busy) return;

    const uid = nextTurnId("u");
    setTurns((prev) => [...prev, { id: uid, role: "user", text: clean }]);
    setInput("");
    setBusy(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          speaker,
          history: turns.slice(-6).map((t) => ({ role: t.role, text: t.text })),
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        speaker?: AnimeCharacter;
        imageUrl?: string;
        fallbackImageUrl?: string;
        imagePrompt?: string;
        showWolfSelector?: boolean;
      };
      const replyText = data.reply ?? "Hold on, let me check Stark telemetry, sir.";
      const replySpeaker = data.speaker ?? speaker;

      setTurns((prev) => [
        ...prev,
        {
          id: nextTurnId("r"),
          role: replySpeaker,
          text: replyText,
          imageUrl: data.imageUrl,
          fallbackImageUrl: data.fallbackImageUrl,
          imagePrompt: data.imagePrompt,
          showWolfSelector: Boolean(data.showWolfSelector),
        },
      ]);
      void speakText(replyText, replySpeaker);
    } catch {
      setTurns((prev) => [
        ...prev,
        { id: nextTurnId("e"), role: speaker, text: "Connection hiccup — ask again in a second!" },
      ]);
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:justify-end">
      <div
        className="pointer-events-auto flex max-h-[48vh] w-full max-w-sm flex-col overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl sm:max-h-[68vh]"
        style={{
          backgroundColor: "rgba(9, 12, 20, 0.88)",
          borderColor: speaker === "jarvis" ? "rgba(56, 189, 248, 0.35)" : "rgba(244, 114, 182, 0.35)",
          color: "#f8fafc",
        }}
        role="dialog"
        aria-label="Chat with Jarvis and Friday"
      >
        {/* Header */}
        <div
          className="flex shrink-0 items-center justify-between gap-2 border-b px-3.5 py-2.5"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.04)", borderColor: "rgba(255, 255, 255, 0.1)" }}
        >
          <div className="flex items-center gap-2.5">
            <AnimeAvatar who={speaker} talking={talkingWho === speaker} />
            <div>
              <p className="text-xs font-semibold leading-tight text-slate-50">
                {speaker === "jarvis" ? "Jarvis · Counter" : "Friday · Counter"}
              </p>
              <p className="font-mono text-[10.5px] text-slate-400">
                {talkingWho ? `${talkingWho.toUpperCase()} speaking...` : "Eating ramen at counter"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <div
              className="inline-flex rounded-lg border p-0.5 font-mono text-[10.5px]"
              style={{ backgroundColor: "rgba(0, 0, 0, 0.35)", borderColor: "rgba(255, 255, 255, 0.12)" }}
            >
              {(["jarvis", "friday"] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => {
                    stopAudio();
                    onSpeakerChange(w);
                  }}
                  className="rounded-md px-2 py-1 font-medium capitalize transition-colors"
                  style={{
                    backgroundColor: speaker === w ? (w === "jarvis" ? "#0284c7" : "#e11d48") : "transparent",
                    color: speaker === w ? "#ffffff" : "#94a3b8",
                  }}
                >
                  {w}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                if (!muted) stopAudio();
                setMuted((m) => !m);
              }}
              aria-label={muted ? "Unmute voice" : "Mute voice"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border text-slate-200 hover:bg-white/10"
              style={{ backgroundColor: "rgba(0, 0, 0, 0.3)", borderColor: "rgba(255, 255, 255, 0.12)" }}
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Back to 3D shop"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border text-slate-200 hover:bg-white/10"
              style={{ backgroundColor: "rgba(0, 0, 0, 0.3)", borderColor: "rgba(255, 255, 255, 0.12)" }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div
          ref={scrollRef}
          className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.22)_transparent]"
        >
          {turns.map((t) => {
            const isUser = t.role === "user";
            return (
              <div key={t.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                <div
                  className="max-w-[85%] rounded-xl border px-3 py-2 leading-relaxed"
                  style={{
                    backgroundColor: isUser ? "#e11d48" : "rgba(255, 255, 255, 0.06)",
                    color: "#f8fafc",
                    borderColor: isUser ? "rgba(244, 63, 94, 0.5)" : "rgba(255, 255, 255, 0.1)",
                  }}
                >
                  {!isUser && (
                    <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[10px]">
                      <span style={{ color: t.role === "jarvis" ? "#38bdf8" : "#f472b6" }}>
                        {t.role === "jarvis" ? "Jarvis" : "Friday"}
                      </span>
                      <button
                        type="button"
                        onClick={() => void speakText(t.text, t.role as AnimeCharacter)}
                        className="underline opacity-75 hover:opacity-100"
                      >
                        Talk
                      </button>
                    </div>
                  )}
                  <p className="whitespace-pre-wrap">{t.text}</p>
                  {t.showWolfSelector && (
                    <div className="mt-2.5 space-y-1.5 rounded-xl border border-white/15 bg-black/40 p-2">
                      {WOLF_SOUNDS.map((w) => {
                        const isPlaying = previewingWolf === w.id;
                        const isActive = selectedWolf === w.id;
                        return (
                          <div
                            key={w.id}
                            className="flex items-center justify-between gap-2 rounded-lg border px-2 py-1.5 transition-colors"
                            style={{
                              backgroundColor: isActive ? "rgba(56, 189, 248, 0.14)" : "rgba(255, 255, 255, 0.03)",
                              borderColor: isActive ? "rgba(56, 189, 248, 0.5)" : "rgba(255, 255, 255, 0.08)",
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => previewWolfSound(w)}
                              aria-label={isPlaying ? `Stop ${w.title}` : `Play ${w.title}`}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-slate-100 hover:bg-white/20"
                            >
                              {isPlaying ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                            </button>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[11px] font-semibold text-slate-100">{w.title}</p>
                              <p className="truncate font-mono text-[9.5px] text-slate-400">
                                {w.subtitle} · {w.duration}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => selectWolfSound(w)}
                              className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 font-mono text-[10px] font-semibold transition-colors"
                              style={{
                                backgroundColor: isActive ? "#0284c7" : "rgba(255, 255, 255, 0.12)",
                                color: "#ffffff",
                              }}
                            >
                              {isActive && <Check className="h-3 w-3" />}
                              {isActive ? "Active" : "Select"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {t.imageUrl && (
                    <div className="mt-2 overflow-hidden rounded-lg border border-white/15 bg-black/40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={t.imageUrl}
                        alt={t.imagePrompt ?? "Generated illustration"}
                        className="aspect-square w-full object-cover"
                        onError={(e) => {
                          const el = e.currentTarget;
                          if (t.fallbackImageUrl && !el.dataset.fbUsed) {
                            el.dataset.fbUsed = "1";
                            el.src = t.fallbackImageUrl;
                          }
                        }}
                      />
                      <div className="flex items-center justify-between px-2.5 py-1.5 font-mono text-[10px] text-slate-300">
                        <span className="truncate">{t.imagePrompt}</span>
                        <a
                          href={t.imageUrl}
                          download="stark-render.jpg"
                          className="ml-2 inline-flex shrink-0 items-center gap-1 text-sky-300 hover:underline"
                        >
                          <Download className="h-3 w-3" /> Save
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Prompts + Input */}
        <div
          className="shrink-0 border-t p-2.5"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.03)", borderColor: "rgba(255, 255, 255, 0.1)" }}
        >
          <div className="mb-2 flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void sendMessage(q)}
                className="shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] text-slate-200 hover:bg-white/10"
                style={{ backgroundColor: "rgba(255, 255, 255, 0.06)", borderColor: "rgba(255, 255, 255, 0.14)" }}
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={handleClose}
              title="Return to 3D Overview"
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border px-2 text-[11px] text-slate-200 hover:bg-white/10"
              style={{ backgroundColor: "rgba(255, 255, 255, 0.06)", borderColor: "rgba(255, 255, 255, 0.14)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" /> 3D
            </button>
            <button
              type="button"
              onClick={() => setInput((v) => (v.toLowerCase().startsWith("draw ") ? v : `Draw ${v}`))}
              title="Create any picture"
              aria-label="Create picture prompt"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-sky-300 hover:bg-white/10"
              style={{ backgroundColor: "rgba(255, 255, 255, 0.06)", borderColor: "rgba(255, 255, 255, 0.14)" }}
            >
              <ImagePlus className="h-3.5 w-3.5" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask ${speaker === "jarvis" ? "J.A.R.V.I.S." : "F.R.I.D.A.Y."} or type "Draw ..."`}
              className="h-9 min-w-0 flex-1 rounded-lg border px-3 text-xs text-slate-100 placeholder-slate-400 outline-none"
              style={{ backgroundColor: "rgba(0, 0, 0, 0.35)", borderColor: "rgba(255, 255, 255, 0.14)" }}
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg disabled:opacity-50"
              style={{ backgroundColor: speaker === "jarvis" ? "#0284c7" : "#e11d48", color: "#ffffff" }}
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
