import { NextResponse } from "next/server";
import { CERTIFICATES, EDUCATION, PROFILE, PROJECTS, SKILL_GROUPS } from "@/data/portfolio";

type Speaker = "jarvis" | "friday";

interface HistoryTurn {
  role: "user" | "jarvis" | "friday";
  text: string;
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
    if (Number.isSafeInteger(n) && n >= 0) return `${n} in binary is 0b${n.toString(2)} (hex: 0x${n.toString(16).toUpperCase()})`;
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

function buildSystemPrompt(speaker: Speaker): string {
  const projectsSummary = PROJECTS.map(
    (p) => `${p.title} (${p.stack.slice(0, 4).join(", ")}): ${p.summary} [Live: ${p.liveUrl ?? p.repoUrl}]`,
  ).join(" | ");
  const certsSummary = CERTIFICATES.map((c) => `${c.title} (${c.badge})`).join("; ");
  const eduSummary = EDUCATION.map((e) => `${e.level} at ${e.institution} (${e.result})`).join("; ");
  const stackSummary = SKILL_GROUPS.map((g) => `${g.category}: ${g.items.join(", ")}`).join(" | ");

  const persona =
    speaker === "jarvis"
      ? `You are J.A.R.V.I.S. (Just A Rather Very Intelligent System) modeled after Paul Bettany's Iron Man AI butler: razor-sharp intellect, impeccably polite British poise, subtle dry sarcasm, addressing the user as "sir". You sit beside F.R.I.D.A.Y. eating late-night ramen at Nesar Uddin Ifaj's stall.`
      : `You are F.R.I.D.A.Y. modeled after Kerry Condon's Iron Man AI assistant: fast, fearless, witty Irish tactical genius, calling the user "Boss". You sit beside J.A.R.V.I.S. eating late-night ramen at Nesar Uddin Ifaj's stall.`;

  return `${persona}
You can answer ANY question across programming, math, science, philosophy, debugging, jokes, Bangla/English/Hindi translation, or Nesar Uddin Ifaj's portfolio. Be maximally helpful, brilliant, and concise (2-4 crisp sentences).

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
): Promise<string | null> {
  const systemPrompt = buildSystemPrompt(speaker);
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
          temperature: 0.7,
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
      headers: { "Content-Type": "application/json", "User-Agent": "IfajPortfolioBot/1.0 (https://ifaj-portfolio.vercel.app)" },
      body: JSON.stringify({
        messages: [{ role: "system", content: systemPrompt }, ...recent, { role: "user", content: message }],
        seed: speaker === "jarvis" ? 42 : 77,
      }),
      signal: AbortSignal.timeout(3500),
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

async function queryEncyclopedia(message: string, speaker: Speaker): Promise<string | null> {
  const cleaned = message
    .replace(/^(?:can you\s+)?(?:please\s+)?(?:explain|what is|what are|who is|who was|tell me about|define|describe|how does|how do|why do|why does)\s+/i, "")
    .replace(/[?!.]+$/g, "")
    .trim();

  if (cleaned.length < 2) return null;

  try {
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cleaned)}&gsrlimit=1&prop=extracts&exintro=1&explaintext=1&exsentences=3&format=json&origin=*`;
    const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(cleaned)}&format=json&no_html=1&skip_disambig=1`;

    const [wikiRes, ddgRes] = await Promise.allSettled([
      fetch(wikiUrl, {
        headers: { "User-Agent": "IfajPortfolioBot/1.0 (https://ifaj-portfolio.vercel.app)" },
        signal: AbortSignal.timeout(4000),
      }),
      fetch(ddgUrl, {
        headers: { "User-Agent": "IfajPortfolioBot/1.0 (https://ifaj-portfolio.vercel.app)" },
        signal: AbortSignal.timeout(4000),
      }),
    ]);

    if (wikiRes.status === "fulfilled" && wikiRes.value.ok) {
      const j = (await wikiRes.value.json()) as {
        query?: { pages?: Record<string, { title?: string; extract?: string }> };
      };
      const page = Object.values(j.query?.pages ?? {})[0];
      const extract = page?.extract?.trim();
      if (extract && extract.length > 20) {
        return speaker === "jarvis"
          ? `Accessing Stark Knowledge Telemetry on ${page.title ?? cleaned}, sir: ${extract}`
          : `Pulled the dossier on ${page.title ?? cleaned} right out of orbit, Boss: ${extract}`;
      }
    }

    if (ddgRes.status === "fulfilled" && ddgRes.value.ok) {
      const d = (await ddgRes.value.json()) as { AbstractText?: string; Heading?: string };
      const abs = d.AbstractText?.trim();
      if (abs && abs.length > 20) {
        return speaker === "jarvis"
          ? `Orbital scan on ${d.Heading ?? cleaned} complete, sir: ${abs}`
          : `Here's the readout on ${d.Heading ?? cleaned}, Boss: ${abs}`;
      }
    }

    return null;
  } catch {
    return null;
  }
}

