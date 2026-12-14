import { Code2, Database, Layers, Monitor } from "lucide-react";
import { SERVICES } from "@/data/portfolio";

const ICONS = [Layers, Code2, Database, Monitor];
const HIGHLIGHTS = ["var(--accent)", "var(--accent-2)", "var(--accent-3)", "var(--accent)"];

export function ServicesSection() {
  return (
    <section id="services" className="py-12 sm:py-16">
      <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
        03 // Capabilities
      </p>
      <h2 className="section-heading mt-2 font-semibold">
        Four areas I work in.{" "}
        <span className="font-normal" style={{ color: "var(--muted)" }}>
          From schema planning to responsive frontend delivery.
        </span>
      </h2>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SERVICES.map((service, index) => {
          const Icon = ICONS[index % ICONS.length];
          const markColor = HIGHLIGHTS[index % HIGHLIGHTS.length];
          return (
            <div
              key={service.id}
              className="group rounded-xl border p-6 transition-transform duration-200 hover:-translate-y-0.5"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              <div className="flex items-center justify-between">
                <div
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border"
                  style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                >
                  <Icon className="h-4 w-4" style={{ color: markColor }} />
                </div>
                <span className="font-mono text-[11px]" style={{ color: "var(--muted)" }}>
                  0{index + 1}
                </span>
              </div>

              <h3 className="mt-4 text-base font-semibold">
                <span
                  className="ink-underline"
                  style={{ "--mark-color": markColor } as React.CSSProperties}
                >
                  {service.title}
                </span>
              </h3>

              {/* Tamal Sen style subtle code-tag guide border */}
              <div
                className="mt-3 border-l-2 pl-3 text-sm leading-relaxed"
                style={{ borderColor: "var(--border-strong)", color: "var(--muted)" }}
              >
                {service.description}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
