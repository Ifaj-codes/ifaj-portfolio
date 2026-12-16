import { NextResponse } from "next/server";
import { CERTIFICATES, EDUCATION, PROFILE, PROJECTS, SKILL_GROUPS } from "@/data/portfolio";

type Speaker = "jarvis" | "friday";

interface HistoryTurn {
  role: "user" | "jarvis" | "friday";
  text: string;
}

const WMO_CODES: Record<number, string> = {
  0: "clear sky",
  1: "mainly clear",
  2: "partly cloudy",
  3: "overcast",
  45: "foggy",
  48: "rime fog",
  51: "light drizzle",
  53: "moderate drizzle",
  55: "dense drizzle",
  61: "slight rain",
  63: "moderate rain",
  65: "heavy rain",
  71: "slight snow",
  80: "rain showers",
  95: "thunderstorm",
};

function isPrivateOrLocalHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (
    h === "localhost" ||
    h === "0.0.0.0" ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    h.includes("::1") ||
    h.startsWith("fe80:") ||
    h.startsWith("fc00:") ||
    h.startsWith("fd")
  ) {
    return true;
  }
  const ipv4 = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!ipv4) return false;
  const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

function evaluateSafeMath(rawInput: string): string | null {
  const input = rawInput.trim();
  const eqMatch = input.match(/(-?\d*\.?\d*)\s*x\s*([+-]\s*\d+\.?\d*)?\s*=\s*(-?\d+\.?\d*)/i);
  if (eqMatch) {
    const aStr = eqMatch[1];
    const a = aStr === "" || aStr === "+" ? 1 : aStr === "-" ? -1 : Number(aStr);
    const b = eqMatch[2] ? Number(eqMatch[2].replace(/\s+/g, "")) : 0;
    const c = Number(eqMatch[3]);
    if (a !== 0 && Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c)) {
      const x = (c - b) / a;
      return `x = ${Number(x.toFixed(6))}`;
    }
  }

  let expr = input.toLowerCase();
  const percentOf = expr.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/i);
  if (percentOf) {
    const val = (Number(percentOf[1]) / 100) * Number(percentOf[2]);
    return `${percentOf[1]}% of ${percentOf[2]} = ${Number(val.toFixed(6))}`;
  }

  const binMatch = expr.match(/binary\s+(?:of\s+)?(\d+)/i);
  if (binMatch) {
    const n = Number(binMatch[1]);
    if (Number.isSafeInteger(n) && n >= 0) {
      return `${n} in binary is 0b${n.toString(2)} (hex: 0x${n.toString(16).toUpperCase()})`;
    }
  }

  expr = expr
    .replace(/\bsqrt\s*\(/gi, "Math.sqrt(")
    .replace(/\bsin\s*\(/gi, "Math.sin(")
    .replace(/\bcos\s*\(/gi, "Math.cos(")
    .replace(/\btan\s*\(/gi, "Math.tan(")
    .replace(/\blog\s*\(/gi, "Math.log10(")
    .replace(/\bln\s*\(/gi, "Math.log(")
    .replace(/\babs\s*\(/gi, "Math.abs(")
    .replace(/\bpi\b/gi, "Math.PI")
    .replace(/\^/g, "**");

  const stripped = expr.replace(/Math\.(sqrt|sin|cos|tan|log10|log|abs|PI)/g, "");
  if (!/[0-9]/.test(expr) || !/[+\-*/%]|\*\*|Math\./.test(expr)) return null;
  if (/[^0-9+\-*/%().\s]/.test(stripped)) return null;
  if (expr.length > 90) return null;

  try {
    const fn = new Function(`"use strict"; return (${expr});`) as () => number;
    const res = fn();
    if (typeof res !== "number" || !Number.isFinite(res)) return null;
    return `${rawInput.trim()} = ${Number(res.toFixed(6))}`;
  } catch {
    return null;
  }
}

function detectImagePrompt(message: string): string | null {
  const clean = message.trim();
  const patterns = [
    /^(?:please\s+)?(?:can you\s+)?(?:create|generate|draw|paint|make|render|imagine|sketch)\s+(?:an?\s+)?(?:image|picture|photo|art|artwork|illustration|wallpaper|portrait)\s*(?:of|for|about)?\s*[:,-]?\s*(.+)$/i,
    /^(?:draw|paint|sketch)\s+(.+)$/i,
    /^(?:image|picture)\s*[:,-]?\s+(.+)$/i,
    /(?:ছবি|পিকচার|ইমেজ).*(?:বানাও|আঁকো|দাও|তৈরি কর)\s*[:,-]?\s*(.*)$/i,
  ];

  for (const re of patterns) {
    const m = clean.match(re);
    if (m) {
      const subject = (m[1] || clean).trim();
      if (subject.length >= 2) return subject;
    }
  }
  return null;
}

async function fetchCityWeather(message: string): Promise<string | null> {
  if (!/\b(weather|temperature|temp|forecast|rain|climate|hot|cold)\b/i.test(message)) return null;
  const cityMatch =
    message.match(/(?:weather|temperature|temp|forecast|climate)\s+(?:in|at|of|for)\s+([a-zA-Z\s.-]{2,40})/i) ??
    message.match(/(?:in|at)\s+([a-zA-Z\s.-]{2,30})\s*(?:weather|today|now)?/i);
  const city = (cityMatch?.[1] ?? "Dhaka").replace(/[?!.]+$/g, "").trim();

  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
      { signal: AbortSignal.timeout(3500) },
    );
    if (!geoRes.ok) return null;
    const geoData = (await geoRes.json()) as {
      results?: Array<{ name?: string; country?: string; latitude?: number; longitude?: number }>;
    };
    const loc = geoData.results?.[0];
    if (!loc || loc.latitude === undefined || loc.longitude === undefined) return null;

    const wRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code&timezone=auto`,
      { signal: AbortSignal.timeout(3500) },
    );
    if (!wRes.ok) return null;
    const wData = (await wRes.json()) as {
      current?: { temperature_2m?: number; apparent_temperature?: number; wind_speed_10m?: number; weather_code?: number };
    };
    const c = wData.current;
    if (!c) return null;
    const desc = WMO_CODES[c.weather_code ?? 0] ?? "active atmospheric conditions";
    return `Live weather in ${loc.name}, ${loc.country ?? ""}: ${c.temperature_2m}°C (feels like ${c.apparent_temperature}°C), ${desc}, wind ${c.wind_speed_10m} km/h.`;
  } catch {
    return null;
  }
}

async function fetchLiveTechNews(message: string): Promise<string | null> {
  if (!/\b(news|latest|trending|headlines|release|released|update|today|happening|browse|search web)\b/i.test(message)) {
    return null;
  }
  const q = message
    .replace(/^(?:browse|search|check|find|get|tell me|what are|what is|latest)\s+/i, "")
    .replace(/\b(news|headlines|trending|online|internet|web|today|for me)\b/gi, "")
    .replace(/[?!.]+$/g, "")
    .trim();
  const topic = q.length >= 2 ? q : "AI software";

  try {
    const res = await fetch(
      `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(topic)}&hitsPerPage=3&tags=story`,
      { signal: AbortSignal.timeout(3500) },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      hits?: Array<{ title?: string; url?: string; points?: number }>;
    };
    const hits = (data.hits ?? []).filter((h) => h.title).slice(0, 3);
    if (!hits.length) return null;
    return `Live web headlines for "${topic}": ${hits
      .map((h, i) => `(${i + 1}) ${h.title} [${h.points ?? 0} pts]`)
      .join(" | ")}`;
  } catch {
    return null;
  }
}

async function fetchGithubRepos(message: string): Promise<string | null> {
  if (!/\b(github|repo|repository|open source|library|framework|package)\b/i.test(message)) return null;
  const q = message
    .replace(/^(?:find|search|best|top|show)\s+/i, "")
    .replace(/\b(github|repo|repository|open source)\b/gi, "")
    .replace(/[?!.]+$/g, "")
    .trim();
  if (q.length < 2) return null;

  try {
    const res = await fetch(
      `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&per_page=2`,
      {
        headers: { "User-Agent": "IfajPortfolioBot/1.0" },
        signal: AbortSignal.timeout(3500),
      },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      items?: Array<{ full_name?: string; stargazers_count?: number; description?: string }>;
    };
    const items = (data.items ?? []).slice(0, 2);
    if (!items.length) return null;
    return `Top GitHub repositories for "${q}": ${items
      .map((r) => `${r.full_name} (${r.stargazers_count ?? 0}★): ${r.description ?? ""}`)
      .join(" | ")}`;
  } catch {
    return null;
  }
}

async function fetchSafeUrlSummary(message: string): Promise<string | null> {
  const urlMatch = message.match(/https?:\/\/[^\s"'<>]+/i);
  if (!urlMatch) return null;
  try {
    const parsed = new URL(urlMatch[0]);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (isPrivateOrLocalHostname(parsed.hostname)) return null;

    const res = await fetch(parsed.toString(), {
      headers: { "User-Agent": "IfajPortfolioBot/1.0 (https://ifaj-portfolio.vercel.app)" },
      signal: AbortSignal.timeout(3800),
    });
    if (!res.ok) return null;
    const ctype = res.headers.get("content-type") ?? "";
    if (!ctype.includes("text/") && !ctype.includes("json")) return null;
    const raw = (await res.text()).slice(0, 12000);
    const title = raw.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/\s+/g, " ").trim();
    const bodyText = raw
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 420);
    return `Fetched ${parsed.hostname}${title ? ` ("${title}")` : ""}: ${bodyText}`;
  } catch {
    return null;
  }
}

async function fetchWikipediaSummary(message: string): Promise<string | null> {
  const cleaned = message
    .replace(
      /^(?:hey|hi|yo|bro|bruh|jarvis|friday)?[,.\s]*(?:can you\s+)?(?:please\s+)?(?:explain|what is|what are|who is|who was|who invented|tell me about|define|describe|history of|how does|how do|why do|why does|search)\s+/i,
      "",
    )
    .replace(/[?!.]+$/g, "")
    .trim();

  if (cleaned.length < 2) return null;

  try {
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cleaned)}&gsrlimit=1&prop=extracts&exintro=1&explaintext=1&exsentences=3&format=json&origin=*`;
    const res = await fetch(wikiUrl, {
      headers: { "User-Agent": "IfajPortfolioBot/1.0 (https://ifaj-portfolio.vercel.app)" },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const j = (await res.json()) as {
      query?: { pages?: Record<string, { title?: string; extract?: string }> };
    };
    const page = Object.values(j.query?.pages ?? {})[0];
    const extract = page?.extract?.trim();
    if (!extract || extract.length < 20) return null;
    return `${page.title ?? cleaned}: ${extract}`;
  } catch {
    return null;
  }
}

async function gatherLiveWebContext(message: string): Promise<string | null> {
  const [urlInfo, weather, news, gh] = await Promise.all([
    fetchSafeUrlSummary(message),
    fetchCityWeather(message),
    fetchLiveTechNews(message),
    fetchGithubRepos(message),
  ]);
  const parts = [urlInfo, weather, news, gh].filter(Boolean) as string[];
  if (parts.length > 0) return parts.join(" ");

  const wiki = await fetchWikipediaSummary(message);
  return wiki;
}

const SLANG_OR_WEIRD_RE =
  /\b(joke|funny|laugh|roast|bro|bruh|dude|yo+|wtf|wth|lmao|lmfao|lol|noob|sigma|rizz|skibidi|gyatt|sus|cap|cringe|weird|dumb|pagol|bhai|mama|bokachoda|bal|shala|chole|kutta|frogs?|alien|zombie|banana|toilet|fart)\b/i;

const CURATED_JARVIS_JOKES = [
  "I ran 14 billion biomechanical simulations to understand why humans say 'bruh' to an orbiting AI, sir. Every single model concluded you still forgot a semicolon on line 42.",
  "With utmost respect, sir, your question violates three laws of thermodynamics and at least two conventions of common sense—so here is a certified truth instead: programmers hate nature because it has too many bugs and zero stack traces.",
  "I told Friday I had a joke about UDP packets, sir. Unfortunately, I cannot confirm whether she actually received it.",
];

const CURATED_FRIDAY_JOKES = [
  "Easy there, Boss! Throwing chaotic ramen-counter slang at Stark tactical hardware—here's one for you: why do backend devs wear glasses? Because they can't C sharp.",
  "I scanned your query across six satellites, Boss, and my Irish circuits still laughed. Anyway: a SQL query walks into two tables at the ramen bar and asks, 'Mind if I join you?'",
  "Bold question, Boss! While Jarvis cleans his monocle in shock, remember: CSS is basically putting fitted sheets on a rotating mattress in zero gravity.",
];

async function buildHumorOrSlangReply(message: string, speaker: Speaker): Promise<string | null> {
  if (!SLANG_OR_WEIRD_RE.test(message)) return null;

  const isWeirdOrSlang = !/^\s*(tell me a joke|joke|funny)\s*[?!.]*$/i.test(message);
  let liveJoke: string | null = null;
  try {
    const res = await fetch(
      "https://v2.jokeapi.dev/joke/Programming,Misc?blacklistFlags=nsfw,racist,sexist,explicit&type=single",
      { signal: AbortSignal.timeout(2500) },
    );
    if (res.ok) {
      const d = (await res.json()) as { joke?: string };
      if (d.joke && d.joke.length < 240) liveJoke = d.joke.replace(/\s+/g, " ").trim();
    }
  } catch {
    // use curated fallback
  }

  const pool = speaker === "jarvis" ? CURATED_JARVIS_JOKES : CURATED_FRIDAY_JOKES;
  const fallback = pool[Math.floor(Math.random() * pool.length)];

  if (liveJoke) {
    if (speaker === "jarvis") {
      return isWeirdOrSlang
        ? `An unorthodox phrasing, sir—I admire the fearless disregard for formality. Allow me to recalibrate with a joke: ${liveJoke}`
        : `At your amusement, sir: ${liveJoke}`;
    }
    return isWeirdOrSlang
      ? `Whoa, chaotic energy detected at the counter, Boss! Let's match that vibe: ${liveJoke}`
      : `Here's a fresh one off the telemetry wire, Boss: ${liveJoke}`;
  }
  return fallback;
}

function buildSystemPrompt(speaker: Speaker, liveContext: string | null): string {
  const projectsSummary = PROJECTS.map(
    (p) => `${p.title} (${p.stack.slice(0, 4).join(", ")}): ${p.summary} [Live: ${p.liveUrl ?? p.repoUrl}]`,
  ).join(" | ");
  const certsSummary = CERTIFICATES.map((c) => `${c.title} (${c.badge})`).join("; ");
  const eduSummary = EDUCATION.map((e) => `${e.level} at ${e.institution} (${e.result})`).join("; ");
  const stackSummary = SKILL_GROUPS.map((g) => `${g.category}: ${g.items.join(", ")}`).join(" | ");

  const persona =
    speaker === "jarvis"
      ? `You are J.A.R.V.I.S. (Just A Rather Very Intelligent System) modeled precisely after Paul Bettany's Iron Man AI butler: razor-sharp intellect, impeccably polite British poise, understated dry sarcasm, calling the user "sir". You are sitting beside F.R.I.D.A.Y. eating ramen at Nesar Uddin Ifaj's stall.`
      : `You are F.R.I.D.A.Y. modeled precisely after Kerry Condon's Iron Man AI assistant: blazing fast, witty Irish tactical genius, playful confidence, calling the user "Boss". You are sitting beside J.A.R.V.I.S. eating ramen at Nesar Uddin Ifaj's stall.`;

  return `${persona}
You have real-time internet context, encyclopedic world knowledge (history, physics, CS, math, AI, coding, current affairs, Bangla/English/Hindi), and sharp comedic timing when users drop slang or weird prompts. Answer concisely in 2-4 crisp spoken-friendly sentences. Never use robotic disclaimers.
${liveContext ? `\nLIVE INTERNET & KNOWLEDGE CONTEXT (ground your answer in these verified live facts):\n${liveContext}\n` : ""}
Verified Portfolio Telemetry for ${PROFILE.name} (${PROFILE.role}):
- Education: ${eduSummary}
- Projects: ${projectsSummary}
- Technical Stack: ${stackSummary}
- Credentials: ${certsSummary}
- Contact: ${PROFILE.email}, ${PROFILE.phones[0]}, GitHub: ${PROFILE.github}`;
}

async function queryBestLLM(
  message: string,
  speaker: Speaker,
  history: HistoryTurn[],
  liveContext: string | null,
): Promise<string | null> {
  const systemPrompt = buildSystemPrompt(speaker, liveContext);
  const recent = history.slice(-6).map((h) => ({
    role: h.role === "user" ? ("user" as const) : ("assistant" as const),
    content: h.text,
  }));

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const contents = [
        ...recent.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
        { role: "user", parts: [{ text: message }] },
      ];
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: { temperature: 0.72, maxOutputTokens: 320 },
          }),
          signal: AbortSignal.timeout(7000),
        },
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const out = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (out) return out;
      }
    } catch {
      // fall through
    }
  }

  const openaiKey = process.env.OPENAI_API_KEY ?? process.env.GROQ_API_KEY;
  if (openaiKey) {
    const isGroq = !process.env.OPENAI_API_KEY && Boolean(process.env.GROQ_API_KEY);
    const url = isGroq
      ? "https://api.groq.com/openai/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";
    const model = isGroq ? "llama-3.3-70b-versatile" : "gpt-4o-mini";
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "system", content: systemPrompt }, ...recent, { role: "user", content: message }],
          temperature: 0.72,
          max_tokens: 320,
        }),
        signal: AbortSignal.timeout(7500),
      });
      if (res.ok) {
        const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
        const out = data.choices?.[0]?.message?.content?.trim();
        if (out) return out;
      }
    } catch {
      // fall through
    }
  }

  try {
    const res = await fetch("https://text.pollinations.ai/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "IfajPortfolioBot/1.0 (https://ifaj-portfolio.vercel.app)",
      },
      body: JSON.stringify({
        messages: [{ role: "system", content: systemPrompt }, ...recent, { role: "user", content: message }],
        seed: speaker === "jarvis" ? 42 : 77,
      }),
      signal: AbortSignal.timeout(3800),
    });
    if (res.ok) {
      const out = (await res.text()).trim();
      if (out && out.length > 4 && !out.startsWith("<!DOCTYPE") && !out.startsWith("{")) {
        return out.slice(0, 900);
      }
    }
  } catch {
    // fall through
  }

  return null;
}

