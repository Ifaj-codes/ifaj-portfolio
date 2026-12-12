import { NextResponse } from "next/server";
import type { JarvisLang } from "@/lib/jarvisEngine";

export type VoicePersona = "jarvis" | "friday";

const PERSONA_CONFIG: Record<
  VoicePersona,
  {
    elevenId: string;
    elevenLabel: string;
    openaiVoice: string;
    kokoroVoice: string;
    tiktokVoice: string;
    edge: Record<JarvisLang, string>;
    innoai: Record<JarvisLang, { label: string; rate: number; pitch: number; id: string }>;
  }
> = {
  jarvis: {
    elevenId: "JBFqnCBsd6RMkjVDRZzb", // George — warm British male
    elevenLabel: "elevenlabs-jarvis-george",
    openaiVoice: "onyx",
    kokoroVoice: "bm_george",
    tiktokVoice: "en_uk_003",
    edge: {
      en: "en-GB-RyanNeural",
      banglish: "en-GB-RyanNeural",
      bn: "bn-BD-PradeepNeural",
      hi: "hi-IN-MadhurNeural",
      ur: "ur-PK-AsadNeural",
    },
    innoai: {
      en: { label: "en-GB-RyanNeural - en-GB (Male)", rate: 3, pitch: -2, id: "jarvis-ryan-uk" },
      banglish: { label: "en-GB-RyanNeural - en-GB (Male)", rate: 3, pitch: -2, id: "jarvis-ryan-uk" },
      bn: { label: "bn-BD-PradeepNeural - bn-BD (Male)", rate: 0, pitch: 0, id: "jarvis-pradeep-bn" },
      hi: { label: "hi-IN-MadhurNeural - hi-IN (Male)", rate: 2, pitch: 0, id: "jarvis-madhur-hi" },
      ur: { label: "ur-PK-AsadNeural - ur-PK (Male)", rate: 2, pitch: 0, id: "jarvis-asad-ur" },
    },
  },
  friday: {
    elevenId: "Xb7hH8MSUJpSbSDYk0k2", // Alice — crisp British female
    elevenLabel: "elevenlabs-friday-alice",
    openaiVoice: "nova",
    kokoroVoice: "bf_emma",
    tiktokVoice: "en_female_emotional",
    edge: {
      en: "en-IE-EmilyNeural",
      banglish: "en-IE-EmilyNeural",
      bn: "bn-BD-NabanitaNeural",
      hi: "hi-IN-SwaraNeural",
      ur: { toString: () => "ur-PK-UzmaNeural" } as unknown as string,
    },
    innoai: {
      en: { label: "en-IE-EmilyNeural - en-IE (Female)", rate: 2, pitch: 0, id: "friday-emily-ie" },
      banglish: { label: "en-IE-EmilyNeural - en-IE (Female)", rate: 2, pitch: 0, id: "friday-emily-ie" },
      bn: { label: "bn-BD-NabanitaNeural - bn-BD (Female)", rate: 0, pitch: 0, id: "friday-nabanita-bn" },
      hi: { label: "hi-IN-SwaraNeural - hi-IN (Female)", rate: 2, pitch: 0, id: "friday-swara-hi" },
      ur: { label: "ur-PK-UzmaNeural - ur-PK (Female)", rate: 2, pitch: 0, id: "friday-uzma-ur" },
    },
  },
};

// Fix string literal cleanly for Friday Urdu
PERSONA_CONFIG.friday.edge.ur = "ur-PK-UzmaNeural";

const GOOGLE_LANGS: Record<JarvisLang, string> = {
  en: "en-GB",
  banglish: "en-GB",
  bn: "bn",
  hi: "hi",
  ur: "ur",
};

