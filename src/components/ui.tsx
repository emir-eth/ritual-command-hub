import { type ButtonHTMLAttributes, forwardRef } from "react";

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button(
  { className = "", variant = "primary", disabled, ...props },
  ref
) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/35 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050508] disabled:cursor-not-allowed disabled:opacity-45";
  const styles: Record<NonNullable<BtnProps["variant"]>, string> = {
    primary:
      "bg-gradient-to-r from-ritual-accent to-violet-600 text-white shadow-ritual hover:brightness-110 hover:shadow-[0_0_28px_rgba(124,58,237,0.35)] active:scale-[0.98]",
    secondary:
      "border border-white/10 bg-white/[0.04] text-ritual-bone backdrop-blur-md hover:border-cyan-400/25 hover:bg-white/[0.07] hover:shadow-neon-cyan",
    ghost:
      "text-ritual-mist hover:bg-white/[0.04] hover:text-ritual-bone hover:shadow-[inset_0_0_0_1px_rgba(167,139,250,0.15)]",
    danger:
      "border border-red-900/60 bg-red-950/40 text-red-200 hover:bg-red-950/60",
  };
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      className={`${base} ${styles[variant]} ${className}`}
      {...props}
    />
  );
});

export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`glass-panel glass-panel-hover p-6 ${className}`}>{children}</div>
  );
}

export function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md border border-ritual-border bg-ritual-surface px-2 py-0.5 text-xs text-ritual-mist">
      {children}
    </span>
  );
}
