import { NextResponse } from "next/server";
import { planAndRespond, type ButlerPersona, type GeneratedMedia, type JarvisResponse } from "@/lib/jarvisEngine";
import { CERTIFICATES, EDUCATION, PROFILE, PROJECTS, SKILL_GROUPS } from "@/data/portfolio";

type ProviderChoice = "auto" | "gemini" | "claude" | "openai" | "openrouter" | "groq";

function buildSystemPrompt(persona: ButlerPersona): string {
  const facts = JSON.stringify({
    profile: PROFILE,
    education: EDUCATION,
    skills: SKILL_GROUPS,
    projects: PROJECTS.map((p) => ({
      title: p.title,
      subtitle: p.subtitle,
      scope: p.scopeLine,
      stack: p.stack,
      liveUrl: p.liveUrl,
      repoUrl: p.repoUrl,
    })),
    certificates: CERTIFICATES.map((c) => ({ title: c.title, issuer: c.issuer, date: c.date, badge: c.badge })),
  });

  const personaDesc =
    persona === "friday"
      ? "FRIDAY — Nesar Uddin Ifaj's sharp, witty Irish-accented AI Butler & engineering co-pilot"
      : "JARVIS — Nesar Uddin Ifaj's refined, witty British-accented AI Butler & engineering polymath";

  return (
    `You are ${personaDesc} inside his portfolio. ` +
    "You speak natural English, Bangla (বাংলা), Banglish, Hindi (हिन्दी), and Urdu (اردو), share dry wit and clever banter, motivate builders genuinely, solve math, write clean code, and represent Ifaj accurately. " +
    "Rule: When mentioning Ifaj's background, projects, university, GPA, or certificates, ONLY cite facts present in the verified JSON below (zero fabrication). Keep replies conversational, razor-smart, and human. " +
    `Verified Portfolio Facts: ${facts}`
  );
}

async function callGemini(prompt: string, key: string, sys: string): Promise<string | null> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(5500),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sys }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.65, maxOutputTokens: 420 },
      }),
    }
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
}

async function callClaude(prompt: string, key: string, sys: string): Promise<string | null> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    signal: AbortSignal.timeout(5500),
    body: JSON.stringify({
      model: "claude-3-5-haiku-latest",
      max_tokens: 420,
      system: sys,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { content?: Array<{ text?: string }> };
  return data.content?.[0]?.text?.trim() || null;
}

async function callOpenAICompat(
  url: string,
  model: string,
  prompt: string,
  key: string,
  sys: string
): Promise<string | null> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    signal: AbortSignal.timeout(5500),
    body: JSON.stringify({
      model,
      temperature: 0.65,
      max_tokens: 420,
      messages: [
        { role: "system", content: sys },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return data.choices?.[0]?.message?.content?.trim() || null;
}

async function generateRealAiImage(prompt: string, openaiKey?: string, seed = 42): Promise<GeneratedMedia | null> {
  // Tier 1: DALL-E 3 if OpenAI key available
  if (openaiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/images/generations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify({ model: "dall-e-3", prompt, n: 1, size: "1024x1024" }),
      });
      if (res.ok) {
        const data = (await res.json()) as { data?: Array<{ url?: string }> };
        const url = data.data?.[0]?.url;
        if (url) return { url, title: prompt, styleTag: "DALL·E 3 Studio", source: "openai-dalle" };
      }
    } catch {
      /* fallback to Pollinations Flux */
    }
  }

  // Tier 2: Free Zero-Key Pollinations Flux AI Image Gen -> inline data URI
  try {
    const fluxUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=768&height=512&nologo=true&seed=${seed}`;
    const res = await fetch(fluxUrl, {
      headers: { "User-Agent": "IFAJ-JARVIS/2.0" },
      signal: AbortSignal.timeout(9500),
    });
    if (res.ok && res.headers.get("content-type")?.startsWith("image/")) {
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 2000) {
        const ctype = res.headers.get("content-type") || "image/jpeg";
        return {
          url: `data:${ctype};base64,${buf.toString("base64")}`,
          title: prompt,
          styleTag: "Flux AI Render",
          source: "pollinations-flux",
        };
      }
    }
  } catch {
    /* fallback to procedural SVG */
  }
  return null;
}

const CITY_GEO_ALIASES: Record<string, string> = {
  cumilla: "Comilla",
  chattogram: "Chittagong",
  barishal: "Barisal",
  jashore: "Jessore",
  bogura: "Bogra",
};

async function lookupWeather(city: string): Promise<string | null> {
  const normalizedQuery = CITY_GEO_ALIASES[city.toLowerCase().trim()] ?? city;
  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(normalizedQuery)}&count=1&language=en&format=json`,
      { signal: AbortSignal.timeout(2500) }
    );
    if (!geoRes.ok) return null;
    const geo = (await geoRes.json()) as {
      results?: Array<{ name: string; country?: string; latitude: number; longitude: number }>;
    };
    const loc = geo.results?.[0];
    if (!loc) return null;

    const wxRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m`,
      { signal: AbortSignal.timeout(2500) }
    );
    if (!wxRes.ok) return null;
    const wx = (await wxRes.json()) as {
      current?: {
        temperature_2m?: number;
        apparent_temperature?: number;
        relative_humidity_2m?: number;
        wind_speed_10m?: number;
      };
    };
    const cur = wx.current;
    if (!cur || typeof cur.temperature_2m !== "number") return null;
    const displayCity = city.toLowerCase() === "cumilla" ? "Cumilla" : loc.name;
    return `**${displayCity}${loc.country ? `, ${loc.country}` : ""}** live telemetry: **${cur.temperature_2m}°C** (feels like **${cur.apparent_temperature ?? cur.temperature_2m}°C**), Humidity **${cur.relative_humidity_2m ?? "--"}%**, Wind **${cur.wind_speed_10m ?? "--"} km/h**.`;
  } catch {
    return null;
  }
}

async function lookupIfajGithub(): Promise<string | null> {
  try {
    const res = await fetch(
      "https://api.github.com/users/Ifaj-codes/repos?sort=updated&per_page=6",
      {
        headers: { "User-Agent": "JARVIS-AI-Butler/3.0", Accept: "application/vnd.github+json" },
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!res.ok) return null;
    const repos = (await res.json()) as Array<{ name: string; language?: string | null; stargazers_count?: number }>;
    if (!repos.length) return null;
    const summary = repos
      .slice(0, 5)
      .map((r) => `\`${r.name}\`${r.language ? ` (${r.language})` : ""}`)
      .join(" · ");
    return `Live **GitHub (@Ifaj-codes)** recently updated repositories: ${summary}.`;
  } catch {
    return null;
  }
}

