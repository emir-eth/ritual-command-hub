"use client";

import { useEffect } from "react";
import { txUrl } from "@/lib/chain";
import { playSuccessConfetti } from "@/lib/play-success-confetti";

export function TxSuccessNote({
  hash,
  label,
  celebrate = true,
}: {
  hash: `0x${string}`;
  label: string;
  celebrate?: boolean;
}) {
  useEffect(() => {
    if (celebrate) playSuccessConfetti();
  }, [celebrate, hash]);

  return (
    <p className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-950/20 px-3 py-2.5 text-[13px] leading-relaxed text-emerald-100/95">
      <strong className="text-emerald-50/95">{label}</strong> — transaction submitted.{" "}
      <a
        className="font-mono text-[12px] text-cyan-300 underline decoration-cyan-500/40 underline-offset-2 hover:text-cyan-200"
        href={txUrl(hash)}
        target="_blank"
        rel="noreferrer"
      >
        View on explorer →
      </a>
    </p>
  );
}
