import type { ReactNode } from "react";

type PageShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function PageShell({ eyebrow, title, description, children }: PageShellProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <header className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#0c0e18]/95 via-[#090914]/90 to-[#05050a]/95 px-5 py-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)] backdrop-blur-sm md:px-6 md:py-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-violet-300/85">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-100 md:text-3xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-400 md:text-base">
          {description}
        </p>
      </header>
      <div className="space-y-6">{children}</div>
    </div>
  );
}
