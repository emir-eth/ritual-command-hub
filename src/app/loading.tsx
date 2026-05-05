export default function Loading() {
  return (
    <div className="flex min-h-[45vh] w-full flex-col items-center justify-center gap-4 px-4">
      <div
        className="h-0.5 w-28 max-w-[40%] rounded-full bg-gradient-to-r from-transparent via-violet-400/50 to-transparent motion-reduce:animate-none animate-pulse"
        aria-hidden
      />
      <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-slate-600">Loading</p>
    </div>
  );
}
