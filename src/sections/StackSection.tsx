import { SKILL_GROUPS } from "@/data/portfolio";

export function StackSection() {
  return (
    <section id="stack" className="border-t py-12 sm:py-16" style={{ borderColor: "var(--border)" }}>
      <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
        05 // Engineering Stack
      </p>
      <h2 className="section-heading mt-2 font-semibold">
        Languages and frameworks.{" "}
        <span className="font-normal" style={{ color: "var(--muted)" }}>
          Tools used regularly in coursework and production apps.
        </span>
      </h2>

      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        {SKILL_GROUPS.map((group) => (
          <div
            key={group.category}
            className="card-elevated rounded-2xl border p-6"
            style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
          >
            <p className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--muted)" }}>
              {group.category}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {group.items.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border px-3 py-1 text-xs font-medium"
                  style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
