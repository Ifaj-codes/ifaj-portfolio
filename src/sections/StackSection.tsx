import { SKILL_GROUPS } from "@/data/portfolio";

export function StackSection() {
  return (
    <section id="stack" className="border-t py-14 sm:py-16" style={{ borderColor: "var(--border)" }}>
      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>
          Technical Stack
        </p>
        <h2 className="mt-2 font-serif text-3xl leading-tight tracking-tight sm:text-4xl">
          Languages, frameworks &amp; infrastructure used in production.
        </h2>
      </div>

      {/* Crisp Unix-manual specification table */}
      <div className="mt-8 divide-y border-y" style={{ borderColor: "var(--border)" }}>
        {SKILL_GROUPS.map((group) => (
          <div
            key={group.category}
            className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline"
            style={{ borderColor: "var(--border)" }}
          >
            <p className="font-mono text-xs font-semibold uppercase tracking-wider sm:col-span-4" style={{ color: "var(--ink)" }}>
              {group.category}
            </p>
            <p className="text-sm leading-relaxed sm:col-span-8" style={{ color: "var(--muted)" }}>
              {group.items.join("  ·  ")}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
