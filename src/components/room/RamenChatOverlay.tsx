"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Send, Volume2, VolumeX, X } from "lucide-react";
import type { AnimeCharacter } from "./buildRamenScene";

let turnSeq = 0;
function nextTurnId(prefix: string): string {
  turnSeq += 1;
  return `${prefix}-${turnSeq}`;
}

interface ChatTurn {
  id: string;
  role: "user" | "jarvis" | "friday";
  text: string;
}

interface RamenChatOverlayProps {
  open: boolean;
  speaker: AnimeCharacter;
  onSpeakerChange: (who: AnimeCharacter) => void;
  onTalkingChange: (who: AnimeCharacter | null) => void;
  onClose: () => void;
}

const PROMPTS = [
  "What is ZenSpace?",
  "Tell me about BAIUST",
  "24 * 15 + 60",
  "Ramen কেমন?",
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
      text: "Hey! Pull up a stool — Friday and I are having miso ramen at Ifaj's stall. Ask either of us about his projects or skills!",
    },
    {
      id: "init-2",
      role: "friday",
      text: "Try clicking a vending drink for ZenSpace, or ask us in English or Bangla right here!",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [muted, setMuted] = useState(false);
  const [talkingWho, setTalkingWho] = useState<AnimeCharacter | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const stopAudio = () => {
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
      utt.pitch = who === "friday" ? 1.18 : 0.94;
      utt.rate = 1.02;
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
        body: JSON.stringify({ message: clean, speaker }),
      });
      const data = (await res.json()) as { reply?: string; speaker?: AnimeCharacter };
      const replyText = data.reply ?? "Hold on, let me swallow these noodles first!";
      const replySpeaker = data.speaker ?? speaker;

      setTurns((prev) => [...prev, { id: nextTurnId("r"), role: replySpeaker, text: replyText }]);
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
    <div className="pointer-events-none fixed inset-x-0 bottom-16 z-40 flex justify-center px-3 sm:inset-x-auto sm:right-5 sm:bottom-20 sm:justify-end">
      <div
        className="pointer-events-auto flex max-h-[68vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-md"
        style={{ backgroundColor: "var(--card)", borderColor: "var(--border-strong)", color: "var(--ink)" }}
        role="dialog"
        aria-label="Chat with Jarvis and Friday"
      >
        {/* Header with Anime Boy & Girl Selector */}
        <div
          className="flex shrink-0 items-center justify-between gap-2 border-b px-3.5 py-2.5"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-2.5">
            <AnimeAvatar who={speaker} talking={talkingWho === speaker} />
            <div>
              <p className="text-xs font-semibold leading-tight">
                {speaker === "jarvis" ? "Jarvis (Anime Boy)" : "Friday (Anime Girl)"}
              </p>
              <p className="font-mono text-[10.5px]" style={{ color: "var(--muted)" }}>
                {talkingWho ? `${talkingWho.toUpperCase()} speaking...` : "Eating ramen at counter"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <div
              className="inline-flex rounded-lg border p-0.5 font-mono text-[10.5px]"
              style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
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
                    backgroundColor: speaker === w ? (w === "jarvis" ? "#1d4ed8" : "#e11d48") : "transparent",
                    color: speaker === w ? "#ffffff" : "var(--muted)",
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
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border"
              style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Back to 3D shop"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border"
              style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)" }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
          {turns.map((t) => {
            const isUser = t.role === "user";
            return (
              <div key={t.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                <div
                  className="max-w-[85%] rounded-xl border px-3 py-2 leading-relaxed"
                  style={{
                    backgroundColor: isUser ? "var(--ink)" : "var(--surface)",
                    color: isUser ? "var(--bg)" : "var(--ink)",
                    borderColor: "var(--border)",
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
                  <p>{t.text}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Prompts + Input */}
        <div className="shrink-0 border-t p-2.5" style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
            {PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void sendMessage(q)}
                className="shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] hover:opacity-85"
                style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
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
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border px-2 text-[11px]"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" /> 3D
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask ${speaker === "jarvis" ? "Jarvis" : "Friday"} anything...`}
              className="h-9 min-w-0 flex-1 rounded-lg border px-3 text-xs outline-none"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg disabled:opacity-50"
              style={{ backgroundColor: "var(--accent)", color: "#ffffff" }}
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
