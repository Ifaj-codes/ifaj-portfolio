import { NextResponse } from "next/server";

async function fetchPollinationsModel(rawPrompt: string, seed: string, model: "flux" | "turbo"): Promise<Response | null> {
  try {
    const upstreamUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(rawPrompt)}?width=640&height=640&model=${model}&nologo=true&seed=${encodeURIComponent(seed)}`;
    const upstream = await fetch(upstreamUrl, {
      headers: {
        Accept: "image/*",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      signal: AbortSignal.timeout(14000),
    });
    if (!upstream.ok) return null;
    const ctype = upstream.headers.get("content-type") ?? "";
    if (!ctype.startsWith("image/")) return null;
    const bytes = await upstream.arrayBuffer();
    if (bytes.byteLength < 3000) return null;
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": ctype,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawPrompt = (searchParams.get("prompt") ?? "").trim().slice(0, 320);
  const seed = searchParams.get("seed") ?? "1";

  if (!rawPrompt) {
    return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
  }

  // Try flux first, then turbo — strictly checking HTTP 200 (never returning a 503 "Busy right now" error card)
  const fluxRes = await fetchPollinationsModel(rawPrompt, seed, "flux");
  if (fluxRes) return fluxRes;

  const turboRes = await fetchPollinationsModel(rawPrompt, seed, "turbo");
  if (turboRes) return turboRes;

  // Clean Stark holographic art schematic SVG if upstream AI queue is saturated
  const safeLabel = rawPrompt.replace(/[<>&"']/g, "").slice(0, 44);
  const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 640 640">
    <defs>
      <radialGradient id="core" cx="50%" cy="46%" r="52%">
        <stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.34"/>
        <stop offset="65%" stop-color="#1e1b4b" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="#050814"/>
      </radialGradient>
    </defs>
    <rect width="640" height="640" fill="url(#core)"/>
    <circle cx="320" cy="280" r="145" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="14 8" opacity="0.75"/>
    <circle cx="320" cy="280" r="102" fill="none" stroke="#f43f5e" stroke-width="2" stroke-dasharray="6 6" opacity="0.85"/>
    <circle cx="320" cy="280" r="56" fill="none" stroke="#7dd3fc" stroke-width="1.8" opacity="0.9"/>
    <polygon points="320,210 380,315 260,315" fill="none" stroke="#38bdf8" stroke-width="2"/>
    <text x="320" y="485" fill="#f8fafc" font-family="monospace" font-size="20" text-anchor="middle">${safeLabel}</text>
    <text x="320" y="520" fill="#94a3b8" font-family="monospace" font-size="13" text-anchor="middle">STARK HOLO-BUFFER · CLICK SAVE OR RETRY</text>
  </svg>`;

  return new NextResponse(fallbackSvg, {
    status: 200,
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "no-store" },
  });
}
