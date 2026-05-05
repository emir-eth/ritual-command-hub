export function AmbientBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#05050a]"
      aria-hidden
    >
      <div className="absolute inset-0 bg-[#090914]/80" />
      <div className="absolute inset-0 bg-gradient-to-br from-violet-950/[0.07] via-transparent to-slate-950/40" />
      <div className="absolute -left-[20%] -top-[30%] h-[min(88vw,42rem)] w-[min(88vw,42rem)] rounded-full bg-violet-600/20 blur-[120px] animate-ambient-drift will-change-transform motion-reduce:animate-none" />
      <div className="absolute -bottom-[25%] -right-[15%] h-[min(80vw,34rem)] w-[min(80vw,34rem)] rounded-full bg-violet-800/10 blur-[100px] animate-ambient-drift-slow will-change-transform motion-reduce:animate-none" />
      <div className="absolute inset-0 animate-grid-drift opacity-[0.035] motion-reduce:animate-none">
        <div
          className="h-[120%] w-[120%] -translate-x-[5%] -translate-y-[5%]"
          style={{
            backgroundImage: `linear-gradient(rgba(148, 163, 184, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.2) 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />
      </div>
      <div
        className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}
