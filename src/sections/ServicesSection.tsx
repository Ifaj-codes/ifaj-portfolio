import { SERVICES } from "@/data/portfolio";

const ARCHITECTURE_NOTES = [
  {
    topic: "Relational vs Document Trade-offs",
    detail:
      "ZenSpace stores user-scoped tasks, calendar events, and notes in a 4-table Neon PostgreSQL schema for strict relational integrity; KrishiHaat uses Mongoose/MongoDB when batch payloads and agricultural schemas evolve quickly.",
  },
  {
    topic: "Zero-Exposure Session Proxy",
    detail:
      "Instead of trusting client-stored secrets across origins, KrishiHaat routes BetterAuth and Bearer JWT exchanges through Next.js Route Handlers with explicit server-side role guards.",
  },
  {
    topic: "Offline Queues & Hybrid Fallbacks",
    detail:
      "Frame Production persists desktop workstation logs into a local JSON queue before sync, while Stark AI combines live web/Gemini inference with deterministic local verification.",
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="border-t py-14 sm:py-16" style={{ borderColor: "var(--border)" }}>
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>
          Engineering Practice
        </p>
        <h2 className="mt-2 font-serif text-3xl leading-tight tracking-tight sm:text-4xl">
          First-principles architecture across database, API, and interface.
        </h2>
      </div>

      {/* Open editorial ledger — zero nested card chrome */}
      <div className="mt-8 divide-y border-y" style={{ borderColor: "var(--border)" }}>
        {SERVICES.map((service, index) => (
          <div
            key={service.id}
            className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline"
            style={{ borderColor: "var(--border)" }}
          >
            <span className="font-mono text-xs sm:col-span-1" style={{ color: "var(--accent)" }}>
              0{index + 1}
            </span>
            <h3 className="text-base font-semibold tracking-tight sm:col-span-4">{service.title}</h3>
            <p className="text-sm leading-relaxed sm:col-span-7" style={{ color: "var(--muted)" }}>
              {service.description}
            </p>
          </div>
        ))}
      </div>

      {/* Systems Thinking / Architecture Trade-off Notes */}
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {ARCHITECTURE_NOTES.map((note) => (
          <div
            key={note.topic}
            className="border-l-2 pl-4"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <p className="font-mono text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--ink)" }}>
              {note.topic}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
              {note.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
