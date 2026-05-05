import type { Metadata } from "next";
import { Suspense } from "react";
import { CardPageClient } from "./CardPageClient";
import { getSiteBaseUrl } from "@/lib/site-url";
import { buildShareCardOgQuery, parseShareCardSearchParams } from "@/lib/share-card-params";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const p = parseShareCardSearchParams(sp);
  const base = getSiteBaseUrl();
  const imageUrl = `${base}/card/og${buildShareCardOgQuery(p)}`;
  const title =
    p.x || p.dc
      ? `Share Card · ${p.x ? `@${p.x}` : ""}${p.x && p.dc ? " · " : ""}${p.dc || ""}`.trim()
      : "Share Card · Ritual Command Hub";

  return {
    title,
    description: "Shareable Ritual testnet Share Card — X, Discord, optional line, and link preview image.",
    openGraph: {
      title: "Ritual Share Card",
      description: "Ritual testnet (chain 1979)",
      type: "website",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: "Ritual Share Card" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Ritual Share Card",
      description: "Ritual testnet (chain 1979)",
      images: [imageUrl],
    },
  };
}

export default function CardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-24 text-center font-mono text-[12px] text-slate-500">Loading…</div>
      }
    >
      <CardPageClient />
    </Suspense>
  );
}
