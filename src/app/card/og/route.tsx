import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import { OG_ICON_DISCORD, OG_ICON_X } from "@/lib/og-brand-icons";
import { parseShareCardSearchParams, type ShareCardStats } from "@/lib/share-card-params";

export const runtime = "nodejs";

const MAX_OG_REQUEST_URL_CHARS = 4096;

/** Satori: every <div> with 2+ child nodes needs display:flex or display:none. Avoid JSX whitespace between siblings. */

function statBox(label: string, value: number, key: string) {
  return (
    <div
      key={key}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#12121f",
        borderRadius: 14,
        padding: "10px 14px",
        minWidth: 76,
        border: "1px solid rgba(148,163,184,0.12)",
      }}
    >
      <div style={{ display: "flex", fontSize: 11, fontWeight: 600, color: "#64748b", letterSpacing: 1.2 }}>{label}</div>
      <div
        style={{
          display: "flex",
          fontSize: 26,
          fontWeight: 700,
          color: "#f1f5f9",
          marginTop: 4,
        }}
      >
        {value}
      </div>
    </div>
  );
}

function statsRow(s: ShareCardStats) {
  return (
    <div style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
      {statBox("GM", s.gm, "gm")}
      {statBox("GN", s.gn, "gn")}
      {statBox("WEN", s.wen, "wen")}
      {statBox("gRIT", s.gr, "gr")}
      {statBox("GB", s.gb, "gb")}
      {statBox("AI", s.ai, "ai")}
      {statBox("DEP", s.dp, "dp")}
    </div>
  );
}