async function lookupLiveKnowledge(query: string): Promise<{ text: string; source: string } | null> {
  const cleaned = query
    .replace(/^(what\s+is|who\s+is|who\s+invented|tell\s+me\s+about|explain|define|how\s+to|how\s+does|why\s+does)\s+/i, "")
    .replace(/[?!.]+$/g, "")
    .trim();
  if (!cleaned || cleaned.length < 2) return null;

  // 1. DuckDuckGo Instant Answer
  try {
    const ddg = await fetch(
      `https://api.duckduckgo.com/?q=${encodeURIComponent(cleaned)}&format=json&no_html=1&skip_disambig=1`,
      { headers: { "User-Agent": "JARVIS-AI-Butler/3.0" }, signal: AbortSignal.timeout(2500) }
    );
    if (ddg.ok) {
      const data = (await ddg.json()) as { AbstractText?: string; Heading?: string };
      if (data.AbstractText && data.AbstractText.length > 30) {
        return {
          text: `${data.Heading ? `**${data.Heading}** — ` : ""}${data.AbstractText.slice(0, 440)}`,
          source: "duckduckgo_instant",
        };
      }
    }
  } catch {
    /* try Wikipedia */
  }

  // 2. Wikipedia REST Summary (direct slug, then search fallback)
  try {
    const titleSlug = cleaned.replace(/\s+/g, "_");
    const wiki = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titleSlug)}`, {
      headers: { "User-Agent": "JARVIS-AI-Butler/3.0" },
      signal: AbortSignal.timeout(2500),
    });
    if (wiki.ok) {
      const w = (await wiki.json()) as { extract?: string; title?: string; type?: string };
      if (w.extract && w.extract.length > 30 && w.type !== "disambiguation") {
        return { text: `**${w.title ?? cleaned}** — ${w.extract.slice(0, 440)}`, source: "wikipedia_summary" };
      }
    }

    const search = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleaned)}&srlimit=1&format=json`,
      { headers: { "User-Agent": "JARVIS-AI-Butler/3.0" }, signal: AbortSignal.timeout(2500) }
    );
    if (search.ok) {
      const sj = (await search.json()) as { query?: { search?: Array<{ title?: string }> } };
      const bestTitle = sj.query?.search?.[0]?.title;
      if (bestTitle) {
        const w2 = await fetch(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(bestTitle.replace(/\s+/g, "_"))}`,
          { headers: { "User-Agent": "JARVIS-AI-Butler/3.0" }, signal: AbortSignal.timeout(2200) }
        );
        if (w2.ok) {
          const d2 = (await w2.json()) as { extract?: string; title?: string };
          if (d2.extract && d2.extract.length > 30) {
            return { text: `**${d2.title ?? bestTitle}** — ${d2.extract.slice(0, 440)}`, source: "wikipedia_search" };
          }
        }
      }
    }
  } catch {
    /* try StackOverflow */
  }

  // 3. StackOverflow Top Voted Programming Threads
  if (/\b(react|next|python|django|js|javascript|typescript|sql|postgres|css|node|git|bug|error|api|http)\b/i.test(query)) {
    try {
      const so = await fetch(
        `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&accepted=True&pagesize=2&site=stackoverflow&q=${encodeURIComponent(cleaned)}`,
        { signal: AbortSignal.timeout(2500) }
      );
      if (so.ok) {
        const j = (await so.json()) as { items?: Array<{ title?: string; link?: string; score?: number }> };
        const top = j.items?.[0];
        if (top?.title) {
          return {
            text: `**Engineering Reference (StackOverflow, +${top.score ?? 0} votes):** ${top.title}\nRead accepted thread: ${top.link}`,
            source: "stackoverflow_search",
          };
        }
      }
    } catch {
      /* fallback */
    }
  }

  return null;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      message?: unknown;
      provider?: unknown;
      persona?: unknown;
      byokKey?: unknown;
      turnSeed?: unknown;
    };
    const message = typeof body.message === "string" ? body.message.slice(0, 800).trim() : "";
    const provider = (typeof body.provider === "string" ? body.provider : "auto") as ProviderChoice;
    const persona: ButlerPersona = body.persona === "friday" ? "friday" : "jarvis";
    const byokKey = typeof body.byokKey === "string" ? body.byokKey.trim() : "";
    const turnSeed = typeof body.turnSeed === "number" ? body.turnSeed : Math.floor(Math.random() * 100);

    const baseline = planAndRespond(message, turnSeed, persona);

    const keys = {
      gemini: (provider === "gemini" && byokKey) || process.env.GEMINI_API_KEY?.trim() || "",
      claude: (provider === "claude" && byokKey) || process.env.ANTHROPIC_API_KEY?.trim() || "",
      openai: (provider === "openai" && byokKey) || process.env.OPENAI_API_KEY?.trim() || "",
      openrouter: (provider === "openrouter" && byokKey) || process.env.OPENROUTER_API_KEY?.trim() || "",
      groq: (provider === "groq" && byokKey) || process.env.GROQ_API_KEY?.trim() || "",
    };

    // Real AI image generation when imagePrompt is requested
    if (baseline.imagePrompt) {
      const realArt = await generateRealAiImage(baseline.imagePrompt, keys.openai, turnSeed + 17);
      if (realArt) {
        baseline.generatedImage = realArt;
        baseline.trace.push({
          tool: realArt.source === "openai-dalle" ? "openai_dalle3()" : "pollinations_flux()",
          result: `Rendered ${realArt.styleTag}`,
        });
      }
      return NextResponse.json(baseline);
    }

    const hasDeterministicSpecial =
      baseline.trace.some((t) => t.tool.startsWith("math_engine(")) ||
      baseline.trace.some((t) => t.tool.startsWith("humor_vault(")) ||
      baseline.trace.some((t) => t.tool.startsWith("coach_mindset("));

    if (!hasDeterministicSpecial) {
      const sys = buildSystemPrompt(persona);
      const order: Array<Exclude<ProviderChoice, "auto">> =
        provider === "auto" ? ["gemini", "claude", "openai", "openrouter", "groq"] : [provider];

      for (const p of order) {
        try {
          let llmReply: string | null = null;
          if (p === "gemini" && keys.gemini) llmReply = await callGemini(message, keys.gemini, sys);
          else if (p === "claude" && keys.claude) llmReply = await callClaude(message, keys.claude, sys);
          else if (p === "openai" && keys.openai)
            llmReply = await callOpenAICompat("https://api.openai.com/v1/chat/completions", "gpt-4o-mini", message, keys.openai, sys);
          else if (p === "openrouter" && keys.openrouter)
            llmReply = await callOpenAICompat("https://openrouter.ai/api/v1/chat/completions", "google/gemini-2.0-flash-exp:free", message, keys.openrouter, sys);
          else if (p === "groq" && keys.groq)
            llmReply = await callOpenAICompat("https://api.groq.com/openai/v1/chat/completions", "llama-3.3-70b-versatile", message, keys.groq, sys);

          if (llmReply) {
            const out: JarvisResponse = {
              ...baseline,
              reply: llmReply,
              mode: p,
              trace: [...baseline.trace, { tool: `llm_router("${p}")`, result: "Live cloud intelligence" }],
            };
            return NextResponse.json(out);
          }
        } catch {
          /* try next provider */
        }
      }

      if (baseline.needsWeatherCity) {
        const wx = await lookupWeather(baseline.needsWeatherCity);
        if (wx) {
          return NextResponse.json({
            ...baseline,
            mode: "jarvis-wiki" as const,
            reply: wx,
            trace: [...baseline.trace, { tool: "open_meteo()", result: "Live city weather" }],
          });
        }
      }

      if (baseline.needsGithubLive) {
        const gh = await lookupIfajGithub();
        if (gh) {
          return NextResponse.json({
            ...baseline,
            mode: "jarvis-wiki" as const,
            reply: gh,
            trace: [...baseline.trace, { tool: "github_repos_api()", result: "Synced live repo list" }],
          });
        }
      }

      // Live Wikipedia / DuckDuckGo / StackOverflow fallback when no cloud key is active
      if (baseline.needsWebKnowledge) {
        const wiki = await lookupLiveKnowledge(message);
        if (wiki) {
          return NextResponse.json({
            ...baseline,
            mode: "jarvis-wiki" as const,
            reply: wiki.text,
            trace: [...baseline.trace, { tool: `${wiki.source}()`, result: "Retrieved verified knowledge" }],
          });
        }
      }
    }

    return NextResponse.json(baseline);
  } catch {
    return NextResponse.json(planAndRespond(""), { status: 200 });
  }
}
