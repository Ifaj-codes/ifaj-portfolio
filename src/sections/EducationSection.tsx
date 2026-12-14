import { EDUCATION } from "@/data/portfolio";

export function EducationSection() {
  return (
    <section id="education" className="border-t py-12 sm:py-16" style={{ borderColor: "var(--border)" }}>
      <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
        Education
      </p>
      <h2 className="section-heading mt-2 font-semibold">
        Academic background.{" "}
        <span className="font-normal" style={{ color: "var(--muted)" }}>
          Undergraduate engineering at BAIUST and board results.
        </span>
      </h2>

      <div
        className="mt-8 divide-y rounded-xl border"
        style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
      >
        {EDUCATION.map((item) => (
          <div
            key={item.level}
            className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-[140px_1fr_auto] sm:items-center sm:gap-6"
            style={{ borderColor: "var(--border)" }}
          >
            <span className="font-mono text-xs" style={{ color: "var(--muted)" }}>
              {item.period}
            </span>
            <div>
              <h3 className="text-sm font-semibold">{item.level}</h3>
              <p className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
                {item.institution} · {item.detail}
              </p>
            </div>
            <span
              className="self-start rounded-md border px-2.5 py-1 font-mono text-xs font-medium sm:self-center"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", color: "var(--accent)" }}
            >
              {item.result}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
