import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { NextResponse } from "next/server";

// Expressive UK butler voice for J.A.R.V.I.S. and crisp Irish tactical voice for F.R.I.D.A.Y.
const VOICE_PROFILES = {
  jarvis: {
    en: "en-GB-RyanNeural",
    bn: "bn-BD-PradeepNeural",
    pitch: "-6Hz",
    rate: "+2%",
  },
  friday: {
    en: "en-IE-EmilyNeural",
    bn: "bn-BD-NabanitaNeural",
    pitch: "-3Hz",
    rate: "+5%",
  },
} as const;

async function tryElevenLabs(text: string, speaker: "jarvis" | "friday"): Promise<ArrayBuffer | null> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId =
    speaker === "jarvis" ? process.env.ELEVENLABS_JARVIS_VOICE_ID : process.env.ELEVENLABS_FRIDAY_VOICE_ID;
  if (!apiKey || !voiceId) return null;

  try {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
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
    }, 8000);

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

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { text?: string; speaker?: "jarvis" | "friday" };
    const raw = (body.text ?? "").trim().slice(0, 600);
    if (!raw) {
      return NextResponse.json({ error: "Empty text" }, { status: 400 });
    }

    const cleanText = raw
      .replace(/[*_`#>~]/g, "")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/\s+/g, " ")
      .trim();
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
    const voice = isBangla ? profile.bn : profile.en;

    // Retry once on transient Edge TTS socket drops
    let audioBuffer: Buffer | null = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        audioBuffer = await synthesizeEdgeTts(voice, cleanText, profile.pitch, profile.rate);
        break;
      } catch {
        // Retry once
      }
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