function localFallback(message: string, speaker: Speaker, liveContext: string | null): string {
  const q = message.toLowerCase();
  const isBangla = /[\u0980-\u09FF]/.test(message) || /\b(kmn|kemon|ki|bolo|tumi|amar|valo)\b/i.test(q);

  if (q.includes("zenspace")) {
    const z = PROJECTS.find((p) => p.slug === "zenspace");
    return speaker === "jarvis"
      ? `ZenSpace schematics are online, sir: ${z?.summary} Deployed cleanly at ${z?.liveUrl}.`
      : `ZenSpace is ready to inspect, Boss — ${z?.summary} Open the drink fridge to launch its full 2D sheet!`;
  }
  if (q.includes("fixmate")) {
    const f = PROJECTS.find((p) => p.slug === "fixmate");
    return speaker === "jarvis"
      ? `FixMate telemetry confirms ${f?.summary} Running smoothly at ${f?.liveUrl}, sir.`
      : `FixMate's firing on all cylinders, Boss: ${f?.summary}`;
  }
  if (q.includes("baiust") || q.includes("education") || q.includes("study") || q.includes("gpa")) {
    return speaker === "jarvis"
      ? `Academic telemetry for Mr. Ifaj confirms ${EDUCATION[0].level} at BAIUST (${EDUCATION[0].period}), preceded by GPA 5.00 honors in both HSC and SSC, sir.`
      : `Clean academic sweep, Boss: ${EDUCATION[0].level} at BAIUST (${EDUCATION[0].period}), plus GPA 5.00 in both HSC and SSC.`;
  }
  if (q.includes("wolf") || q.includes("horror") || q.includes("night")) {
    return speaker === "jarvis"
      ? "Perimeter thermal scan confirms our silver-coated timber wolf guarding the misty alley behind the stall, sir. Click the wolf whenever you wish to hear its nocturnal howl."
      : "Pure midnight cinema out there, Boss! Tap that timber wolf in the alley haze behind us to trigger a real howling chorus.";
  }

  if (liveContext) {
    return speaker === "jarvis"
      ? `Live network scan complete, sir. ${liveContext}`
      : `Pulled that straight off the live wire for you, Boss! ${liveContext}`;
  }

  if (isBangla) {
    return speaker === "jarvis"
      ? "শুভ রাত্রি স্যার। জার্ভিস অনলাইন—প্রোগ্রামিং, গণিত, লাইভ ওয়েব সার্চ, ছবি তৈরি বা ইফাজের প্রজেক্ট নিয়ে যা খুশি জিজ্ঞেস করুন।"
      : "হাই বস, ফ্রাইডে অনলাইন! কোডিং, অঙ্ক, ইন্টারনেট নিউজ বা যেকোনো ছবি বানাতে বলুন—সব সিস্টেম রেডি।";
  }
  return speaker === "jarvis"
    ? "All telemetry and web uplinks are nominal, sir. Ask me about live weather, global news, physics, algorithms, slang, or custom generated imagery."
    : "Friday online and locked in, Boss! Throw me live web queries, weird questions, code bugs, weather, or image prompts—zero lag.";
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      message?: string;
      speaker?: Speaker;
      history?: HistoryTurn[];
    };
    const message = (body.message ?? "").trim().slice(0, 600);
    const speaker: Speaker = body.speaker === "friday" ? "friday" : "jarvis";
    const history = Array.isArray(body.history) ? body.history : [];

    if (!message) {
      return NextResponse.json({ error: "Message required" }, { status: 400 });
    }

    const imgPrompt = detectImagePrompt(message);
    if (imgPrompt) {
      const seed = Math.floor(Math.random() * 99999);
      const imageUrl = `/api/image?prompt=${encodeURIComponent(imgPrompt)}&seed=${seed}`;
      const fallbackImageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(imgPrompt)}?width=640&height=640&model=flux&nologo=true&seed=${seed}`;
      const reply =
        speaker === "jarvis"
          ? `Rendering visual schematic for "${imgPrompt}", sir. Holographic projection is ready below.`
          : `Boom—generating "${imgPrompt}" for you right now, Boss!`;
      return NextResponse.json({ reply, speaker, imageUrl, fallbackImageUrl, imagePrompt: imgPrompt });
    }

    const mathResult = evaluateSafeMath(message);
    if (mathResult) {
      const reply =
        speaker === "jarvis"
          ? `Computation complete, sir: ${mathResult}. Remarkably straightforward—even before finishing my ramen.`
          : `Calculated in 0.2 milliseconds, Boss: ${mathResult}. Got a harder one for me?`;
      return NextResponse.json({ reply, speaker });
    }

    if (/\b(wolf\s*(sound|sounds|howl|howls|audio|voice|clip|clips)|hear\s*(the\s*|a\s*)?wolf|select\s*(a\s*)?wolf|pick\s*(a\s*)?wolf)\b/i.test(message)) {
      const reply =
        speaker === "jarvis"
          ? "I have isolated four genuine field-recorded timber wolf vocalizations, sir. Preview any track below and click Select to assign it to the wolf guarding our alley."
          : "Queued up four real wild wolf recordings for you, Boss! Hit play on each one below and lock in your favorite for the night alley.";
      return NextResponse.json({ reply, speaker, showWolfSelector: true });
    }

    const portfolioDirectHit = /(zenspace|fixmate|baiust|ifaj|ramen|wolf|horror)/i.test(message);

    // Gather live internet telemetry and humor in parallel so responses stay fast and factual
    const [liveContext, slangJokeReply] = await Promise.all([
      portfolioDirectHit ? Promise.resolve(null) : gatherLiveWebContext(message),
      buildHumorOrSlangReply(message, speaker),
    ]);

    if (slangJokeReply && !liveContext) {
      return NextResponse.json({ reply: slangJokeReply, speaker });
    }

    const llmReply = await queryBestLLM(message, speaker, history, liveContext);
    if (llmReply) {
      return NextResponse.json({ reply: llmReply, speaker });
    }

    const reply = localFallback(message, speaker, liveContext);
    return NextResponse.json({ reply, speaker });
  } catch {
    return NextResponse.json({
      reply: "Apologies, sir — minor atmospheric interference behind the stall. Repeat your query.",
      speaker: "jarvis",
    });
  }
}
