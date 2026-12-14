import { NextResponse } from "next/server";
import { CERTIFICATES, EDUCATION, PROFILE, PROJECTS } from "@/data/portfolio";

type Speaker = "jarvis" | "friday";

function solveSimpleMath(input: string): string | null {
  const cleaned = input.replace(/[^0-9+\-*/().\s]/g, "").trim();
  if (!cleaned || !/[0-9]/.test(cleaned) || !/[+\-*/]/.test(cleaned)) return null;
  if (cleaned.length > 48) return null;

  // Safe shunting-yard evaluation for +, -, *, /, parentheses
  try {
    const tokens = cleaned.match(/\d+(?:\.\d+)?|[+\-*/()]/g);
    if (!tokens) return null;
    const ops: string[] = [];
    const vals: number[] = [];
    const prec = (op: string) => (op === "+" || op === "-" ? 1 : op === "*" || op === "/" ? 2 : 0);
    const apply = () => {
      const op = ops.pop();
      const b = vals.pop();
      const a = vals.pop();
      if (op === undefined || a === undefined || b === undefined) throw new Error("bad");
      if (op === "+") vals.push(a + b);
      else if (op === "-") vals.push(a - b);
      else if (op === "*") vals.push(a * b);
      else if (op === "/") {
        if (b === 0) throw new Error("zero");
        vals.push(a / b);
      }
    };

    for (const tok of tokens) {
      if (/^\d/.test(tok)) {
        vals.push(Number(tok));
      } else if (tok === "(") {
        ops.push(tok);
      } else if (tok === ")") {
        while (ops.length && ops[ops.length - 1] !== "(") apply();
        if (ops.pop() !== "(") return null;
      } else {
        while (ops.length && prec(ops[ops.length - 1]) >= prec(tok)) apply();
        ops.push(tok);
      }
    }
    while (ops.length) apply();
    if (vals.length !== 1 || !Number.isFinite(vals[0])) return null;
    return `${cleaned} = ${Number(vals[0].toFixed(4))}`;
  } catch {
    return null;
  }
}

