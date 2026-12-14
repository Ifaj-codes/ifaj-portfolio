import { Code2, Database, Layers, Monitor } from "lucide-react";
import { SERVICES } from "@/data/portfolio";

const ICONS = [Layers, Code2, Database, Monitor];

export function ServicesSection() {
  return (
    <section id="services" className="py-12 sm:py-16">
      <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--accent)" }}>
        Capabilities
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
          return (
            <div
              key={service.id}
              className="rounded-xl border p-6 transition-colors"
              style={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
            >
              <div
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border"
                style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
              >
                <Icon className="h-4 w-4" style={{ color: "var(--accent)" }} />
              </div>
              <h3 className="mt-4 text-base font-semibold">{service.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                {service.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
