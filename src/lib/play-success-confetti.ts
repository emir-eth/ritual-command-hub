"use client";

import confetti from "canvas-confetti";

export function playSuccessConfetti(): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;

  const colors = ["#a78bfa", "#34d399", "#22d3ee", "#f472b6", "#e4e4e7"];

  confetti({
    particleCount: 88,
    spread: 70,
    origin: { y: 0.72 },
    colors,
    scalar: 0.9,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: 42,
      angle: 55,
      spread: 52,
      origin: { x: 0.08, y: 0.7 },
      colors,
      scalar: 0.85,
    });
  }, 160);

  window.setTimeout(() => {
    confetti({
      particleCount: 42,
      angle: 125,
      spread: 52,
      origin: { x: 0.92, y: 0.7 },
      colors,
      scalar: 0.85,
    });
  }, 300);
}
