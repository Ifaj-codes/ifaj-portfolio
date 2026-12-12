/** Procedural Studio SVG Art Generator for zero-key reliable image synthesis. */

function hashPrompt(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function escapeXml(text: string): string {
  return text.replace(/[<>&'"]/g, (ch) => {
    switch (ch) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case "'": return "&apos;";
      default: return "&quot;";
    }
  });
}

export function generateProceduralArtworkSvg(prompt: string): { svgDataUrl: string; title: string; styleTag: string } {
  const clean = prompt.trim() || "Abstract Engineering Horizon";
  const lower = clean.toLowerCase();
  const seed = hashPrompt(lower);

  // Pick palette by mood keywords
  let bg1 = "#090b12";
  let bg2 = "#1b1426";
  let accent = "#ea580c";
  let accent2 = "#fbbf24";
  let styleTag = "Studio Horizon";

  if (/ocean|sea|water|blue|night|space|galaxy|moon|star|cosmos/.test(lower)) {
    bg1 = "#050914";
    bg2 = "#0f2342";
    accent = "#38bdf8";
    accent2 = "#e2e8f0";
    styleTag = "Nocturne Cosmos";
  } else if (/forest|nature|green|mountain|hill|trail|run|cumilla/.test(lower)) {
    bg1 = "#07140f";
    bg2 = "#143828";
    accent = "#34d399";
    accent2 = "#fde68a";
    styleTag = "Alpine Trail";
  } else if (/iron\s*man|jarvis|stark|reactor|robot|cyber|tech|code|ai/.test(lower)) {
    bg1 = "#0a0809";
    bg2 = "#26100b";
    accent = "#f97316";
    accent2 = "#38bdf8";
    styleTag = "Arc Reactor HUD";
  } else if (/sunset|sun|desert|warm|gold|autumn|portrait/.test(lower)) {
    bg1 = "#1c0d0c";
    bg2 = "#4c1d18";
    accent = "#fb923c";
    accent2 = "#fde047";
    styleTag = "Solar Amber";
  }

  // Procedural stars / particles
  const stars: string[] = [];
  for (let i = 0; i < 36; i++) {
    const x = ((seed * (i + 7) * 31) % 760) + 20;
    const y = ((seed * (i + 13) * 19) % 240) + 18;
    const r = ((seed + i) % 3) * 0.7 + 0.8;
    const op = (((seed + i * 7) % 6) + 3) / 10;
    stars.push(`<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="${accent2}" opacity="${op.toFixed(1)}"/>`);
  }

  const sunX = 240 + (seed % 320);
  const sunY = 145 + (seed % 50);
  const isTech = /iron\s*man|jarvis|stark|reactor|robot|cyber|tech|code|ai/.test(lower);

  const centerpiece = isTech
    ? `
      <circle cx="400" cy="220" r="96" fill="none" stroke="${accent}" stroke-width="2" opacity="0.65"/>
      <circle cx="400" cy="220" r="74" fill="none" stroke="${accent2}" stroke-width="1.5" stroke-dasharray="10 8" opacity="0.8"/>
      <circle cx="400" cy="220" r="44" fill="${accent2}" opacity="0.22"/>
      <circle cx="400" cy="220" r="22" fill="${accent2}" opacity="0.9"/>
      <line x1="250" y1="220" x2="550" y2="220" stroke="${accent}" stroke-width="1" opacity="0.35"/>
      <line x1="400" y1="90" x2="400" y2="350" stroke="${accent}" stroke-width="1" opacity="0.35"/>
    `
    : `
      <circle cx="${sunX}" cy="${sunY}" r="66" fill="url(#sunGrad)" opacity="0.95"/>
      <path d="M0 330 Q 170 250 340 315 T 800 295 L 800 500 L 0 500 Z" fill="#000000" opacity="0.35"/>
      <path d="M0 370 Q 220 295 450 355 T 800 340 L 800 500 L 0 500 Z" fill="#000000" opacity="0.65"/>
      <path d="M0 420 Q 260 365 520 410 T 800 395 L 800 500 L 0 500 Z" fill="#050608" opacity="0.92"/>
    `;

  const caption = escapeXml(clean.slice(0, 44));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
    <radialGradient id="sunGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${accent2}"/>
      <stop offset="100%" stop-color="${accent}"/>
    </radialGradient>
  </defs>
  <rect width="800" height="500" fill="url(#sky)"/>
  ${stars.join("\n  ")}
  ${centerpiece}
  <rect x="24" y="438" width="752" height="38" rx="6" fill="rgba(0,0,0,0.55)" stroke="rgba(255,255,255,0.14)"/>
  <text x="40" y="462" fill="#f7f4ed" font-family="monospace" font-size="14">JARVIS RENDER · ${caption}</text>
  <text x="760" y="462" text-anchor="end" fill="${accent}" font-family="monospace" font-size="12">${styleTag}</text>
</svg>`;

  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  return { svgDataUrl, title: clean, styleTag };
}
