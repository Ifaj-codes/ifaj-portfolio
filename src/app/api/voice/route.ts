import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { NextResponse } from "next/server";

// Authentic UK butler voice for J.A.R.V.I.S. and Irish assistant voice for F.R.I.D.A.Y.
const VOICE_PROFILES = {
  jarvis: {
    en: "en-GB-ThomasNeural",
    bn: "bn-BD-PradeepNeural",
    pitch: "-6%",
    rate: "-4%",
  },
  friday: {
    en: "en-IE-EmilyNeural",
    bn: "bn-BD-NabanitaNeural",
    pitch: "-2%",
    rate: "+4%",
  },
} as const;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { text?: string; speaker?: "jarvis" | "friday" };
    const raw = (body.text ?? "").trim().slice(0, 500);
    if (!raw) {
      return NextResponse.json({ error: "Empty text" }, { status: 400 });
    }

    const cleanText = raw.replace(/[*_`#>~]/g, "").replace(/\s+/g, " ").trim();
    const speaker = body.speaker === "friday" ? "friday" : "jarvis";
    const profile = VOICE_PROFILES[speaker];
    const isBangla = /[\u0980-\u09FF]/.test(cleanText);
    const voice = isBangla ? profile.bn : profile.en;

    const tts = new MsEdgeTTS();
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(cleanText, {
      pitch: profile.pitch,
      rate: profile.rate,
    });

    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      audioStream.on("data", (chunk: Buffer) => chunks.push(chunk));
      audioStream.on("end", () => {
        tts.close();
        resolve();
      });
      audioStream.on("error", (err: Error) => {
        tts.close();
        reject(err);
      });
    });

    const audioBuffer = Buffer.concat(chunks);
    return new NextResponse(audioBuffer, {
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
