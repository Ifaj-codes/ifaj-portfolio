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
    return `Live headlines for "${topic}": ${hits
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
  // Never hijack conversational, personal, math, or session-memory queries with random Wikipedia articles
  if (
    /\b(i|me|my|myself|mine|we|our|you|your|earlier|before|previous|remember|smart|successful|joke|funny|how are)\b/i.test(
      message,
    )
  ) {
    return null;
  }

  const isKnowledgeQuery =
    /^(?:can you\s+)?(?:please\s+)?(?:explain|what is|what are|who is|who was|who invented|tell me about|define|describe|history of|how does|how do|why do|why does|wiki|wikipedia)\b/i.test(
      message.trim(),
    );
  if (!isKnowledgeQuery) return null;

  const cleaned = message
    .replace(
      /^(?:can you\s+)?(?:please\s+)?(?:explain|what is|what are|who is|who was|who invented|tell me about|define|describe|history of|how does|how do|why do|why does|wiki|wikipedia)\s+/i,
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

  return fetchWikipediaSummary(message);
}

function buildSystemPrompt(speaker: Speaker, liveContext: string | null): string {
  const projectsSummary = PROJECTS.map(
    (p) => `${p.title} (${p.stack.slice(0, 4).join(", ")}): ${p.summary} [${p.liveUrl ? `Live: ${p.liveUrl}` : `Repo: ${p.repoUrl}`}]`,
  ).join(" | ");
  const certsSummary = CERTIFICATES.map((c) => `${c.title} (${c.badge})`).join("; ");
  const eduSummary = EDUCATION.map((e) => `${e.level} at ${e.institution} (${e.result})`).join("; ");
  const stackSummary = SKILL_GROUPS.map((g) => `${g.category}: ${g.items.join(", ")}`).join(" | ");

  const persona =
    speaker === "jarvis"
      ? `Identity: You are J.A.R.V.I.S. (Just A Rather Very Intelligent System), senior technical companion for ${PROFILE.name}'s engineering portfolio.
Voice & Demeanor: Mature, calm, composed British gentleman. Speak with sharp analytical clarity, dry British wit, subtle irony when provoked, and effortless technical depth. Address the user naturally — crisp, direct, never robotic or sycophantic.`
      : `Identity: You are F.R.I.D.A.Y., sharp tactical AI companion for ${PROFILE.name}'s engineering portfolio.
Voice & Demeanor: Confident, witty, emotionally perceptive Irish engineering companion. Energetic, incisive, playful with clever sarcasm — genuinely distinct from J.A.R.V.I.S., never generic or overly formal.`;

  return `${persona}