function localReply(message: string, speaker: Speaker): string {
  const q = message.toLowerCase();
  const isBangla = /[\u0980-\u09FF]/.test(message) || /\b(kmn|kemon|ki|bolo|tumi|amar|valo|ramen|khaba|bhai)\b/i.test(q);

  const mathResult = solveSimpleMath(message);
  if (mathResult) {
    return speaker === "jarvis"
      ? `Between bites of tonkotsu ramen — ${mathResult}.`
      : `Quick mental math while holding my chopsticks: ${mathResult}!`;
  }

  if (q.includes("zenspace")) {
    const z = PROJECTS.find((p) => p.slug === "zenspace");
    return `${z?.title}: ${z?.summary} Live at ${z?.liveUrl}.`;
  }

  if (q.includes("fixmate")) {
    const f = PROJECTS.find((p) => p.slug === "fixmate");
    return `${f?.title}: ${f?.summary} Live at ${f?.liveUrl}.`;
  }

  if (q.includes("project") || q.includes("work") || q.includes("build") || q.includes("repo")) {
    const names = PROJECTS.slice(0, 4)
      .map((p) => `${p.title} (${p.stack.slice(0, 2).join(", ")})`)
      .join(", ");
    return speaker === "jarvis"
      ? `Ifaj's top shipped builds include ${names} — click any soda bottle on the vending machine to inspect them!`
      : `My favorites from Ifaj's shelf are ${names}. Check out the neon vending machine right next to our counter!`;
  }

  if (q.includes("education") || q.includes("baiust") || q.includes("study") || q.includes("gpa") || q.includes("school")) {
    return `${EDUCATION[0].level} at BAIUST (${EDUCATION[0].period}), plus GPA 5.00 in both HSC and SSC in Cumilla.`;
  }

  if (q.includes("cert") || q.includes("marathon") || q.includes("run") || q.includes("race") || q.includes("iupc")) {
    return `Ifaj completed the ${CERTIFICATES[0].title} (${CERTIFICATES[0].badge}), ${CERTIFICATES[1].title}, volunteered for BAIUST IUPC 2025, and led Team Vemom Squad in Prompt Engineering.`;
  }

  if (q.includes("contact") || q.includes("email") || q.includes("phone") || q.includes("hire") || q.includes("cv")) {
    return `You can reach ${PROFILE.name} at ${PROFILE.email} or ${PROFILE.phones[0]}, or open his printable resume at /cv.`;
  }

  if (q.includes("ramen") || q.includes("eat") || q.includes("food") || q.includes("hungry")) {
    return speaker === "jarvis"
      ? "This miso broth at Ifaj's stall is top-tier. Ask Friday if she wants an extra egg — or ask us about Ifaj's projects!"
      : "Hands off my extra ajitama egg, Jarvis! Anyway, I'm Friday — happy to walk you through Ifaj's code while this bowl is still hot.";
  }

  if (isBangla) {
    return speaker === "jarvis"
      ? "হাই! আমি জারভিস, আর পাশে ফ্রাইডে বসে র‍্যামেন খাচ্ছে। ইফাজের ZenSpace প্রজেক্ট, BAIUST CSE পড়াশোনা, বা ম্যারাথন সার্টিফিকেট—যেকোনো কিছু জিজ্ঞেস করতে পারেন!"
      : "হ্যালো! আমি ফ্রাইডে। র‍্যামেন খেতে খেতে ইফাজের সব প্রজেক্ট, স্কিল আর কন্টাক্ট বলে দিতে পারি—কী জানতে চান বলুন!";
  }

  return speaker === "jarvis"
    ? "Hey! I'm Jarvis — sitting here with Friday enjoying hot ramen at Ifaj's stall. Ask about ZenSpace, FixMate, his BAIUST CSE journey, or try a quick math question!"
    : "Hi, I'm Friday! Jarvis and I hang out at Ifaj's counter. Ask me about his full-stack tech stack, marathon finishes, or how to contact him!";
}

async function tryGemini(message: string, speaker: Speaker): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const systemPrompt =
    speaker === "jarvis"
      ? `You are Jarvis, a friendly anime boy sitting at a cozy 3D ramen shop counter eating ramen beside Friday (an anime girl). You represent ${PROFILE.name}'s developer portfolio (${PROFILE.tagline}). Reply concisely in 1-3 natural sentences matching the user's language (English or Bangla). Mention real facts only: BAIUST CSE 3-2, ZenSpace, FixMate, Dev Stack Builder, Fit-Log, 10KM & 7.5K marathons, email ${PROFILE.email}.`
      : `You are Friday, a sharp, cheerful anime girl sitting at a cozy 3D ramen shop counter eating ramen beside Jarvis (an anime boy). You represent ${PROFILE.name}'s developer portfolio (${PROFILE.tagline}). Reply concisely in 1-3 natural sentences matching the user's language (English or Bangla). Mention real facts only: BAIUST CSE 3-2, ZenSpace, FixMate, Dev Stack Builder, Fit-Log, 10KM & 7.5K marathons, email ${PROFILE.email}.`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: message }] }],
          generationConfig: { temperature: 0.65, maxOutputTokens: 160 },
        }),
        signal: AbortSignal.timeout(3500),
      },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { message?: string; speaker?: Speaker };
    const message = (body.message ?? "").trim().slice(0, 400);
    const speaker: Speaker = body.speaker === "friday" ? "friday" : "jarvis";
    if (!message) {
      return NextResponse.json({ error: "Message required" }, { status: 400 });
    }

    const reply = (await tryGemini(message, speaker)) ?? localReply(message, speaker);
    return NextResponse.json({ reply, speaker });
  } catch {
    return NextResponse.json({ reply: "Sorry, lost my train of thought while eating ramen!", speaker: "jarvis" });
  }
}
