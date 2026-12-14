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
      ? `Computation complete, sir. ${mathResult} — though I do recommend keeping an eye on your ramen temperature.`
      : `Calculated in under a millisecond, Boss: ${mathResult}. Anything else on telemetry?`;
  }

  if (q.includes("zenspace")) {
    const z = PROJECTS.find((p) => p.slug === "zenspace");
    return speaker === "jarvis"
      ? `Accessing ZenSpace telemetry, sir: ${z?.summary} Deployed at ${z?.liveUrl}.`
      : `Pulling up ZenSpace for you, Boss! ${z?.summary} You can inspect it live or open the fridge for its full breakdown.`;
  }

  if (q.includes("fixmate")) {
    const f = PROJECTS.find((p) => p.slug === "fixmate");
    return speaker === "jarvis"
      ? `FixMate schematics loaded, sir. ${f?.summary} Operating smoothly at ${f?.liveUrl}.`
      : `FixMate's running hot, Boss — ${f?.summary} Click its drink in the fridge to view the 2D architecture sheet.`;
  }

  if (q.includes("project") || q.includes("work") || q.includes("build") || q.includes("repo")) {
    const names = PROJECTS.slice(0, 4)
      .map((p) => `${p.title} (${p.stack.slice(0, 2).join(", ")})`)
      .join(", ");
    return speaker === "jarvis"
      ? `Mr. Ifaj's primary deployments include ${names}. Shall I open the refrigerated beverage archive on your right, sir?`
      : `Top builds on Deck, Boss: ${names}. Tap the drink fridge beside us to inspect any project and jump straight to its 2D sheet!`;
  }

  if (q.includes("education") || q.includes("baiust") || q.includes("study") || q.includes("gpa") || q.includes("school")) {
    return speaker === "jarvis"
      ? `Academic records confirm ${EDUCATION[0].level} at BAIUST (${EDUCATION[0].period}), preceded by GPA 5.00 honors in both HSC and SSC in Cumilla.`
      : `All verified, Boss: ${EDUCATION[0].level} at BAIUST (${EDUCATION[0].period}), with straight GPA 5.00 in HSC and SSC from Cumilla.`;
  }

  if (q.includes("cert") || q.includes("marathon") || q.includes("run") || q.includes("race") || q.includes("iupc")) {
    return speaker === "jarvis"
      ? `Endurance telemetry shows the ${CERTIFICATES[0].title} (${CERTIFICATES[0].badge}) and ${CERTIFICATES[1].title}, alongside BAIUST IUPC 2025 coordination.`
      : `Stamina checks out, Boss: ${CERTIFICATES[0].title}, ${CERTIFICATES[1].title}, IUPC volunteering, and Team Vemom Squad leadership!`;
  }

  if (q.includes("contact") || q.includes("email") || q.includes("phone") || q.includes("hire") || q.includes("cv")) {
    return speaker === "jarvis"
      ? `Direct communication channels for ${PROFILE.name} are open at ${PROFILE.email} and ${PROFILE.phones[0]}, with full credentials on /cv.`
      : `You can ping ${PROFILE.name} directly at ${PROFILE.email} or ${PROFILE.phones[0]}, Boss — or grab the printable CV anytime.`;
  }

  if (q.includes("ramen") || q.includes("eat") || q.includes("food") || q.includes("hungry")) {
    return speaker === "jarvis"
      ? "Broth thermal integrity is optimal, sir. Even an AI butler appreciates slow-simmered tonkotsu before inspecting production code."
      : "Best ramen spot in the sector, Boss! Zero 404s, extra egg, and a high-voltage satellite dish guarding the rooftop.";
  }

  if (isBangla) {
    return speaker === "jarvis"
      ? "শুভ সন্ধ্যা স্যার, আমি জার্ভিস। ইফাজের ZenSpace, FixMate, BAIUST CSE বা ম্যারাথন রেকর্ড—যেকোনো সিস্টেম ডেটা চাইলে জিজ্ঞেস করুন।"
      : "হাই বস, আমি ফ্রাইডে! র‍্যামেন খেতে খেতেই ইফাজের সব প্রজেক্ট, টেক স্ট্যাক আর কন্টাক্ট বলে দিতে পারি—কী ওপেন করব বলুন?";
  }

  return speaker === "jarvis"
    ? "At your service, sir. I am J.A.R.V.I.S., monitoring Mr. Ifaj's shop alongside Friday. Ask about ZenSpace, FixMate, his BAIUST systems, or open the drink fridge for full breakdowns."
    : "Friday online, Boss! All stall systems and rooftop telemetry are green. Ask me anything about Ifaj's builds or test a quick calculation.";
}

async function tryGemini(message: string, speaker: Speaker): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const systemPrompt =
    speaker === "jarvis"
      ? `You are J.A.R.V.I.S. (Paul Bettany's calm, dry-witted British AI butler style from Iron Man), dining on ramen beside F.R.I.D.A.Y. and representing ${PROFILE.name}'s portfolio (${PROFILE.tagline}). Address the user politely ("sir") with subtle dry humor and concise technical precision in 1-3 sentences matching English or Bangla. Real facts only: BAIUST CSE 3-2, ZenSpace, FixMate, Dev Stack Builder, Fit-Log, 10KM & 7.5K marathons, email ${PROFILE.email}.`
      : `You are F.R.I.D.A.Y. (Kerry Condon's sharp, witty Irish AI assistant style from Iron Man), dining on ramen beside J.A.R.V.I.S. and representing ${PROFILE.name}'s portfolio (${PROFILE.tagline}). Call the user "Boss" naturally and reply concisely in 1-3 sentences matching English or Bangla. Real facts only: BAIUST CSE 3-2, ZenSpace, FixMate, Dev Stack Builder, Fit-Log, 10KM & 7.5K marathons, email ${PROFILE.email}.`;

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
