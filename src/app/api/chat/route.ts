import { NextResponse } from "next/server";
import { CERTIFICATES, EDUCATION, PROFILE, PROJECTS, SKILL_GROUPS } from "@/data/portfolio";

type Speaker = "jarvis" | "friday";

interface HistoryTurn {
  role: "user" | "jarvis" | "friday";
  text: string;
}

function evaluateSafeMath(rawInput: string): string | null {
  const input = rawInput.trim();
  // Quick linear algebra solver: ax + b = c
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

  // Only allow safe arithmetic characters and explicit Math.* calls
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
    /^(?:image|picture|draw|paint)\s*[:,-]?\s+(.+)$/i,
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
You can answer ANY question across programming, math, science, philosophy, debugging, jokes, Bangla/English/Hindi translation, or Nesar Uddin Ifaj's portfolio. Be maximally helpful, brilliant, and concise (2-5 crisp sentences unless user asks for detailed code). Keep your Iron Man AI attitude sharp and memorable.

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

  // Tier 1: Optional Gemini key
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

  // Tier 2: Optional OpenAI or Groq key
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

  // Tier 3: Keyless open LLM endpoint so general reasoning works out of the box
  try {
    const res = await fetch("https://text.pollinations.ai/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [{ role: "system", content: systemPrompt }, ...recent, { role: "user", content: message }],
        model: "openai",
        seed: speaker === "jarvis" ? 42 : 77,
      }),
      signal: AbortSignal.timeout(9500),
    });
    if (res.ok) {
      const out = (await res.text()).trim();
      if (out && out.length > 2 && !out.startsWith("<!DOCTYPE")) {
        return out.slice(0, 900);
      }
    }
  } catch {
    // fall through
  }

  return null;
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
  if (isBangla) {
    return speaker === "jarvis"
      ? "শুভ রাত্রি স্যার। জার্ভিস অনলাইন—প্রোগ্রামিং, গণিত, ছবি তৈরি বা ইফাজের প্রজেক্ট নিয়ে যা খুশি জিজ্ঞেস করুন।"
      : "হাই বস, ফ্রাইডে অনলাইন! কোডিং, অঙ্ক, বা যেকোনো ছবি বানাতে বলুন—সব সিস্টেম রেডি।";
  }
  return speaker === "jarvis"
    ? "At your service, sir. All Stark telemetry and neural engines are nominal. Ask me anything—from quantum algorithms and code debugging to generating custom imagery."
    : "Friday online and locked in, Boss! Throw me any question, equation, coding challenge, or image prompt—zero lag.";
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

    // Check explicit image generation request first
    const imgPrompt = detectImagePrompt(message);
    if (imgPrompt) {
      const seed = Math.floor(Math.random() * 99999);
      const imageUrl = `/api/image?prompt=${encodeURIComponent(imgPrompt)}&seed=${seed}`;
      const reply =
        speaker === "jarvis"
          ? `Rendering visual schematic for "${imgPrompt}", sir. Holographic projection is ready below.`
          : `Boom—generating "${imgPrompt}" for you right now, Boss!`;
      return NextResponse.json({ reply, speaker, imageUrl, imagePrompt: imgPrompt });
    }

    // Exact verified math computation before LLM
    const mathResult = evaluateSafeMath(message);
    if (mathResult) {
      const reply =
        speaker === "jarvis"
          ? `Computation complete, sir: ${mathResult}. Remarkably straightforward—even before finishing my ramen.`
          : `Calculated in 0.2 milliseconds, Boss: ${mathResult}. Got a harder one for me?`;
      return NextResponse.json({ reply, speaker });
    }

    const llmReply = await queryBestLLM(message, speaker, history);
    const reply = llmReply ?? localFallback(message, speaker);
    return NextResponse.json({ reply, speaker });
  } catch {
    return NextResponse.json({
      reply: "Apologies, sir — minor atmospheric interference behind the stall. Repeat your query.",
      speaker: "jarvis",
    });
  }
}
