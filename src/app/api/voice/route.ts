import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { NextResponse } from "next/server";

// Calm composed British butler cadence for J.A.R.V.I.S. and crisp Irish tactical cadence for F.R.I.D.A.Y.
const VOICE_PROFILES = {
  jarvis: {
    en: "en-GB-RyanNeural",
    bn: "bn-BD-PradeepNeural",
    gtEn: "en-GB",
    gtBn: "bn",
    pitch: "-8Hz",
    rate: "+1%",
  },
  friday: {
    en: "en-IE-EmilyNeural",
    bn: "bn-BD-NabanitaNeural",
    gtEn: "en-IE",
    gtBn: "bn",
    pitch: "-2Hz",
    rate: "+6%",
  },
} as const;

function sanitizeSpeechText(raw: string): string {
  const cleaned = raw
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_`#>~|[\]()]/g, " ")
    .replace(/&/g, " and ")
    .replace(/</g, " ")
    .replace(/>/g, " ")
    .replace(/=/g, " equals ")
    .replace(/\+/g, " plus ")
    .replace(/["']/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length <= 290) return cleaned;
  const slice = cleaned.slice(0, 290);
  const lastPeriod = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
  if (lastPeriod > 120) return slice.slice(0, lastPeriod + 1).trim();
  return slice.trim();
}

function splitSpeechChunks(text: string, maxLen = 175): string[] {
  if (text.length <= maxLen) return [text];
  const words = text.split(" ");
  const chunks: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxLen) {
      if (cur.trim()) chunks.push(cur.trim());
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur.trim()) chunks.push(cur.trim());
  return chunks.slice(0, 3);
}

async function tryElevenLabs(text: string, speaker: "jarvis" | "friday"): Promise<ArrayBuffer | null> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId =
    speaker === "jarvis" ? process.env.ELEVENLABS_JARVIS_VOICE_ID : process.env.ELEVENLABS_FRIDAY_VOICE_ID;
  if (!apiKey || !voiceId) return null;

  try {
    const res = await fetch(`https://api.elevenlabs.com/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_turbo_v2_5",
        voice_settings: { stability: 0.62, similarity_boost: 0.85 },
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  }
}

async function synthesizeEdgeTts(voice: string, text: string, pitch: string, rate: string): Promise<Buffer> {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text, { pitch, rate });

  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      tts.close();
      reject(new Error("TTS stream timeout"));
    }, 3800);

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

  const buf = Buffer.concat(chunks);
  if (buf.byteLength < 100) throw new Error("Empty audio");
  return buf;
}

async function synthesizeGoogleTts(text: string, lang: string): Promise<Buffer | null> {
  const chunks = splitSpeechChunks(text, 175);
  try {
    const buffers = await Promise.all(
      chunks.map(async (part) => {
        const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(part)}&tl=${encodeURIComponent(lang)}&client=tw-ob`;
        const res = await fetch(url, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            Referer: "https://translate.google.com/",
          },
          signal: AbortSignal.timeout(4000),
        });
        if (!res.ok) throw new Error(`Google TTS status ${res.status}`);
        return Buffer.from(await res.arrayBuffer());
      }),
    );
    const joined = Buffer.concat(buffers);
    return joined.byteLength > 200 ? joined : null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { text?: string; speaker?: "jarvis" | "friday" };
    const raw = (body.text ?? "").trim().slice(0, 800);
    if (!raw) {
      return NextResponse.json({ error: "Empty text" }, { status: 400 });
    }

    const cleanText = sanitizeSpeechText(raw);
    if (!cleanText) {
      return NextResponse.json({ error: "Empty sanitized text" }, { status: 400 });
    }
    const speaker = body.speaker === "friday" ? "friday" : "jarvis";
    const isBangla = /[\u0980-\u09FF]/.test(cleanText);

    if (!isBangla) {
      const clonedAudio = await tryElevenLabs(cleanText, speaker);
      if (clonedAudio) {
        return new NextResponse(clonedAudio, {
          status: 200,
          headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
        });
      }
    }

    const profile = VOICE_PROFILES[speaker];
    const edgeVoice = isBangla ? profile.bn : profile.en;

    // 1) Try Neural Edge TTS first (works seamlessly locally / non-blocked hosts)
    let audioBuffer: Buffer | null = null;
    try {
      audioBuffer = await synthesizeEdgeTts(edgeVoice, cleanText, profile.pitch, profile.rate);
    } catch {
      audioBuffer = null;
    }

    // 2) Guaranteed serverless REST fallback (works cleanly across Vercel edge/cloud IPs)
    if (!audioBuffer) {
      const gtLang = isBangla ? profile.gtBn : profile.gtEn;
      audioBuffer = await synthesizeGoogleTts(cleanText, gtLang);
    }

    if (!audioBuffer) {
      return NextResponse.json({ fallback: true }, { status: 503 });
    }

    return new NextResponse(new Uint8Array(audioBuffer), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ fallback: true }, { status: 503 });
  }
}