export async function GET(request: Request) {
  try {
    if (request.url.length > MAX_OG_REQUEST_URL_CHARS) {
      return new Response("Request URI too long", {
        status: 414,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
    const { searchParams } = new URL(request.url);
    const p = parseShareCardSearchParams(Object.fromEntries(searchParams.entries()));

    const hasIdentity = Boolean(p.x || p.dc);
    const walletLine =
      p.wallet && p.wallet.length === 42 ? `${p.wallet.slice(0, 6)}…${p.wallet.slice(-4)}` : "";
    const tagLine = p.tag.length > 140 ? `${p.tag.slice(0, 137)}…` : p.tag;
    const stats = p.stats;
    const showStats = stats !== null;

    const identityCards: ReactNode[] = [];
    if (p.x) {
      identityCards.push(
        <div
          key="x"
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 18,
            backgroundColor: "#0c0c14",
            borderRadius: 22,
            padding: "20px 26px",
            border: "1px solid rgba(248,250,252,0.08)",
            minWidth: 380,
          }}
        >
          <div
            style={{
              display: "flex",
              width: 56,
              height: 56,
              flexShrink: 0,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img src={OG_ICON_X} width={52} height={52} alt="" />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              justifyContent: "center",
            }}
          >
            <div style={{ display: "flex", fontSize: 12, fontWeight: 600, color: "#64748b", letterSpacing: 1.8 }}>X</div>
            <div style={{ display: "flex", fontSize: 38, fontWeight: 700, color: "#f8fafc", marginTop: 6 }}>{`@${p.x}`}</div>
          </div>
        </div>,
      );
    }
    if (p.dc) {
      identityCards.push(
        <div
          key="dc"
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 18,
            backgroundColor: "#0c0c14",
            borderRadius: 22,
            padding: "20px 26px",
            border: "1px solid rgba(88,101,242,0.35)",
            minWidth: 380,
          }}
        >
          <div
            style={{
              display: "flex",
              width: 56,
              height: 56,
              flexShrink: 0,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img src={OG_ICON_DISCORD} width={52} height={52} alt="" />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              justifyContent: "center",
            }}
          >
            <div style={{ display: "flex", fontSize: 12, fontWeight: 600, color: "#64748b", letterSpacing: 1.8 }}>DISCORD</div>
            <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#e0e7ff", marginTop: 6 }}>{p.dc}</div>
          </div>
        </div>,
      );
    }

    const middleChildren: ReactNode[] = [];
    middleChildren.push(
      <div key="idrow" style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", gap: 18 }}>
        {identityCards}
      </div>,
    );
    if (tagLine) {
      middleChildren.push(
        <div
          key="tag"
          style={{
            display: "flex",
            fontSize: 26,
            color: "#cbd5e1",
            lineHeight: 1.4,
            maxWidth: 1080,
            fontWeight: 500,
          }}
        >
          {tagLine}
        </div>,
      );
    }
    if (walletLine) {
      middleChildren.push(
        <div key="wa" style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 10 }}>
          <div style={{ display: "flex", fontSize: 14, fontWeight: 600, color: "#64748b", letterSpacing: 1.4 }}>WALLET</div>
          <div style={{ display: "flex", fontSize: 24, color: "#94a3b8", fontFamily: "monospace" }}>{walletLine}</div>
        </div>,
      );
    }
    if (!hasIdentity && !walletLine && !p.tag) {
      middleChildren.push(
        <div key="hint" style={{ display: "flex", fontSize: 26, color: "#64748b", maxWidth: 900, lineHeight: 1.45 }}>
          Add your X and Discord handles and an optional tagline to personalize this card.
        </div>,
      );
    }

    return new ImageResponse(
      (
        <div
          style={{
            width: 1200,
            height: 630,
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#05050c",
            padding: 36,
            fontFamily: "system-ui, sans-serif",
            color: "#e2e8f0",
          }}
        >
          <div style={{ display: "flex", flexDirection: "row", height: 4, width: "100%", marginBottom: 4 }}>
            <div style={{ display: "flex", flex: 1, height: 4, backgroundColor: "#34d399" }} />
            <div style={{ display: "flex", flex: 1, height: 4, backgroundColor: "#a78bfa" }} />
            <div style={{ display: "flex", flex: 1, height: 4, backgroundColor: "#22d3ee" }} />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "flex-start",
              justifyContent: "space-between",
              marginTop: 4,
            }}
          >
            <div style={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
              <div
                style={{
                  display: "flex",
                  width: 6,
                  height: 72,
                  marginRight: 22,
                  borderRadius: 4,
                  backgroundColor: "#4ade80",
                }}
              />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", fontSize: 13, fontWeight: 600, color: "#64748b", letterSpacing: 2.4 }}>
                  RITUAL TESTNET
                </div>
                <div style={{ display: "flex", fontSize: 46, fontWeight: 800, color: "#f8fafc", marginTop: 6, letterSpacing: -1.5 }}>
                  {hasIdentity ? "Share Card" : "Command Hub"}
                </div>
                <div style={{ display: "flex", fontSize: 18, color: "#64748b", marginTop: 6 }}>
                  Chain 1979 - on-chain activity
                </div>
              </div>
            </div>
            {showStats && stats ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  backgroundColor: "#0f0f18",
                  borderRadius: 20,
                  padding: "20px 28px",
                  border: "1px solid rgba(167,139,250,0.25)",
                }}
              >
                <div style={{ display: "flex", fontSize: 13, fontWeight: 600, color: "#94a3b8", letterSpacing: 1.4 }}>HUB SCORE</div>
                <div style={{ display: "flex", fontSize: 58, fontWeight: 800, color: "#c4b5fd", marginTop: 4, letterSpacing: -3 }}>
                  {stats.rs}
                </div>
              </div>
            ) : null}
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              justifyContent: "center",
              marginTop: 12,
              gap: 18,
            }}
          >
            {middleChildren}
          </div>
          {showStats && stats ? (
            <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
              <div style={{ display: "flex", fontSize: 12, fontWeight: 600, color: "#64748b", letterSpacing: 2, marginBottom: 4 }}>
                HUB ACTIVITY (THIS WINDOW)
              </div>
              {statsRow(stats)}
            </div>
          ) : null}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 20,
              paddingTop: 16,
              borderTop: "1px solid rgba(148,163,184,0.12)",
            }}
          >
            <div style={{ display: "flex", fontSize: 17, color: "#475569", fontWeight: 600 }}>Ritual Command Hub</div>
            <div style={{ display: "flex", fontSize: 17, color: "#94a3b8", fontWeight: 600 }}>gRitual</div>
          </div>
        </div>
      ),
      { width: 1200, height: 630 },
    );
  } catch (e) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[/card/og]", e);
    }
    const body =
      process.env.NODE_ENV === "production"
        ? "Image unavailable"
        : "OG render failed (see server logs in development)";
    return new Response(body, { status: 500, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
}