/** Clean markdown, code blocks, and URLs so neural TTS speaks natural prose. */
function cleanTextForSpeech(raw: string): string {
  const withoutCode = raw.replace(/```[\s\S]*?```/g, " Code snippet is ready on screen. ");
  const cleaned = withoutCode
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[*_~#>|]/g, " ")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length <= 420) return cleaned || "At your service.";
  const slice = cleaned.slice(0, 420);
  const lastStop = Math.max(
    slice.lastIndexOf(". "),
    slice.lastIndexOf("! "),
    slice.lastIndexOf("? "),
    slice.lastIndexOf("। ")
  );
  return (lastStop > 150 ? slice.slice(0, lastStop + 1) : slice).trim();
}

/** Shared Gradio 5 SSE audio synthesizer guarded by a strict timeout budget. */
async function callGradioAudioEndpoint(params: {
  baseUrl: string;
  fnName: string;
  data: unknown[];
  timeoutMs: number;
}): Promise<Buffer | null> {
  if (params.timeoutMs < 1200) return null;
  const deadline = Date.now() + params.timeoutMs;
  const left = () => Math.max(400, deadline - Date.now());

  try {
    const startRes = await fetch(`${params.baseUrl}/gradio_api/call/${params.fnName}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: params.data }),
      signal: AbortSignal.timeout(Math.min(1800, left())),
    });
    if (!startRes.ok) return null;
    const startJson = (await startRes.json()) as { event_id?: string };
    if (!startJson.event_id || left() < 600) return null;

    const sseRes = await fetch(
      `${params.baseUrl}/gradio_api/call/${params.fnName}/${startJson.event_id}`,
      { signal: AbortSignal.timeout(Math.max(500, left() - 400)) }
    );
    if (!sseRes.ok) return null;
    const sseText = await sseRes.text();

    const completeIdx = sseText.indexOf("event: complete");
    if (completeIdx === -1) return null;
    const dataLine = sseText
      .slice(completeIdx)
      .split(/\r?\n/)
      .find((l) => l.startsWith("data: "));
    if (!dataLine) return null;

    const payload = JSON.parse(dataLine.slice(6)) as Array<{ url?: string }>;
    const fileUrl = payload?.[0]?.url;
    if (!fileUrl) return null;

    const audioRes = await fetch(fileUrl, { signal: AbortSignal.timeout(Math.max(1200, left())) });
    if (!audioRes.ok) return null;
    const buf = Buffer.from(await audioRes.arrayBuffer());
    return buf.length > 512 ? buf : null;
  } catch {
    return null;
  }
}

async function tryElevenLabsTts(text: string, apiKey: string, voiceId: string, timeoutMs: number): Promise<Buffer | null> {
  if (!apiKey.trim() || timeoutMs < 1200) return null;
  try {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey.trim(),
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: text.slice(0, 750),
        model_id: "eleven_multilingual_v2",
        voice_settings: { stability: 0.48, similarity_boost: 0.82, style: 0.22 },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length > 512 ? buf : null;
  } catch {
    return null;
  }
}

async function tryOpenAITts(text: string, apiKey: string, voice: string, timeoutMs: number): Promise<Buffer | null> {
  if (!apiKey.trim() || timeoutMs < 1200) return null;
  try {
    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey.trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "tts-1",
        voice,
        input: text.slice(0, 700),
        speed: 1.03,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length > 512 ? buf : null;
  } catch {
    return null;
  }
}

async function tryTikTokNeuralTts(text: string, voice: string, timeoutMs: number): Promise<Buffer | null> {
  if (timeoutMs < 900) return null;
  try {
    const res = await fetch("https://tiktok-tts.weilnet.workers.dev/api/generation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text.slice(0, 270), voice }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { success?: boolean; data?: string };
    if (!data.success || !data.data) return null;
    const buf = Buffer.from(data.data, "base64");
    return buf.length > 512 ? buf : null;
  } catch {
    return null;
  }
}

async function tryEdgeDirectTts(
  text: string,
  voice: string,
  timeoutMs: number
): Promise<Buffer | null> {
  if (timeoutMs < 900) return null;
  try {
    const { MsEdgeTTS, OUTPUT_FORMAT } = await import("msedge-tts");
    const tts = new MsEdgeTTS();
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

    const { audioStream } = tts.toStream(text.slice(0, 420), { rate: "+3%", pitch: "-1Hz" });
    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        tts.close();
        reject(new Error("Edge Direct timeout"));
      }, timeoutMs);
      audioStream.on("data", (chunk: Buffer) => chunks.push(chunk));
      audioStream.on("end", () => {
        clearTimeout(timer);
        tts.close();
        resolve();
      });
      audioStream.on("error", (err: Error) => {
        clearTimeout(timer);
        tts.close();
        reject(err);
      });
    });
    const combined = Buffer.concat(chunks);
    return combined.length > 512 ? combined : null;
  } catch {
    return null;
  }
}

async function tryGoogleTts(text: string, lang: JarvisLang, timeoutMs: number): Promise<Buffer | null> {
  if (timeoutMs < 700) return null;
  const tl = GOOGLE_LANGS[lang] ?? "en-GB";
  try {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text.slice(0, 195))}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0", Referer: "https://translate.google.com/" },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length > 256 ? buf : null;
  } catch {
    return null;
  }
}

function audioResponse(
  buf: Buffer,
  mime: string,
  persona: VoicePersona,
  voice: string,
  quality: "studio" | "neural" | "fallback"
) {
  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": mime,
      "Cache-Control": "no-store",
      "X-Jarvis-Persona": persona,
      "X-Jarvis-Voice": voice,
      "X-Jarvis-Voice-Quality": quality,
    },
  });
}

export async function POST(req: Request) {
  // Keep total execution under 8s to stay well inside Vercel function timeout
  const globalDeadline = Date.now() + 8000;
  const remaining = () => Math.max(0, globalDeadline - Date.now());

  try {
    const body = (await req.json()) as {
      text?: string;
      lang?: JarvisLang;
      persona?: VoicePersona;
      elevenKey?: string;
      openaiKey?: string;
    };

    const lang: JarvisLang =
      body.lang && ["en", "bn", "banglish", "hi", "ur"].includes(body.lang) ? body.lang : "en";
    const persona: VoicePersona = body.persona === "friday" ? "friday" : "jarvis";
    const cfg = PERSONA_CONFIG[persona];
    const clean = cleanTextForSpeech(body.text ?? "");

    // ElevenLabs voice if an API key is provided
    const elevenKey = body.elevenKey?.trim() || process.env.ELEVENLABS_API_KEY?.trim() || "";
    if (elevenKey) {
      const el = await tryElevenLabsTts(clean, elevenKey, cfg.elevenId, Math.min(5500, remaining()));
      if (el) return audioResponse(el, "audio/mpeg", persona, cfg.elevenLabel, "studio");
    }

    // OpenAI TTS if an API key is provided
    const openaiKey = body.openaiKey?.trim() || process.env.OPENAI_API_KEY?.trim() || "";
    if (openaiKey) {
      const oa = await tryOpenAITts(clean, openaiKey, cfg.openaiVoice, Math.min(5000, remaining()));
      if (oa) return audioResponse(oa, "audio/mpeg", persona, `openai-${cfg.openaiVoice}`, "studio");
    }

    // Kokoro neural speech (English / Banglish)
    if ((lang === "en" || lang === "banglish") && remaining() > 3000) {
      const kokoro = await callGradioAudioEndpoint({
        baseUrl: "https://remsky-kokoro-tts-zero.hf.space",
        fnName: "generate_speech_from_ui",
        data: [clean, [cfg.kokoroVoice], 1.03],
        timeoutMs: Math.min(3600, remaining() - 2800),
      });
      if (kokoro) {
        return audioResponse(kokoro, "audio/wav", persona, `kokoro-${cfg.kokoroVoice}`, "studio");
      }
    }

    // Multilingual Edge voices over HTTPS
    if (remaining() > 2200) {
      const innoCfg = cfg.innoai[lang] ?? cfg.innoai.en;
      const hfEdge = await callGradioAudioEndpoint({
        baseUrl: "https://innoai-edge-tts-text-to-speech.hf.space",
        fnName: "tts_interface",
        data: [clean, innoCfg.label, innoCfg.rate, innoCfg.pitch],
        timeoutMs: Math.min(2800, remaining() - 1800),
      });
      if (hfEdge) return audioResponse(hfEdge, "audio/mpeg", persona, innoCfg.id, "neural");
    }

    // Fast backup worker if Hugging Face queues under load
    if ((lang === "en" || lang === "banglish") && remaining() > 1400) {
      const fastNeural = await tryTikTokNeuralTts(clean, cfg.tiktokVoice, Math.min(2200, remaining() - 800));
      if (fastNeural) {
        return audioResponse(fastNeural, "audio/mpeg", persona, `${persona}-${cfg.tiktokVoice}`, "neural");
      }
    }

    // Direct Edge TTS WebSocket
    if (remaining() > 1100) {
      const edgeVoice = cfg.edge[lang] ?? cfg.edge.en;
      const edgeDirect = await tryEdgeDirectTts(clean, edgeVoice, Math.min(1800, remaining() - 600));
      if (edgeDirect) return audioResponse(edgeDirect, "audio/mpeg", persona, edgeVoice, "neural");
    }

    // Last-resort audio fallback
    const gTts = await tryGoogleTts(clean, lang, Math.min(1600, Math.max(800, remaining())));
    if (gTts) return audioResponse(gTts, "audio/mpeg", persona, `google-${GOOGLE_LANGS[lang]}`, "fallback");

    return NextResponse.json({ error: "TTS budget exhausted" }, { status: 503 });
  } catch {
    return NextResponse.json({ error: "TTS request failed" }, { status: 400 });
  }
}
