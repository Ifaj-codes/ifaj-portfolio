"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  Activity,
  ArrowLeft,
  Check,
  Copy,
  Download,
  Mic,
  MicOff,
  Radio,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { StarkHologramCanvas, type StarkPersona, type StarkState } from "./StarkHologramCanvas";

type VoicePreset = "default" | "deep" | "crisp";

interface ChatTurn {
  id: string;
  role: "user" | StarkPersona;
  text: string;
  provider?: string;
  imageUrl?: string;
  fallbackImageUrl?: string;
  imagePrompt?: string;
  isError?: boolean;
}

interface DiagnosticsInfo {
  frontierLlmConfigured: boolean;
  activeProvider: string;
  voiceEngine: string;
  webToolsReady: boolean;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: Event & { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface StarkLabOverlayProps {
  open: boolean;
  speaker: StarkPersona;
  onSpeakerChange: (who: StarkPersona) => void;
  onTalkingChange: (who: StarkPersona | null) => void;
  onClose: () => void;
}

const SESSION_KEY = "stark-ai-session-v3";

function makeGreetingTurn(who: StarkPersona): ChatTurn {
  return {
    id: nextId("init"),
    role: who,
    provider: "Ready",
    text:
      who === "jarvis"
        ? "Good day, sir. Ask me about Nesar's full-stack architecture, code debugging, computer science, math, or live web information."
        : "Online and ready! Want a fast tour of Ifaj's shipped builds, a backend architecture breakdown, or help solving a technical problem?",
  };
}

const INITIAL_TURNS: ChatTurn[] = [
  {
    id: "stark-init-1",
    role: "jarvis",
    provider: "Ready",
    text: "Good day, sir. Ask me about Nesar's full-stack architecture, code debugging, computer science, math, or live web information.",
  },
];

const QUICK_PROMPTS: Record<StarkPersona, string[]> = {
  jarvis: [
    "Summarize Ifaj's full-stack & DB skills",
    "Explain KrishiHaat & ZenSpace architecture",
    "Compare JWT vs HttpOnly session auth",
    "Solve 3x + 7 = 28",
  ],
  friday: [
    "Why should we hire Ifaj for an internship?",
    "What makes FixMate & KrishiHaat stand out?",
    "Debug an async race condition in JS",
    "Explain Bazar-Dor & FoodSwifts",
  ],
};

function renderInlineMarkdown(text: string): ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={i}
          className="rounded bg-white/10 px-1 py-0.5 font-mono text-[0.9em] text-sky-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={i} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      return (
        <em key={i} className="italic text-slate-200">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function FormattedChatMessage({ raw }: { raw: string }) {
  const blocks = raw.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-1.5 leading-relaxed">
      {blocks.map((block, bIdx) => {
        if (block.startsWith("```") && block.endsWith("```")) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
          return (
            <pre
              key={bIdx}
              className="overflow-x-auto rounded-xl border border-white/10 bg-black/60 p-2.5 font-mono text-[11.5px] leading-relaxed text-sky-100"
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }

        const lines = block
          .split("\n")
          .map((l) => l.trimEnd())
          .filter((l, idx, arr) => l !== "" || (idx > 0 && arr[idx - 1] !== ""));

        return (
          <div key={bIdx} className="space-y-1">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lIdx} className="h-1" />;

              // Cleanly format accidental pipe table rows into readable inline bullets instead of showing raw | --- |
              if (/^\|[\s:-]+\|$/.test(trimmed)) return null;
              if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
                const cells = trimmed
                  .slice(1, -1)
                  .split("|")
                  .map((c) => c.trim())
                  .filter(Boolean);
                if (cells.length === 0) return null;
                return (
                  <p key={lIdx} className="flex gap-1.5 text-[12.5px]">
                    <span className="text-slate-400">•</span>
                    <span>{renderInlineMarkdown(cells.join(" — "))}</span>
                  </p>
                );
              }

              const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
              if (headingMatch) {
                return (
                  <p key={lIdx} className="pt-0.5 font-semibold text-white">
                    {renderInlineMarkdown(headingMatch[1])}
                  </p>
                );
              }

              const bulletMatch = trimmed.match(/^(?:[-*•]|\d+\.)\s+(.+)$/);
              if (bulletMatch) {
                return (
                  <p key={lIdx} className="flex gap-2">
                    <span className="select-none text-slate-400">•</span>
                    <span className="flex-1">{renderInlineMarkdown(bulletMatch[1])}</span>
                  </p>
                );
              }

              return <p key={lIdx}>{renderInlineMarkdown(trimmed)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

let seqCounter = 0;
function nextId(prefix: string): string {
  seqCounter += 1;
  return `${prefix}-${Date.now()}-${seqCounter}`;
}

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  const win = window as unknown as { __starkAudioCtx?: AudioContext };
  if (!win.__starkAudioCtx) win.__starkAudioCtx = new Ctx();
  if (win.__starkAudioCtx.state === "suspended") {
    void win.__starkAudioCtx.resume().catch(() => undefined);
  }
  return win.__starkAudioCtx;
}

function playHudTone(who: StarkPersona, kind: "chime" | "listen" | "switch"): void {
  const ctx = getSharedAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";

  if (kind === "switch") {
    osc.frequency.setValueAtTime(who === "jarvis" ? 420 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(who === "jarvis" ? 680 : 940, now + 0.14);
  } else if (kind === "listen") {
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(1040, now + 0.08);
  } else {
    osc.frequency.setValueAtTime(who === "jarvis" ? 540 : 720, now);
    osc.frequency.exponentialRampToValueAtTime(who === "jarvis" ? 790 : 980, now + 0.09);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.032, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.18);
}

function loadSessionTurns(): ChatTurn[] {
  if (typeof window === "undefined") return INITIAL_TURNS;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return INITIAL_TURNS;
    const parsed = JSON.parse(raw) as ChatTurn[];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(-30);
  } catch {
    // ignore storage errors
  }
  return INITIAL_TURNS;
}

export function StarkLabOverlay({
  open,
  speaker,
  onSpeakerChange,
  onTalkingChange,
  onClose,
}: StarkLabOverlayProps) {
  const [turns, setTurns] = useState<ChatTurn[]>(() => loadSessionTurns());
  const [input, setInput] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [aiState, setAiState] = useState<StarkState>("idle");
  const [muted, setMuted] = useState(false);
  const [voicePreset, setVoicePreset] = useState<VoicePreset>("default");
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);
  const [handsFree, setHandsFree] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [diagnostics, setDiagnostics] = useState<DiagnosticsInfo | null>(null);
  const [speechSupported] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);
  const mediaSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const speakAbortRef = useRef<AbortController | null>(null);
  const playSessionIdRef = useRef<number>(0);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const speechPulseRef = useRef<number>(0);
  const pulseTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const sendMessageRef = useRef<(raw: string) => Promise<void>>(async () => {});

  // Preload browser speechSynthesis voices early so fallback voices are populated on first message
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const warm = () => {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // ignore
      }
    };
    warm();
    window.speechSynthesis.addEventListener?.("voiceschanged", warm);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", warm);
    };
  }, []);

  // Persist shared session history cleanly across switches and refreshes within tab
  useEffect(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(turns.slice(-30)));
    } catch {
      // ignore
    }
  }, [turns]);

  // Fetch genuine backend capabilities when opening the laboratory
  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch("/api/chat")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: DiagnosticsInfo | null) => {
        if (active && d) setDiagnostics(d);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [turns, open, aiState, interimTranscript]);

  const clearPulseSimulation = useCallback(() => {
    if (pulseTimerRef.current !== null) {
      window.clearInterval(pulseTimerRef.current);
      pulseTimerRef.current = null;
    }
    speechPulseRef.current = 0;
  }, []);

  const stopSpeech = useCallback(() => {
    playSessionIdRef.current += 1;
    speakAbortRef.current?.abort();
    speakAbortRef.current = null;
    clearPulseSimulation();
    analyserRef.current = null;
    if (mediaSourceRef.current) {
      try {
        mediaSourceRef.current.disconnect();
      } catch {
        // ignore
      }
      mediaSourceRef.current = null;
    }
    if (audioRef.current) {
      const a = audioRef.current;
      a.onended = null;
      a.onerror = null;
      a.pause();
      a.src = "";
      try {
        a.load();
      } catch {
        // ignore
      }
      audioRef.current = null;
    }
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    onTalkingChange(null);
    setAiState((prev) => (prev === "speaking" ? "idle" : prev));
  }, [clearPulseSimulation, onTalkingChange]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop error
      }
      recognitionRef.current = null;
    }
    setInterimTranscript("");
    setAiState((prev) => (prev === "listening" ? "idle" : prev));
  }, []);

  const startListening = useCallback(() => {
    if (typeof window === "undefined") return;
    stopSpeech();

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Rec = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Rec) {
      setErrorBanner("Browser SpeechRecognition is unavailable here. Use text input below.");
      setAiState("error");
      return;
    }

    try {
      const rec = new Rec();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = "en-US";
      let latestTranscript = "";

      rec.onresult = (ev) => {
        let combined = "";
        let isFinal = false;
        for (let i = 0; i < ev.results.length; i++) {
          combined += ev.results[i][0].transcript;
          if (ev.results[i].isFinal) isFinal = true;
        }
        latestTranscript = combined.trim();
        setInterimTranscript(latestTranscript);
        if (isFinal && latestTranscript) {
          recognitionRef.current = null;
          setInterimTranscript("");
          setAiState("idle");
          void sendMessageRef.current(latestTranscript);
        }
      };

      rec.onerror = (ev) => {
        recognitionRef.current = null;
        setInterimTranscript("");
        const errCode = ev.error ?? "mic-error";
        if (errCode === "not-allowed" || errCode === "service-not-allowed") {
          setErrorBanner("Microphone permission denied. Allow microphone access in browser settings or type below.");
          setAiState("error");
        } else {
          setAiState("idle");
        }
      };

      rec.onend = () => {
        recognitionRef.current = null;
        if (latestTranscript) {
          const textToSend = latestTranscript;
          latestTranscript = "";
          setInterimTranscript("");
          setAiState("idle");
          void sendMessageRef.current(textToSend);
        } else {
          setAiState((prev) => (prev === "listening" ? "idle" : prev));
        }
      };

      recognitionRef.current = rec;
      setErrorBanner(null);
      setAiState("listening");
      playHudTone(speaker, "listen");
      rec.start();
    } catch {
      setErrorBanner("Could not initialize microphone capture.");
      setAiState("error");
    }
  }, [speaker, stopSpeech]);

  const speakWithBrowserVoice = useCallback(
    (text: string, who: StarkPersona): boolean => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
      const voices = window.speechSynthesis.getVoices();
      const maleBritish =
        voices.find((v) => /Google UK English Male|Daniel|Ryan|George|David|Mark/i.test(v.name)) ??
        voices.find((v) => v.lang.startsWith("en-GB") && !/Female|Hazel|Libby|Sonia/i.test(v.name)) ??
        voices.find((v) => v.lang.startsWith("en") && /Male|Guy|Andrew|Christopher/i.test(v.name)) ??
        voices.find((v) => v.lang.startsWith("en")) ??
        voices[0];
      const femaleIrish =
        voices.find((v) => /Emily|Moira|Google UK English Female|Hazel|Sonia|Libby|Samantha|Victoria|Aria|Zira/i.test(v.name)) ??
        voices.find((v) => (v.lang.startsWith("en-IE") || v.lang.startsWith("en-GB")) && !/Male|Ryan|Daniel/i.test(v.name)) ??
        voices.find((v) => v.lang.startsWith("en")) ??
        voices[0];

      const chosen = who === "jarvis" ? maleBritish : femaleIrish;
      if (!chosen) return false;

      // Short, clean speech segments prevent Chromium's 15s speechSynthesis stall bug
      const cleanForSpeech = text
        .replace(/```[\s\S]*?```/g, " Code example is shown on screen. ")
        .replace(/\|+/g, ", ")
        .replace(/[*`#>~[\]()]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 340);

      if (!cleanForSpeech) return false;

      const sessionId = playSessionIdRef.current;
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }

      const utt = new SpeechSynthesisUtterance(cleanForSpeech);
      utt.voice = chosen;
      utt.pitch = voicePreset === "deep" ? 0.84 : voicePreset === "crisp" ? 1.06 : who === "jarvis" ? 0.88 : 1.06;
      utt.rate = voicePreset === "crisp" ? 1.05 : who === "jarvis" ? 0.96 : 1.03;

      setAiState("speaking");
      onTalkingChange(who);
      clearPulseSimulation();
      pulseTimerRef.current = window.setInterval(() => {
        const nowT = performance.now() * 0.012;
        speechPulseRef.current = 0.25 + Math.abs(Math.sin(nowT)) * 0.45 + Math.abs(Math.cos(nowT * 1.7)) * 0.3;
      }, 40);

      utt.onend = () => {
        if (sessionId !== playSessionIdRef.current) return;
        clearPulseSimulation();
        onTalkingChange(null);
        setAiState("idle");
        if (handsFree && speechSupported) {
          window.setTimeout(() => startListening(), 280);
        }
      };
      utt.onerror = () => {
        if (sessionId !== playSessionIdRef.current) return;
        clearPulseSimulation();
        onTalkingChange(null);
        setAiState("idle");
      };
      window.setTimeout(() => {
        if (sessionId !== playSessionIdRef.current) return;
        try {
          window.speechSynthesis.speak(utt);
        } catch {
          clearPulseSimulation();
          onTalkingChange(null);
          setAiState("idle");
        }
      }, 35);
      return true;
    },
    [clearPulseSimulation, handsFree, onTalkingChange, speechSupported, startListening, voicePreset],
  );

  const speakText = useCallback(
    async (text: string, who: StarkPersona) => {
      stopSpeech();
      if (muted) return;

      const sessionId = playSessionIdRef.current;
      const controller = new AbortController();
      speakAbortRef.current = controller;

      setAiState("speaking");
      onTalkingChange(who);

      try {
        const res = await fetch("/api/voice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({ text, speaker: who, preset: voicePreset }),
        });

        if (sessionId !== playSessionIdRef.current) return;

        const engine = res.headers.get("X-Voice-Engine") ?? "";
        const isBangla = /[\u0980-\u09FF]/.test(text);

        // If server fell back to Google REST (UK female voice) for JARVIS English, prefer a crisp male desktop voice if available
        if (engine === "google-rest" && who === "jarvis" && !isBangla) {
          const voices = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis.getVoices() : [];
          const hasMaleVoice = voices.some((v) => /Google UK English Male|Daniel|Ryan|George|David|Mark/i.test(v.name));
          if (hasMaleVoice && speakWithBrowserVoice(text, who)) return;
        }

        if (res.ok) {
          const blob = await res.blob();
          if (sessionId !== playSessionIdRef.current || blob.size < 100) return;

          const url = URL.createObjectURL(blob);
          activeObjectUrlRef.current = url;
          const audio = new Audio(url);
          audio.preload = "auto";
          audioRef.current = audio;

          // Warm shared AudioContext cleanly; ONLY pipe through createMediaElementSource if context is actively running so playback can never mute silently!
          let wiredAnalyser = false;
          const ctx = getSharedAudioContext();
          if (ctx) {
            try {
              if (ctx.state === "suspended") {
                await Promise.race([
                  ctx.resume(),
                  new Promise<void>((r) => window.setTimeout(r, 150)),
                ]);
              }
              if (sessionId !== playSessionIdRef.current) return;
              if (ctx.state === "running") {
                const src = ctx.createMediaElementSource(audio);
                mediaSourceRef.current = src;

                const hp = ctx.createBiquadFilter();
                hp.type = "highpass";
                hp.frequency.value = 115;

                const presence = ctx.createBiquadFilter();
                presence.type = "peaking";
                presence.frequency.value = 2650;
                presence.Q.value = 1.15;
                presence.gain.value = 2.8;

                const analyser = ctx.createAnalyser();
                analyser.fftSize = 64;
                analyser.smoothingTimeConstant = 0.72;
                analyserRef.current = analyser;

                src.connect(hp);
                hp.connect(presence);
                presence.connect(analyser);
                analyser.connect(ctx.destination);
                wiredAnalyser = true;
              }
            } catch {
              analyserRef.current = null;
              wiredAnalyser = false;
            }
          }

          if (!wiredAnalyser) {
            clearPulseSimulation();
            pulseTimerRef.current = window.setInterval(() => {
              const nowT = performance.now() * 0.014;
              speechPulseRef.current = 0.25 + Math.abs(Math.sin(nowT)) * 0.48 + Math.abs(Math.cos(nowT * 1.6)) * 0.25;
            }, 40);
          }

          playHudTone(who, "chime");

          const cleanupAudio = (shouldContinueHandsFree: boolean) => {
            if (sessionId !== playSessionIdRef.current) return;
            clearPulseSimulation();
            analyserRef.current = null;
            if (mediaSourceRef.current) {
              try {
                mediaSourceRef.current.disconnect();
              } catch {
                // ignore
              }
              mediaSourceRef.current = null;
            }
            if (activeObjectUrlRef.current === url) {
              URL.revokeObjectURL(url);
              activeObjectUrlRef.current = null;
            }
            if (audioRef.current === audio) {
              audioRef.current = null;
            }
            onTalkingChange(null);
            setAiState("idle");
            if (shouldContinueHandsFree && handsFree && speechSupported) {
              window.setTimeout(() => startListening(), 280);
            }
          };

          audio.onended = () => cleanupAudio(true);
          audio.onerror = () => {
            cleanupAudio(false);
            if (sessionId === playSessionIdRef.current) {
              speakWithBrowserVoice(text, who);
            }
          };

          await audio.play();
          return;
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError" || sessionId !== playSessionIdRef.current) {
          return;
        }
      }

      if (sessionId !== playSessionIdRef.current) return;
      if (!speakWithBrowserVoice(text, who)) {
        clearPulseSimulation();
        analyserRef.current = null;
        onTalkingChange(null);
        setAiState("idle");
      }
    },
    [clearPulseSimulation, handsFree, muted, onTalkingChange, speakWithBrowserVoice, speechSupported, startListening, stopSpeech, voicePreset],
  );

  const sendMessage = useCallback(
    async (rawText: string) => {
      const clean = rawText.trim();
      if (!clean || aiState === "thinking") return;

      stopListening();
      stopSpeech();
      setErrorBanner(null);

      const userTurn: ChatTurn = { id: nextId("u"), role: "user", text: clean };
      setTurns((prev) => [...prev, userTurn]);
      setInput("");
      setAiState("thinking");

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            message: clean,
            speaker,
            history: [...turns, userTurn].slice(-12).map((t) => ({ role: t.role, text: t.text })),
          }),
        });

        const data = (await res.json()) as {
          reply?: string;
          error?: string;
          speaker?: StarkPersona;
          provider?: string;
          imageUrl?: string;
          fallbackImageUrl?: string;
          imagePrompt?: string;
        };

        if (!res.ok || !data.reply) {
          throw new Error(data.error ?? "Backend neural request failed.");
        }

        const replyWho = data.speaker ?? speaker;
        const replyText = data.reply;
        setTurns((prev) => [
          ...prev,
          {
            id: nextId("r"),
            role: replyWho,
            text: replyText,
            provider: data.provider,
            imageUrl: data.imageUrl,
            fallbackImageUrl: data.fallbackImageUrl,
            imagePrompt: data.imagePrompt,
          },
        ]);

        if (!muted) {
          void speakText(replyText, replyWho);
        } else {
          setAiState("idle");
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          setAiState("idle");
          return;
        }
        const msg = err instanceof Error ? err.message : "Network link interrupted.";
        setErrorBanner(msg);
        setAiState("error");
        setTurns((prev) => [
          ...prev,
          {
            id: nextId("err"),
            role: speaker,
            isError: true,
            provider: "Link Alert",
            text:
              speaker === "jarvis"
                ? `Diagnostics report an interruption, sir: ${msg}. Please retry when ready.`
                : `Connection dropped on my end (${msg}). Give it another shot.`,
          },
        ]);
      } finally {
        abortControllerRef.current = null;
      }
    },
    [aiState, muted, speaker, speakText, stopListening, stopSpeech, turns],
  );

  useEffect(() => {
    sendMessageRef.current = sendMessage;
  }, [sendMessage]);

  const handleSwitchPersona = (nextPersona: StarkPersona) => {
    if (nextPersona === speaker) return;
    stopSpeech();
    stopListening();
    playHudTone(nextPersona, "switch");
    onSpeakerChange(nextPersona);
    setErrorBanner(null);
    setAiState("idle");
  };

  const handleClearSession = () => {
    stopSpeech();
    stopListening();
    setTurns([makeGreetingTurn(speaker)]);
    setErrorBanner(null);
    setAiState("idle");
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const handleClose = useCallback(() => {
    abortControllerRef.current?.abort();
    stopListening();
    stopSpeech();
    onClose();
  }, [onClose, stopListening, stopSpeech]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleClose, open]);

  if (!open) return null;

  const isJarvis = speaker === "jarvis";
  const accentHex = isJarvis ? "#38bdf8" : "#c084fc";
  const secondaryHex = isJarvis ? "#0ea5e9" : "#ec4899";

  const stateBadgeLabel =
    aiState === "listening"
      ? "LISTENING · MIC LIVE"
      : aiState === "thinking"
        ? "THINKING · PROCESSING"
        : aiState === "speaking"
          ? "SPEAKING · AUDIO SYNC"
          : aiState === "error"
            ? "ALERT · LINK INTERRUPTED"
            : "IDLE · STANDBY";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Stark Industries AI Laboratory"
    >
      <div
        className="flex h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border shadow-2xl lg:flex-row"
        style={{
          backgroundColor: isJarvis ? "#030917" : "#090416",
          borderColor: isJarvis ? "rgba(56, 189, 248, 0.32)" : "rgba(192, 132, 252, 0.34)",
          color: "#f8fafc",
        }}
      >
        {/* LEFT PANE: Photorealistic Hologram Projection & Stark Core */}
        <section
          className="relative flex h-64 shrink-0 flex-col justify-between overflow-hidden border-b lg:h-full lg:w-[44%] lg:border-r lg:border-b-0"
          style={{
            background: isJarvis
              ? "radial-gradient(circle at 50% 42%, rgba(14, 165, 233, 0.16), #020612 76%)"
              : "radial-gradient(circle at 50% 42%, rgba(168, 85, 247, 0.18), #070211 76%)",
            borderColor: isJarvis ? "rgba(56, 189, 248, 0.2)" : "rgba(192, 132, 252, 0.22)",
          }}
        >
          {/* Floating HUD Top Telemetry Strip */}
          <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2 px-4 pt-3.5">
            <div className="flex items-center gap-2 font-mono text-[10.5px] tracking-wider uppercase">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{
                  backgroundColor:
                    aiState === "error"
                      ? "#f43f5e"
                      : aiState === "speaking" || aiState === "listening"
                        ? accentHex
                        : "#22c55e",
                  boxShadow: `0 0 10px ${aiState === "error" ? "#f43f5e" : accentHex}`,
                }}
              />
              <span style={{ color: accentHex }}>{stateBadgeLabel}</span>
            </div>

            <span
              className="rounded-full border px-2 py-0.5 font-mono text-[10px]"
              style={{
                backgroundColor: "rgba(2, 6, 23, 0.72)",
                borderColor: "rgba(255, 255, 255, 0.14)",
                color: diagnostics?.frontierLlmConfigured ? "#86efac" : "#cbd5e1",
              }}
            >
              {diagnostics?.activeProvider ?? "Connecting AI..."}
            </span>
          </div>

          {/* 3D WebGL Core + Live Animated Photorealistic Hologram Bust */}
          <div className="absolute inset-0">
            <StarkHologramCanvas
              persona={speaker}
              state={aiState}
              analyserRef={analyserRef}
              speechPulseRef={speechPulseRef}
            />
          </div>

          {/* Hologram Identity Footer & Audio Controls */}
          <div
            className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 backdrop-blur-sm"
            style={{
              backgroundColor: "rgba(2, 6, 18, 0.76)",
              borderColor: "rgba(255, 255, 255, 0.1)",
            }}
          >
            <div>
              <p className="font-mono text-xs font-semibold tracking-wide" style={{ color: accentHex }}>
                {isJarvis ? "J.A.R.V.I.S." : "F.R.I.D.A.Y."}
              </p>
              <p className="text-[10.5px] text-slate-400">
                {isJarvis ? "British Male AI · Calm Analytical" : "Irish Female AI · Tactical & Agile"}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {aiState === "speaking" && (
                <button
                  type="button"
                  onClick={stopSpeech}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/20 px-2.5 py-1.5 font-mono text-[10.5px] font-medium text-rose-200 hover:bg-rose-500/30"
                >
                  <Square className="h-3 w-3" /> Stop
                </button>
              )}

              <button
                type="button"
                onClick={() => setVoiceMenuOpen((v) => !v)}
                aria-label="Voice profile settings"
                className="inline-flex h-8 items-center gap-1 rounded-lg border px-2 font-mono text-[10.5px] text-slate-200 hover:bg-white/10"
                style={{ backgroundColor: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.14)" }}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden capitalize sm:inline">{voicePreset}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!muted) stopSpeech();
                  setMuted((m) => !m);
                }}
                aria-label={muted ? "Unmute assistant voice" : "Mute assistant voice"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border text-slate-200 hover:bg-white/10"
                style={{ backgroundColor: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.14)" }}
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {voiceMenuOpen && (
            <div
              className="absolute right-4 bottom-14 z-20 w-52 rounded-xl border p-2.5 shadow-xl"
              style={{ backgroundColor: "rgba(4, 9, 24, 0.96)", borderColor: "rgba(255,255,255,0.16)" }}
            >
              <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Voice Modulation ({diagnostics?.voiceEngine ?? "Neural TTS"})
              </p>
              <div className="flex gap-1">
                {(["default", "deep", "crisp"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setVoicePreset(p);
                      setVoiceMenuOpen(false);
                    }}
                    className="flex-1 rounded-md px-2 py-1 font-mono text-[10.5px] capitalize"
                    style={{
                      backgroundColor: voicePreset === p ? accentHex : "rgba(255,255,255,0.08)",
                      color: voicePreset === p ? "#020617" : "#e2e8f0",
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* RIGHT PANE: Intelligent Neural Console & Session Memory */}
        <section className="flex min-h-0 flex-1 flex-col">
          {/* Console Top Header */}
          <header
            className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-3"
            style={{ backgroundColor: "rgba(255,255,255,0.025)", borderColor: "rgba(255,255,255,0.1)" }}
          >
            <div className="flex items-center gap-2">
              <div
                className="inline-flex rounded-xl border p-0.5 font-mono text-[11px]"
                style={{ backgroundColor: "rgba(0,0,0,0.4)", borderColor: "rgba(255,255,255,0.14)" }}
              >
                {(["jarvis", "friday"] as const).map((p) => {
                  const selected = speaker === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handleSwitchPersona(p)}
                      className="rounded-lg px-3 py-1.5 font-semibold uppercase tracking-wider transition-all"
                      style={{
                        backgroundColor: selected
                          ? p === "jarvis"
                            ? "#0284c7"
                            : "#a855f7"
                          : "transparent",
                        color: selected ? "#ffffff" : "#94a3b8",
                      }}
                    >
                      {p === "jarvis" ? "J.A.R.V.I.S." : "F.R.I.D.A.Y."}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setHandsFree((h) => !h)}
                disabled={!speechSupported}
                title={speechSupported ? "Hands-free voice loop" : "Speech recognition not supported in this browser"}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[10.5px] disabled:opacity-40"
                style={{
                  backgroundColor: handsFree ? "rgba(34, 211, 238, 0.16)" : "rgba(255,255,255,0.04)",
                  borderColor: handsFree ? accentHex : "rgba(255,255,255,0.12)",
                  color: handsFree ? accentHex : "#94a3b8",
                }}
              >
                <Radio className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Auto-Voice</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleClearSession}
                aria-label="Clear conversation history"
                className="inline-flex min-h-8 items-center gap-1 rounded-lg border px-2.5 font-mono text-[10.5px] text-slate-300 hover:bg-white/10"
                style={{ backgroundColor: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.12)" }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border px-3 font-mono text-[11px] font-medium text-slate-100 hover:bg-white/10"
                style={{ backgroundColor: "rgba(255,255,255,0.06)", borderColor: "rgba(255,255,255,0.14)" }}
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Portfolio
              </button>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close AI laboratory"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border text-slate-300 hover:bg-white/10"
                style={{ backgroundColor: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.12)" }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </header>

          {/* Diagnostic Alert Banner */}
          {errorBanner && (
            <div className="flex items-center justify-between gap-2 border-b border-rose-500/30 bg-rose-950/50 px-4 py-2 font-mono text-[11px] text-rose-200">
              <span>{errorBanner}</span>
              <button
                type="button"
                onClick={() => {
                  setErrorBanner(null);
                  setAiState("idle");
                }}
                className="inline-flex items-center gap-1 underline"
              >
                <RotateCcw className="h-3 w-3" /> Dismiss
              </button>
            </div>
          )}

          {/* Conversation History Feed */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto p-4 text-xs sm:text-[13px] [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.22)_transparent]"
          >
            {turns.map((t) => {
              const isUser = t.role === "user";
              const turnAccent = t.role === "jarvis" ? "#38bdf8" : "#c084fc";
              return (
                <div key={t.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                  <div
                    className="max-w-[88%] rounded-2xl border px-3.5 py-2.5 leading-relaxed sm:max-w-[82%]"
                    style={{
                      backgroundColor: isUser
                        ? isJarvis
                          ? "rgba(2, 132, 199, 0.25)"
                          : "rgba(168, 85, 247, 0.24)"
                        : t.isError
                          ? "rgba(127, 29, 29, 0.35)"
                          : "rgba(255, 255, 255, 0.04)",
                      borderColor: isUser
                        ? isJarvis
                          ? "rgba(56, 189, 248, 0.45)"
                          : "rgba(192, 132, 252, 0.48)"
                        : t.isError
                          ? "rgba(244, 63, 94, 0.45)"
                          : "rgba(255, 255, 255, 0.1)",
                      color: "#f8fafc",
                    }}
                  >
                    {!isUser && (
                      <div className="mb-1.5 flex items-center justify-between gap-3 font-mono text-[10px]">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold tracking-wider" style={{ color: turnAccent }}>
                            {t.role === "jarvis" ? "J.A.R.V.I.S." : "F.R.I.D.A.Y."}
                          </span>
                          {t.provider && <span className="text-slate-500">· {t.provider}</span>}
                        </div>

                        <div className="flex items-center gap-2 text-slate-400">
                          <button
                            type="button"
                            onClick={() => void speakText(t.text, t.role as StarkPersona)}
                            className="inline-flex items-center gap-1 hover:text-white"
                          >
                            <Volume2 className="h-3 w-3" /> Speak
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(t.text);
                              setCopiedId(t.id);
                              window.setTimeout(() => setCopiedId(null), 1400);
                            }}
                            aria-label="Copy response"
                            className="inline-flex items-center gap-1 hover:text-white"
                          >
                            {copiedId === t.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                          </button>
                        </div>
                      </div>
                    )}

                    {isUser ? (
                      <p className="whitespace-pre-wrap">{t.text}</p>
                    ) : (
                      <FormattedChatMessage raw={t.text} />
                    )}

                    {t.imageUrl && (
                      <div className="mt-2.5 overflow-hidden rounded-xl border border-white/15 bg-black/50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={t.imageUrl}
                          alt={t.imagePrompt ?? "Synthesized visual schematic"}
                          className="aspect-square max-h-64 w-full object-cover"
                          onError={(e) => {
                            const el = e.currentTarget;
                            if (t.fallbackImageUrl && !el.dataset.fbUsed) {
                              el.dataset.fbUsed = "1";
                              el.src = t.fallbackImageUrl;
                            }
                          }}
                        />
                        <div className="flex items-center justify-between px-3 py-1.5 font-mono text-[10px] text-slate-300">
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

            {aiState === "thinking" && (
              <div className="flex justify-start">
                <div
                  className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 font-mono text-[11px]"
                  style={{
                    backgroundColor: "rgba(255,255,255,0.04)",
                    borderColor: isJarvis ? "rgba(56, 189, 248, 0.3)" : "rgba(192, 132, 252, 0.3)",
                    color: accentHex,
                  }}
                >
                  <Activity className="h-3.5 w-3.5 animate-pulse" />
                  <span>{isJarvis ? "J.A.R.V.I.S. analyzing..." : "F.R.I.D.A.Y. computing..."}</span>
                </div>
              </div>
            )}

            {aiState === "listening" && (
              <div className="flex justify-end">
                <div
                  className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 font-mono text-[11px]"
                  style={{
                    backgroundColor: "rgba(14, 165, 233, 0.14)",
                    borderColor: secondaryHex,
                    color: "#e2e8f0",
                  }}
                >
                  <Mic className="h-3.5 w-3.5 animate-pulse" style={{ color: secondaryHex }} />
                  <span>{interimTranscript || "Listening — speak naturally..."}</span>
                </div>
              </div>
            )}
          </div>

          {/* Prompt Bar + Voice/Text Input Dock */}
          <footer
            className="shrink-0 border-t p-3"
            style={{ backgroundColor: "rgba(255,255,255,0.025)", borderColor: "rgba(255,255,255,0.1)" }}
          >
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS[speaker].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10.5px] text-slate-200 transition-colors hover:bg-white/10"
                  style={{ backgroundColor: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.14)" }}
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
                onClick={() => (aiState === "listening" ? stopListening() : startListening())}
                disabled={!speechSupported}
                aria-label={aiState === "listening" ? "Stop listening" : "Activate microphone"}
                title={speechSupported ? "Speak to assistant" : "Microphone speech recognition unavailable"}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors disabled:opacity-40"
                style={{
                  backgroundColor:
                    aiState === "listening" ? "rgba(244, 63, 94, 0.25)" : "rgba(255, 255, 255, 0.06)",
                  borderColor: aiState === "listening" ? "#f43f5e" : "rgba(255, 255, 255, 0.14)",
                  color: aiState === "listening" ? "#fda4af" : accentHex,
                }}
              >
                {aiState === "listening" ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Speak or type to ${isJarvis ? "J.A.R.V.I.S." : "F.R.I.D.A.Y."}...`}
                className="min-w-0 flex-1 rounded-xl border bg-black/45 px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none sm:text-[13px]"
                style={{ borderColor: "rgba(255,255,255,0.14)" }}
              />

              {aiState === "thinking" ? (
                <button
                  type="button"
                  onClick={() => abortControllerRef.current?.abort()}
                  aria-label="Abort request"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30"
                >
                  <Square className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label="Send message"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition-opacity disabled:opacity-40"
                  style={{ backgroundColor: isJarvis ? "#0284c7" : "#a855f7" }}
                >
                  <Send className="h-4 w-4" />
                </button>
              )}
            </form>
          </footer>
        </section>
      </div>
    </div>
  );
}