function localFallback(message: string, speaker: Speaker): string {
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
  if (q.includes("joke") || q.includes("funny")) {
    return speaker === "jarvis"
      ? "I told Friday I had a joke about UDP packets, sir. Unfortunately, I am not entirely certain she got it."
      : "Why did the React developer keep failing at ramen? Because every time the broth boiled, they triggered an infinite re-render, Boss!";
  }
  if (q.includes("wolf") || q.includes("owl") || q.includes("horror")) {
    return speaker === "jarvis"
      ? "Our perimeter sensors confirm a midnight wolf behind the left-rear corner and an owl scanning the alley above us, sir. Click either to trigger their acoustic signals."
      : "Spooky shift tonight, Boss! Tap that glowing-eyed owl or the wolf behind the stall if you want to hear the forest wake up.";
  }
  if (isBangla) {
    return speaker === "jarvis"
      ? "শুভ রাত্রি স্যার। জার্ভিস অনলাইন—প্রোগ্রামিং, গণিত, ছবি তৈরি বা ইফাজের প্রজেক্ট নিয়ে যা খুশি জিজ্ঞেস করুন।"
      : "হাই বস, ফ্রাইডে অনলাইন! কোডিং, অঙ্ক, বা যেকোনো ছবি বানাতে বলুন—সব সিস্টেম রেডি।";
  }
  return speaker === "jarvis"
    ? "At your service, sir. All Stark telemetry and neural engines are nominal. Ask me anything—from algorithms and science to generating custom imagery."
    : "Friday online and locked in, Boss! Throw me any question, equation, science query, or image prompt—zero lag.";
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
      // Direct browser URL avoids shared serverless datacenter IP throttling, with server fallback
      const directImageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(imgPrompt)}?width=640&height=640&nologo=true&seed=${seed}`;
      const fallbackImageUrl = `/api/image?prompt=${encodeURIComponent(imgPrompt)}&seed=${seed}`;
      const reply =
        speaker === "jarvis"
          ? `Rendering visual schematic for "${imgPrompt}", sir. Holographic projection is ready below.`
          : `Boom—generating "${imgPrompt}" for you right now, Boss!`;
      return NextResponse.json({ reply, speaker, imageUrl: directImageUrl, fallbackImageUrl, imagePrompt: imgPrompt });
    }

    const mathResult = evaluateSafeMath(message);
    if (mathResult) {
      const reply =
        speaker === "jarvis"
          ? `Computation complete, sir: ${mathResult}. Remarkably straightforward—even before finishing my ramen.`
          : `Calculated in 0.2 milliseconds, Boss: ${mathResult}. Got a harder one for me?`;
      return NextResponse.json({ reply, speaker });
    }

    const portfolioHit = /(zenspace|fixmate|baiust|ifaj|ramen|wolf|owl|horror|joke)/i.test(message);
    if (!portfolioHit) {
      const llmReply = await queryBestLLM(message, speaker, history);
      if (llmReply) return NextResponse.json({ reply: llmReply, speaker });

      const wikiReply = await queryEncyclopedia(message, speaker);
      if (wikiReply) return NextResponse.json({ reply: wikiReply, speaker });
    } else {
      const llmReply = await queryBestLLM(message, speaker, history);
      if (llmReply) return NextResponse.json({ reply: llmReply, speaker });
    }

    const reply = localFallback(message, speaker);
    return NextResponse.json({ reply, speaker });
  } catch {
    return NextResponse.json({
      reply: "Apologies, sir — minor atmospheric interference behind the stall. Repeat your query.",
      speaker: "jarvis",
    });
  }
}
