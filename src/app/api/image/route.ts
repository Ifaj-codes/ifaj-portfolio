import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawPrompt = (searchParams.get("prompt") ?? "").trim().slice(0, 320);
  const seed = searchParams.get("seed") ?? "1";

  if (!rawPrompt) {
    return NextResponse.json({ error: "Missing prompt" }, { status: 400 });
  }

  try {
    const upstreamUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(rawPrompt)}?width=768&height=768&nologo=true&seed=${encodeURIComponent(seed)}`;
    const upstream = await fetch(upstreamUrl, {
      headers: { Accept: "image/*" },
      signal: AbortSignal.timeout(18000),
    });

    if (upstream.ok) {
      const contentType = upstream.headers.get("content-type") ?? "image/jpeg";
      const bytes = await upstream.arrayBuffer();
      if (bytes.byteLength > 1000) {
        return new NextResponse(bytes, {
          status: 200,
          headers: {
            "Content-Type": contentType,
            "Cache-Control": "public, max-age=3600",
          },
        });
      }
    }
  } catch {
    // Fall through to clean SVG fallback only if image provider times out
  }

  const safeLabel = rawPrompt
    .replace(/[<>&"']/g, "")
    .slice(0, 48);
  const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="512" viewBox="0 0 768 512">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#090d1a"/>
        <stop offset="100%" stop-color="#1e1b4b"/>
      </linearGradient>
    </defs>
    <rect width="768" height="512" fill="url(#g)"/>
    <circle cx="384" cy="210" r="95" fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="10 6"/>
    <circle cx="384" cy="210" r="62" fill="none" stroke="#f43f5e" stroke-width="2.5"/>
    <text x="384" y="365" fill="#f8fafc" font-family="monospace" font-size="22" text-anchor="middle">${safeLabel}</text>
    <text x="384" y="405" fill="#7dd3fc" font-family="monospace" font-size="15" text-anchor="middle">Image server busy — tap retry to regenerate</text>
  </svg>`;

  return new NextResponse(fallbackSvg, {
    status: 200,
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "no-store" },
  });
}
