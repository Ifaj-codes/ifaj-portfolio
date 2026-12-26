"use client";

import { useState } from "react";
import { Check, ExternalLink, Loader2, Send } from "lucide-react";

interface ContactFormProps {
  compact?: boolean;
}

export function ContactForm({ compact = false }: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "mailto" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [mailtoUrl, setMailtoUrl] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;

    setStatus("sending");
    setFeedback("");
    setMailtoUrl(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, _hp: honeypot }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        mode?: string;
        mailtoUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? "Failed to send message.");
      }

      if (data.mode === "mailto-fallback" && data.mailtoUrl) {
        setMailtoUrl(data.mailtoUrl);
        setStatus("mailto");
        setFeedback("Email draft ready — click below to send via your mail app, or configure RESEND_API_KEY in Vercel for 1-click server dispatch.");
        setName("");
        setEmail("");
        setMessage("");
      } else {
        setStatus("sent");
        setFeedback("Message delivered directly to Nesar Uddin Ifaj.");
        setName("");
        setEmail("");
        setMessage("");
      }
    } catch (err) {
      setStatus("error");
      setFeedback(err instanceof Error ? err.message : "Could not send message.");
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className={compact ? "space-y-3 rounded-xl border p-4" : "mt-8 space-y-4 rounded-2xl border p-6 sm:p-7"}
      style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-widest" style={{ color: "var(--accent)" }}>
          Direct Message
        </p>
        <span className="font-mono text-[10.5px]" style={{ color: "var(--muted)" }}>
          Usually replies within 24h
        </span>
      </div>

      {/* Honeypot trap */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-xs">
          <span className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
            Your Name
          </span>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sarah Rahman"
            className="min-h-11 w-full rounded-lg border px-3 text-sm focus:outline-none"
            style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)", color: "var(--ink)" }}
          />
        </label>

        <label className="block space-y-1 text-xs">
          <span className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
            Email Address
          </span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="min-h-11 w-full rounded-lg border px-3 text-sm focus:outline-none"
            style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)", color: "var(--ink)" }}
          />
        </label>
      </div>

      <label className="block space-y-1 text-xs">
        <span className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: "var(--muted)" }}>
          Message
        </span>
        <textarea
          required
          minLength={10}
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell me about the role, project scope, or collaboration..."
          className="w-full rounded-lg border p-3 text-sm focus:outline-none"
          style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)", color: "var(--ink)" }}
        />
      </label>

      {feedback && (
        <div
          role={status === "error" ? "alert" : "status"}
          className="rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: status === "error" ? "#f43f5e" : "var(--accent)",
            color: "var(--ink)",
          }}
        >
          <p>{feedback}</p>
          {mailtoUrl && (
            <a
              href={mailtoUrl}
              className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold underline"
              style={{ color: "var(--accent)" }}
            >
              Open Pre-filled Email Draft <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}

      <div className="flex items-center justify-end">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-5 text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{ backgroundColor: "var(--ink)", color: "var(--bg)" }}
        >
          {status === "sending" ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Sending...
            </>
          ) : status === "sent" ? (
            <>
              <Check className="h-3.5 w-3.5" /> Sent
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" /> Send Message
            </>
          )}
        </button>
      </div>
    </form>
  );
}
