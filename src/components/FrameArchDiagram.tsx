export function FrameArchDiagram() {
  return (
    <div
      className="flex h-full w-full flex-col justify-between p-5 sm:p-7"
      style={{ backgroundColor: "var(--bg-subtle)", color: "var(--fg)" }}
    >
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--fg-muted)" }}>
        <span>System Topology · Frame Production</span>
        <span style={{ color: "var(--accent)" }}>4-Tier RBAC</span>
      </div>

      <div className="my-auto grid grid-cols-1 gap-3 py-3 sm:grid-cols-3 sm:items-center">
        {/* Client Layer */}
        <div className="space-y-2.5">
          <div className="border p-3" style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}>
            <p className="font-mono text-[10px] uppercase" style={{ color: "var(--accent)" }}>
              Desktop Client
            </p>
            <p className="mt-0.5 text-xs font-semibold">Electron 34 + React 19</p>
            <p className="mt-0.5 font-mono text-[10px]" style={{ color: "var(--fg-muted)" }}>
              Offline JSON Queue · NSIS
            </p>
          </div>
          <div className="border p-3" style={{ borderColor: "var(--border-strong)", backgroundColor: "var(--bg-elevated)" }}>
            <p className="font-mono text-[10px] uppercase" style={{ color: "var(--accent)" }}>
              Web Console
            </p>
            <p className="mt-0.5 text-xs font-semibold">15-Module Admin UI</p>
            <p className="mt-0.5 font-mono text-[10px]" style={{ color: "var(--fg-muted)" }}>
              Tailwind · Live Telemetry
            </p>
          </div>
        </div>

        {/* Core API */}
        <div className="flex flex-col items-center justify-center">
          <div className="w-full border p-3.5 text-center" style={{ borderColor: "var(--accent)", backgroundColor: "var(--bg-elevated)" }}>
            <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--accent)" }}>
              Central REST API
            </p>
            <p className="mt-1 text-xs font-semibold">Node.js · /api/health</p>
            <p className="mt-1 font-mono text-[10px]" style={{ color: "var(--fg-muted)" }}>
              Dev · Ops · HR · Lead · Emp
            </p>
          </div>
        </div>

        {/* Operations Engine */}
        <div className="space-y-2">
          {[
            { k: "Clock-In & Breaks", v: "Approval Pipeline" },
            { k: "Leave Workflows", v: "HR Scoped Audit" },
            { k: "Scorecards", v: "Monthly Telemetry" },
          ].map((node) => (
            <div
              key={node.k}
              className="flex flex-col gap-0.5 border px-3 py-2"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)" }}
            >
              <span className="text-[11px] font-medium leading-tight">{node.k}</span>
              <span className="font-mono text-[10px] leading-tight" style={{ color: "var(--fg-muted)" }}>
                {node.v}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border-t pt-2.5 font-mono text-[10px]" style={{ borderColor: "var(--border)", color: "var(--fg-muted)" }}>
        <span>21 Seeded Role Accounts</span>
        <span>TypeScript · Electron · REST</span>
      </div>
    </div>
  );
}