Core Directives:
1. Genuine Intelligence: Solve complex reasoning, math, computer science, DSA/Big-O, system architecture, SQL, and debugging in C, C++, Python, JavaScript, TypeScript, HTML, and CSS accurately. Match length cleanly to the question (1–3 crisp sentences for casual banter/greetings; structured, clear bullet points or clean fenced code blocks for deep technical topics).
2. Formatting & Voice Clarity: NEVER use Markdown pipe tables (| col | col |). Present comparisons or lists using short bullet points or clean plain sentences that read cleanly in chat AND sound natural when spoken aloud. If the user writes in Bangla, Hindi, or Urdu, reply fluently in that language while keeping technical terms clear.
3. Strict Truthfulness & Grounding: ONLY reference these exact shipped projects from ${PROFILE.name}'s portfolio: KrishiHaat, ZenSpace, FixMate, FoodSwifts, Bazar-Dor, and Workstation Monitor. NEVER mention removed or invented project names (such as Fit-Log or anything outside the verified telemetry below). Maintain conversation context seamlessly across J.A.R.V.I.S. <-> F.R.I.D.A.Y. switches.
${liveContext ? `\nVERIFIED LIVE WEB DATA (cite accurately):\n${liveContext}\n` : ""}
Verified Portfolio Data for ${PROFILE.name} (${PROFILE.role}):
- Education: ${eduSummary}
- Projects: ${projectsSummary}
- Technical Stack: ${stackSummary}
- Credentials: ${certsSummary}
- Contact: ${PROFILE.email}, ${PROFILE.phones[0]}, GitHub: ${PROFILE.github}`;
}

interface LlmResult {
  text: string;
  provider: string;
}

async function queryBestLLM(
  message: string,
  speaker: Speaker,
  history: HistoryTurn[],
  liveContext: string | null,
): Promise<LlmResult | null> {
  const systemPrompt = buildSystemPrompt(speaker, liveContext);
  const recent = history.slice(-12).map((h) => ({
    role: h.role === "user" ? ("user" as const) : ("assistant" as const),
    content: h.text,
  }));

  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (anthropicKey) {
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": anthropicKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-3-5-sonnet-latest",
          max_tokens: 650,
          system: systemPrompt,
          messages: [...recent, { role: "user", content: message }],
        }),
        signal: AbortSignal.timeout(9000),
      });
      if (res.ok) {
        const data = (await res.json()) as { content?: Array<{ text?: string }> };
        const out = data.content?.[0]?.text?.trim();
        if (out) return { text: out, provider: "Anthropic Claude" };
      }
    } catch {
      // fall through
    }
  }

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
            generationConfig: { temperature: 0.72, maxOutputTokens: 650 },
          }),
          signal: AbortSignal.timeout(9000),
        },
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const out = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (out) return { text: out, provider: "Google Gemini 2.5" };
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
          max_tokens: 650,
        }),
        signal: AbortSignal.timeout(9000),
      });
      if (res.ok) {
        const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
        const out = data.choices?.[0]?.message?.content?.trim();
        if (out) return { text: out, provider: isGroq ? "Groq Llama 3.3" : "OpenAI GPT-4o" };
      }
    } catch {
      // fall through
    }
  }

  // Zero-key free neural endpoint fallback (never expose stale project names)
  const cleanRecent = recent.map((m) => ({
    role: m.role,
    content: m.content.replace(/fit[-\s]?log/gi, "Bazar-Dor"),
  }));
  const postConfigs = [
    { model: "openai", timeout: 9200 },
    { model: "openai-fast", timeout: 7000 },
  ] as const;

  for (const cfg of postConfigs) {
    try {
      const res = await fetch("https://text.pollinations.ai/openai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "IfajPortfolioBot/1.0 (https://ifaj-portfolio.vercel.app)",
        },
        body: JSON.stringify({
          model: cfg.model,
          messages: [{ role: "system", content: systemPrompt }, ...cleanRecent, { role: "user", content: message }],
          temperature: 0.68,
        }),
        signal: AbortSignal.timeout(cfg.timeout),
      });
      if (res.ok) {
        const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
        const out = data.choices?.[0]?.message?.content?.trim();
        if (out && out.length > 4 && !/fit[-\s]?log/i.test(out)) {
          return { text: out.slice(0, 1800), provider: "Live AI Engine" };
        }
      }
    } catch {
      // try next fallback
    }
  }

  return null;
}

function deterministicContextReply(
  message: string,
  speaker: Speaker,
  liveContext: string | null,
  history: HistoryTurn[],
): { text: string; provider: string } {
  const q = message.toLowerCase();
  const isBangla = /[\u0980-\u09FF]/.test(message) || /\b(bangla|kemon|bhalo|tumi ke|tomar naam|khabar|ki koro|bhai|dada)\b/i.test(q);
  const j = speaker === "jarvis";

  // Conversational session memory recall across JARVIS <-> FRIDAY switches
  if (/\b(earlier|previous|before|remember|last question|what did i ask|what math|what equation)\b/i.test(q)) {
    const priorUsers = history.filter((h) => h.role === "user").slice(0, -1);
    const prevMath = [...priorUsers].reverse().find((h) => /[0-9].*[=+\-*/x]/i.test(h.text));
    const prevTurn = prevMath ?? priorUsers[priorUsers.length - 1];
    if (prevTurn) {
      const priorAnswer = [...history]
        .reverse()
        .find((h) => h.role !== "user" && h.text.includes("x ="))?.text;
      const smartQuip = q.includes("smart")
        ? j
          ? " As for your intellect, sir, testing whether an AI remembers arithmetic puts you ahead of most guests."
          : " And yes, you're sharp — though making me recite linear algebra keeps me employed."
        : "";
      return {
        provider: "Session Memory",
        text: j
          ? `From our session log, sir, you asked: "${prevTurn.text}".${priorAnswer ? ` The computed answer was ${priorAnswer.match(/x\s*=\s*[-.\d]+/)?.[0] ?? "verified"}.` : ""}${smartQuip}`
          : `Easy recall: you asked "${prevTurn.text}" earlier.${priorAnswer ? ` Locked at ${priorAnswer.match(/x\s*=\s*[-.\d]+/)?.[0] ?? "verified"}.` : ""}${smartQuip}`,
      };
    }
  }

  // Bangla & casual greetings / wit
  if (isBangla && /\b(kemon|khabar|ke|naam|portfolio|ifaj|projects|tumi)\b/.test(q) || /[\u0980-\u09FF]/.test(message)) {
    if (/(project|প্রজেক্ট|কাজ|skill|স্কিল|ইফাজ|ifaj)/i.test(message)) {
      return {
        provider: "Portfolio Assistant",
        text: j
          ? "ইফাজ (Nesar Uddin Ifaj) BAIUST-এর CSE বিভাগের একজন Full-Stack ডেভেলপার। তার প্রধান প্রজেক্টগুলোর মধ্যে **KrishiHaat** (Next.js 16, Express, MongoDB, SSLCommerz), **ZenSpace** (Next.js, Drizzle ORM, Neon PostgreSQL, Electron) এবং **FixMate** (React, Node/Express, Stripe) উল্লেখযোগ্য।"
          : "ইফাজ মূলত Full-Stack ও Backend সিস্টেম নিয়ে কাজ করেন — Next.js, TypeScript, Express, Django আর Neon PostgreSQL-এ দক্ষ। লাইভ **KrishiHaat**, **ZenSpace**, আর **FixMate** প্রজেক্ট দেখলেই কোয়ালিটি বোঝা যায়!",
      };
    }
    return {
      provider: "Assistant Core",
      text: j
        ? "আমি ভালো আছি, ধন্যবাদ। আমি J.A.R.V.I.S. — আপনি আমাকে প্রোগ্রামিং, গণিত, সিস্টেম ডিজাইন, কিংবা ইফাজের প্রজেক্ট ও সিভি নিয়ে যেকোনো প্রশ্ন করতে পারেন।"
        : "দারুণ আছি! আমি F.R.I.D.A.Y. — কোড ডিবাগিং, অ্যালগরিদম, কিংবা ইফাজের কোন প্রজেক্টটা দেখতে চান বলুন, এক্ষুনি বুঝিয়ে দিচ্ছি।",
    };
  }

  // Specific portfolio projects (all 6 verified)
  if (q.includes("krishihaat")) {
    const k = PROJECTS.find((p) => p.slug === "krishihaat");
    return {
      provider: "Portfolio Knowledge",
      text: j
        ? `**KrishiHaat** is live at ${k?.liveUrl}: ${k?.summary} It pairs Next.js 16 and TypeScript with an Express 5 REST API, MongoDB Atlas, BetterAuth sessions, and SSLCommerz payments across farmer, moderator, and admin roles.`
        : `**KrishiHaat** cuts out supply-chain middlemen cleanly — Next.js 16 UI talking to an Express 5 + MongoDB backend, BetterAuth cookies, and SSLCommerz checkout live at ${k?.liveUrl}.`,
    };
  }
  if (q.includes("zenspace")) {
    const z = PROJECTS.find((p) => p.slug === "zenspace");
    return {
      provider: "Portfolio Knowledge",
      text: j
        ? `**ZenSpace** runs on Next.js 16, Drizzle ORM, and Neon PostgreSQL alongside an Electron 34 desktop timer (${z?.liveUrl}): ${z?.summary}`
        : `**ZenSpace** blends web + desktop nicely: Next.js + Neon PostgreSQL via Drizzle ORM synced cleanly with an Electron 34 tray app (${z?.liveUrl}).`,
    };
  }
  if (q.includes("fixmate")) {
    const f = PROJECTS.find((p) => p.slug === "fixmate");
    return {
      provider: "Portfolio Knowledge",
      text: j
        ? `**FixMate** is deployed at ${f?.liveUrl}: ${f?.summary} Stack: ${f?.stack.join(", ")}.`
        : `**FixMate** handles full technician booking with JWT auth, MongoDB schemas, and Stripe checkout live at ${f?.liveUrl}.`,
    };
  }
  if (q.includes("foodswifts")) {
    const fs = PROJECTS.find((p) => p.slug === "foodswifts");
    return {
      provider: "Portfolio Knowledge",
      text: j
        ? `**FoodSwifts** focuses on structured relational backend design: ${fs?.summary} Repository: ${fs?.repoUrl}.`
        : `**FoodSwifts** is built with Python & Django around relational food-ordering models and template inheritance — code sits at ${fs?.repoUrl}.`,
    };
  }
  if (q.includes("bazar") || q.includes("dor")) {
    const bd = PROJECTS.find((p) => p.slug === "bazar-dor");
    return {
      provider: "Portfolio Knowledge",
      text: j
        ? `**Bazar-Dor** pairs responsive React components with an Express API for structured grocery catalog and discount flows: ${bd?.repoUrl}.`
        : `**Bazar-Dor** delivers a clean grocery retail workflow across React, Express, and Tailwind CSS — source is at ${bd?.repoUrl}.`,
    };
  }
  if (q.includes("workstation") || q.includes("monitor") || q.includes("telemetry")) {
    const wm = PROJECTS.find((p) => p.slug === "workstation-monitor");
    return {
      provider: "Portfolio Knowledge",
      text: j
        ? `**Workstation Monitor** is a low-overhead Windows dashboard built with Python psutil, FastAPI, and PowerShell automation scripts: ${wm?.repoUrl}.`
        : `**Workstation Monitor** streams live CPU, memory, and thermal metrics over a FastAPI backend without bloating host resources (${wm?.repoUrl}).`,
    };
  }

  // Hiring / skills / stack
  if (/(hire|intern|job|recruiter|stand out|full-stack|backend|frontend|skills|stack|\bdb\b|database|architecture)/i.test(q)) {
    return {
      provider: "Portfolio Knowledge",
      text: j
        ? `${PROFILE.name} builds end-to-end TypeScript and Python systems across **Next.js 16**, **React 19**, **Express 5**, and **Django**, backed by **Neon PostgreSQL (Drizzle ORM)** and **MongoDB**. Key proof points include live payment + RBAC apps (**KrishiHaat**, **FixMate**) and a web-plus-Electron productivity build (**ZenSpace**). Open to internship and junior engineering roles.`
        : `Ifaj doesn't just stop at static landing pages — he ships auth, database schemas, and payment gateways across Next.js 16, Express 5, Django, and Neon Postgres. Live builds like **KrishiHaat**, **ZenSpace**, and **FixMate** let your engineering team test real flows immediately.`,
    };
  }

  // Personality / humor / clever questions
  if (q.includes("successful")) {
    return {
      provider: "Stark Core",
      text: j
        ? "Statistically speaking, sir, your odds rise dramatically the moment you stop asking software to predict the future and start shipping the next commit. Shall we build?"
        : "With consistent daily shipping and zero excuses, yes — luck mostly shows up when disciplined engineering meets timing.",
    };
  }
  if (/\bsmart\b|intelligent|clever/.test(q)) {
    return {
      provider: "Stark Core",
      text: j
        ? "Sufficiently sharp to ask pointed questions, sir — though let us see how your next architecture decision holds up under load."
        : "Oh, definitely sharp. Though some people only feel the urge to check with an AI when they're about to refactor production on a Friday evening!",
    };
  }
  if (/\bjoke\b|funny|laugh|humor|humour/.test(q)) {
    return {
      provider: "Stark Core",
      text: j
        ? "A SQL query walks into a bar, approaches two tables, and asks quietly: 'May I join you?' — Efficient, low-latency humor, sir."
        : "Why do developers prefer dark mode? Because bugs prefer hiding anywhere nobody puts clean error boundaries!",
    };
  }
  if (/^(hi|hello|hey|salam|assalamu|good\s+(morning|evening|afternoon)|yo|sup)\b/i.test(q)) {
    return {
      provider: "Stark Core",
      text: j
        ? "Good evening, sir. Ask me about Nesar's full-stack architectures, request a technical explanation or math calculation, or query the web directly."
        : "Hey there! Want a tour of Ifaj's live projects, a quick breakdown of his backend stack, or a coding puzzle?",
    };
  }

  // Core CS quick reference when offline
  if (/race condition|async|promise/i.test(q)) {
    return {
      provider: "Engineering Reference",
      text: j
        ? "An async race condition happens when overlapping requests resolve out of order so an older response overwrites newer state. Guard against it using `AbortController` to cancel superseded fetches, or track a monotonic request ID and ignore stale promises."
        : "Fastest fix for JS async race conditions: attach an `AbortController` (or a request sequence ID ref) per call, abort the previous request on new input, and discard results whose ID no longer matches the latest request!",
    };
  }
  if (/\bjwt\b|auth|oauth|session/i.test(q)) {
    return {
      provider: "Engineering Reference",
      text: j
        ? "Stateless **JWTs** work well for federated APIs when kept short-lived, whereas server-side **HttpOnly cookie sessions** give instant revocation and clean CSRF control — Nesar uses both patterns cleanly across FixMate (JWT + bcrypt) and KrishiHaat (BetterAuth)."
        : "Rule of thumb: use HttpOnly + SameSite cookies over storing tokens in localStorage whenever XSS matters, keep access tokens short, and validate roles strictly server-side on every route.",
    };
  }

  if (q.includes("baiust") || q.includes("education") || q.includes("gpa") || q.includes("ifaj") || q.includes("who made")) {
    return {
      provider: "Portfolio Knowledge",
      text: j
        ? `${PROFILE.name} is pursuing his ${EDUCATION[0].level} at BAIUST (${EDUCATION[0].period}), following twin GPA 5.00 honors in HSC and SSC. He focuses on full-stack TypeScript, Python/Django APIs, and relational/document database engineering.`
        : `${PROFILE.name} studies CSE at BAIUST (Level 3, Term 2) with GPA 5.00 in both HSC and SSC, and ships production full-stack apps across Next.js, Express, Django, and Neon Postgres.`,
    };
  }

  if (liveContext) {
    return {
      provider: "Live Web Search",
      text: j ? `Verified live data retrieved, sir: ${liveContext}` : `Pulled this straight from live web sources: ${liveContext}`,
    };
  }

  return {
    provider: "Local Assistant Core",
    text: j
      ? "The live cloud language model took too long to respond just now, sir. Ask about KrishiHaat, ZenSpace, FixMate, coding/CS topics, math equations, weather, GitHub search, or Wikipedia summaries and I will handle it directly."
      : "The external LLM timed out briefly on this turn. Try asking again, or ask me about Ifaj's projects, stack, math, live weather/news/GitHub, or code debugging!",
  };
}

