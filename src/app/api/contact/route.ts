import { NextResponse } from "next/server";
import { PROFILE } from "@/data/portfolio";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  const hasRelay = Boolean(process.env.RESEND_API_KEY || process.env.WEB3FORMS_ACCESS_KEY);
  return NextResponse.json({
    ok: true,
    mode: hasRelay ? "direct-relay" : "mailto-fallback",
    recipient: PROFILE.email,
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      message?: string;
      _hp?: string;
    };

    // Silently accept honeypot traps without alerting spam bots
    if (body._hp && body._hp.trim().length > 0) {
      return NextResponse.json({ ok: true, mode: "filtered" });
    }

    const name = (body.name ?? "").trim().slice(0, 80);
    const email = (body.email ?? "").trim().slice(0, 120);
    const message = (body.message ?? "").trim().slice(0, 2000);

    if (name.length < 2) {
      return NextResponse.json({ error: "Please enter your name (at least 2 characters)." }, { status: 400 });
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (message.length < 10) {
      return NextResponse.json({ error: "Please enter a brief message (at least 10 characters)." }, { status: 400 });
    }

    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Portfolio Inquiry <onboarding@resend.dev>",
          to: [PROFILE.email],
          reply_to: email,
          subject: `Portfolio inquiry from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (res.ok) {
        return NextResponse.json({ ok: true, mode: "resend" });
      }
    }

    const web3FormsKey = process.env.WEB3FORMS_ACCESS_KEY;
    if (web3FormsKey) {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: web3FormsKey,
          name,
          email,
          subject: `Portfolio inquiry from ${name}`,
          message,
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (res.ok) {
        return NextResponse.json({ ok: true, mode: "web3forms" });
      }
    }

    // Honest fallback when no server email key is configured in Vercel Env
    const mailtoSubject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const mailtoBody = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
    const mailtoUrl = `mailto:${PROFILE.email}?subject=${mailtoSubject}&body=${mailtoBody}`;

    return NextResponse.json({
      ok: true,
      mode: "mailto-fallback",
      mailtoUrl,
      recipient: PROFILE.email,
    });
  } catch {
    return NextResponse.json({ error: "Could not process inquiry right now." }, { status: 500 });
  }
}