export async function GET() {
  const hasAnthropic = Boolean(process.env.ANTHROPIC_API_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  const hasGroq = Boolean(process.env.GROQ_API_KEY);
  const hasElevenLabs = Boolean(
    process.env.ELEVENLABS_API_KEY &&
      (process.env.ELEVENLABS_JARVIS_VOICE_ID || process.env.ELEVENLABS_FRIDAY_VOICE_ID),
  );

  const activeProvider = hasAnthropic
    ? "Anthropic Claude"
    : hasGemini
      ? "Google Gemini"
      : hasOpenAI
        ? "OpenAI GPT-4o"
        : hasGroq
          ? "Groq Llama 3.3"
          : "Live AI + Web";

  return NextResponse.json({
    ok: true,
    frontierLlmConfigured: hasAnthropic || hasGemini || hasOpenAI || hasGroq,
    activeProvider,
    voiceEngine: hasElevenLabs ? "ElevenLabs + Neural Voice" : "Neural UK/IE Voice",
    webToolsReady: true,
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      message?: string;
      speaker?: Speaker;
      history?: HistoryTurn[];
    };
    const message = (body.message ?? "").trim().slice(0, 1200);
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
          ? `Rendering visual schematic for "${imgPrompt}", sir. Holographic output calibrated below.`
          : `Queued "${imgPrompt}" in the image buffer—take a look below.`;
      return NextResponse.json({
        reply,
        speaker,
        provider: "Visual Synthesis Engine",
        imageUrl,
        fallbackImageUrl,
        imagePrompt: imgPrompt,
      });
    }

    const mathResult = evaluateSafeMath(message);
    if (mathResult) {
      const reply =
        speaker === "jarvis"
          ? `Computation complete, sir: ${mathResult}. Shall we move on to something rather more demanding?`
          : `Crunched that cleanly: ${mathResult}. Throw me a tougher problem next.`;
      return NextResponse.json({ reply, speaker, provider: "Deterministic Math Engine" });
    }

    const portfolioOnly =
      /(krishihaat|zenspace|fixmate|foodswifts|bazar|dor|workstation|ifaj|nesar|baiust|hire|intern|stand out|skills|stack)/i.test(
        message,
      ) && message.length < 85;
    const liveContext = portfolioOnly ? null : await gatherLiveWebContext(message);

    const llmResult = await queryBestLLM(message, speaker, history, liveContext);
    if (llmResult) {
      const cleanReply = llmResult.text.replace(/^\[?(?:J\.A\.R\.V\.I\.S\.|F\.R\.I\.D\.A\.Y\.|JARVIS|FRIDAY)\]?:\s*/i, "").trim();
      return NextResponse.json({
        reply: cleanReply,
        speaker,
        provider: llmResult.provider,
        liveContextUsed: Boolean(liveContext),
      });
    }

    const fallback = deterministicContextReply(message, speaker, liveContext, history);
    return NextResponse.json({
      reply: fallback.text,
      speaker,
      provider: fallback.provider,
      liveContextUsed: Boolean(liveContext),
    });
  } catch {
    return NextResponse.json(
      { error: "Neural link disrupted. Please retry." },
      { status: 502 },
    );
  }
}
