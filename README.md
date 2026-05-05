# Ritual Command Hub

Next.js frontend for **Ritual testnet** (chain ID **1979**): browser extension wallet (EIP-1193), on-chain **GM/GN**, **Wen/gRitual**, **guestbook**, **factory deploy**, **AI action log**, **activity feed** (decoded logs plus browser-stored txs), **analytics**, **hub score**, **read-only contract inspector**, and **profile** (local tx list). Solidity contracts live under `contracts/`; Hardhat deploys them to Ritual and prints `NEXT_PUBLIC_*` lines for your env file.

| | URL |
|---|-----|
| RPC | https://rpc.ritualfoundation.org |
| Explorer | https://explorer.ritualfoundation.org |
| Faucet | https://faucet.ritualfoundation.org |
| Docs | https://docs.ritualfoundation.org |

---

## Requirements

- **Node.js 20+**
- **RITUAL** on chain 1979 for writes (faucet above)
- **Browser extension wallet** (e.g. MetaMask) via the injected EIP-1193 provider only — no QR or mobile relay layer in this app

---

## Stack

| Layer | Choice |
|-------|--------|
| App | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS |
| Chain | wagmi 2, viem, TanStack Query |
| Contracts | Hardhat, Solidity 0.8.x, `@nomicfoundation/hardhat-toolbox` |

---

## Quick start

From a checkout of this repository:

```bash
npm install
cp .env.example .env.local
```

Fill `.env.local` (see [Environment variables](#environment-variables)). For on-chain writes you need deployed contract addresses; use [Deploy contracts](#deploy-contracts) or your own deployments.

```bash
npm run dev
# http://localhost:3000

npm run build && npm start   # production
```

`NEXT_PUBLIC_*` values are inlined at **build** time. After changing them, restart `next dev` or rebuild for production.

---

## Environment variables

Single file at repo root: **`.env.local`** (gitignored). Next.js loads it automatically. Hardhat also reads it via `hardhat.config.ts` (with `.env` optional).

| Variable | Used for |
|----------|----------|
| `NEXT_PUBLIC_RITUAL_GM_ADDRESS` | `/gm`, activity, inspector |
| `NEXT_PUBLIC_RITUAL_GM_FROM_BLOCK` | Optional **decimal** block number: GM/GN network totals count logs from this block through head (e.g. RitualGM deployment). If unset, totals use the same **~350k** lookback as Activity (scanning from genesis in the browser is impractical). |
| `NEXT_PUBLIC_RITUAL_WEN_ADDRESS` | `/wen`, activity, inspector |
| `NEXT_PUBLIC_RITUAL_GUESTBOOK_ADDRESS` | `/guestbook`, activity, inspector |
| `NEXT_PUBLIC_SIMPLE_FACTORY_ADDRESS` | `/deploy`, activity, inspector |
| `NEXT_PUBLIC_RITUAL_AI_ACTION_LOG_ADDRESS` | `/ai`, activity, inspector |
| `NEXT_PUBLIC_APP_URL` | Site metadata + **absolute Open Graph image URLs** for `/card` (set to your real `https://…` origin in production) |
| `DEPLOYER_PRIVATE_KEY` | Hardhat deployer only (never commit) |
| `RITUAL_RPC_URL` | Hardhat network RPC (default Ritual RPC in config) |

---

## How contract addresses reach the browser

1. **Build**: Next embeds `NEXT_PUBLIC_*` from the environment that runs `next build`.
2. **Runtime**: `src/app/layout.tsx` injects a small script (`window.__RITUAL_PUBLIC_ENV__`) so the client sees the same map as the server during SSR/hydration.
3. **Reads**: `src/lib/contracts.ts` resolves addresses on each access (via `getContracts()` / `CONTRACTS` proxy), preferring `window.__RITUAL_PUBLIC_ENV__` in the browser when present.

If an address is missing, the matching page shows a short “not available on this site” notice instead of failing silently.

---

## Deploy contracts

From project root (with `DEPLOYER_PRIVATE_KEY` and `RITUAL_RPC_URL` in `.env.local`):

```bash
npm run compile
npm run deploy:ritual
```

The script deploys **RitualGM**, **RitualWen**, **RitualGuestbook**, **SimpleTemplateFactory**, **RitualAIActionLog** and prints five `NEXT_PUBLIC_*` lines. Paste them into `.env.local` and restart the dev server or rebuild.

Deploy **only RitualWen** (leave other addresses unchanged):

```bash
npm run deploy:ritual-wen
```

Update `NEXT_PUBLIC_RITUAL_WEN_ADDRESS` from the script output.

---

## NPM scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Next dev server |
| `npm run build` | Production build |
| `npm run start` | Serve `.next` after build |
| `npm run lint` | ESLint |
| `npm run compile` | `hardhat compile` |
| `npm run deploy:ritual` | Deploy all hub contracts to Ritual network |
| `npm run deploy:ritual-wen` | Deploy RitualWen only |

---

## Routes and behavior

| Path | Behavior |
|------|----------|
| `/` | Dashboard: status card, wallet, shortcuts, activity slice, GM/GN + Wen network totals, AI log count, inspector shortcut |
| `/gm` | `sendGM` / `sendGN` on `RitualGM`; per-wallet + network-wide totals (event log counts); gas estimate |
| `/wen` | `sendWen` / `sendGRitual` on `RitualWen`; gas estimate |
| `/guestbook` | `writeMessage` (length cap in contract); gas estimate debounced on message text |
| `/deploy` | `deploySimple(label)` on factory → new `SimpleOwned`; gas estimate debounced on label |
| `/deployments` | Factory `ContractDeployed` events for the **connected wallet** (same chunked ~350k block lookback as Activity); links to Explorer, Inspector, Deploy |
| `/ai` | `logAIAction(actionType, prompt, result)`; optional pasted result or local placeholder string; gas estimate debounced |
| `/inspector` | Paste address, pick contract type, read-only view calls |
| `/card` | **Share Card**: X / Discord / optional line (+ optional wallet on image). Query string drives `generateMetadata` and dynamic OG image at `GET /card/og` |
| `/hub-score` | Hub score, badges, and leaderboard from chain rows in the same window (`/reputation` redirects here) |
| `/activity` | Decoded hub events + local tx rows for this browser/wallet |
| `/analytics` | Wen/gRitual + guestbook + AI from **contract view calls** (fast). GM/GN network totals from **chunked `getLogs`** over the hub range (default **~350k** blocks like Activity; optional `NEXT_PUBLIC_RITUAL_GM_FROM_BLOCK`). Deploy count and breakdown bars are **scan-window only** |
| `/profile` | Connected wallet + txs recorded in `localStorage` when signed through this app |

**External links** (sidebar): Docs, Faucet, Explorer (new tab).

**Footer**: creator link to X profile (`src/components/shell/AppFooter.tsx`).

---

## Activity, analytics, hub score

- **Window**: Last **350,000** blocks from current head (`HUB_GETLOGS_LOOKBACK_BLOCKS` in `src/lib/chain.ts`), fetched in **20,000**-block chunks (`HUB_GETLOGS_CHUNK_BLOCKS`, `getHubLogsChunked` in `src/lib/hub-getlogs.ts`). At ~350ms blocks that is roughly **~34 hours** of history per refresh; public RPCs may rate-limit — reduce lookback or chunk size if needed. Activity, Hub Score, and the **breakdown** section on Analytics use this window only.
- **Analytics top row**: `totalWen` / `totalGRitual`, `messageCount`, `actionCount` via **`eth_call`**. GM/GN via **`eth_getLogs`** in spans under the RPC cap (`src/lib/hub-getlogs.ts`, `src/hooks/use-gm-gn-network-totals.ts`): same default lower bound as Activity unless `NEXT_PUBLIC_RITUAL_GM_FROM_BLOCK` is set — aligns with `/gm` and dashboard GM/GN cards.
- **Leaderboard cache** (`src/lib/activity-leaderboard-cache.ts`): last aggregated per-address counts from the activity feed are stored in **`localStorage`** (`ritual-hub:leader-users:v1:<chainId>`) so Analytics “Top users” and Hub Score “Leaderboard” can show the last good ranks if a refresh returns no rows; Activity merge still updates the snapshot when chain data exists.
- **Contracts scanned**: Any address set in `CONTRACTS` for GM, Wen, Guestbook, Factory, AI log.
- **Decoded events** (examples): `GMSent`, `GNSent`, `WenSent`, `GRitualSent`, `MessageWritten`, `ContractDeployed`, `AIActionLogged`. Union decode ABI: `src/lib/abis.ts` (`activityDecodeAbi`).
- **Local rows**: `TxHistoryProvider` (`src/context/tx-history.tsx`) stores `{hash, label}` per wallet in `localStorage`; activity merges these with chain rows.
- **Activity chain cache**: `useActivityFeed` merges successful decodes into `localStorage` (key `ritual-hub:activity-chain:v2:1979`, up to **5000** rows, with shrink-on-quota fallback) so the feed stays rich across days on the same browser; not a full archive — Explorer for that. RPC errors keep the last cached rows instead of wiping the list.
- **Hub score** (`hubScore` in `src/lib/activity-stats.ts`):  
  `gm + gn + wen + 2*gRitual + 2*guestbook + 3*ai + 5*deploy` (toy leaderboard for the hub, not an on-chain reputation layer).

---

## Gas hints on write pages

GM, Wen, Guestbook, AI, and Deploy call **`estimateContractGas`** plus **`estimateFeesPerGas`** (fallback `getGasPrice`) to show **approximate max RITUAL** and gas units. Calldata length (long guestbook / AI strings) increases gas. Figures are a rough ceiling; the wallet shows the authoritative cap.

Hooks: `src/hooks/use-contract-gas-estimate.ts`, `src/hooks/use-debounced-value.ts`. UI: `src/components/tx/GasEstimateCard.tsx`.

---

## Application security

This project applies several **defense-in-depth** measures suitable for public hosting (e.g. Vercel). They reduce common risks (fingerprinting, accidental data leaks, query-string abuse, unsafe env injection) but are **not a substitute** for your own threat model, dependency reviews, or formal audits before high-value use.

### HTTP response headers (`next.config.ts`)

All routes receive:

| Header | Role |
|--------|------|
| `X-Frame-Options: SAMEORIGIN` | Reduces clickjacking; only same-origin may frame the app. |
| `X-Content-Type-Options: nosniff` | Reduces MIME-sniffing attacks. |
| `Referrer-Policy: strict-origin-when-cross-origin` | Limits referrer leakage on cross-origin navigations. |
| `Permissions-Policy` | Disables camera, microphone, geolocation, payment, USB, and `interest-cohort` by default. |
| `X-DNS-Prefetch-Control: off` | Disables proactive DNS prefetch for privacy / predictability. |
| `Strict-Transport-Security` | **Production builds only:** `max-age=63072000; includeSubDomains; preload` (HTTPS sites). |

**`poweredByHeader`** is disabled so responses do not advertise `X-Powered-By: Next.js`.

### Share Card and Open Graph image (`GET /card/og`)

- **`src/middleware.ts`:** requests to `/card/og` whose full URL exceeds **4096** characters are rejected with **414 URI Too Long** (early cut-off at the edge).
- **`src/app/card/og/route.tsx`:** the same URL length check is applied again on the server; **production** responses use a **generic 500** body (`Image unavailable`) so internal error text is not returned to clients. **`console.error` for OG render failures runs only in development** (production avoids logging query-driven stack traces to hosting logs).
- **`src/lib/share-card-params.ts`:** each raw query parameter value is **truncated to 512 characters** before sanitization, limiting oversized query strings.

### Environment variables and site URL

- **`getRitualPublicEnvForScript`** (`src/lib/contracts.ts`): values embedded into `window.__RITUAL_PUBLIC_ENV__` in `layout.tsx` are **only** valid **42-character `0x` hex** contract addresses (or empty), plus an optional **`NEXT_PUBLIC_RITUAL_GM_FROM_BLOCK`** string of **decimal digits only** (or empty). Arbitrary free-form strings from the environment are not passed through.
- **`getSiteBaseUrl`** (`src/lib/site-url.ts`): `NEXT_PUBLIC_APP_URL` is trimmed and stripped of **control characters** (newlines / null bytes) before use in metadata and OG absolute URLs.

### Build, repository, and routing

- **Production build:** Next **`compiler.removeConsole`** strips `console.*` calls from emitted bundles so stray logging does not ship to browsers.
- **`package.json`:** **`engines.node`** is set to **`>=20`** to align with CI and Vercel.
- **Redirects:** `/reputation` permanently redirects to **`/hub-score`** so old links stay valid.
- **`.gitignore`:** includes `.env.local`, `.env`, `.env.production.local`, `.vercel`, and other local artifacts so secrets and deploy metadata are not committed by mistake.
- **Webpack:** `@react-native-async-storage/async-storage` and `pino-pretty` are aliased to `false` so `next build` stays reliable without unused native deps.

### Client data (`localStorage`)

The app stores only **low-sensitivity** data in the browser: transaction hints (`hash`, `title`, timestamp) per wallet under `ritual-hub:txs:…` via `TxHistoryProvider`; decoded chain activity rows under `ritual-hub:activity-chain:v2:1979`; and optional **leaderboard user counts** under `ritual-hub:leader-users:v1:1979`. **Never store private keys or secrets in `localStorage`**; any XSS on the origin could read or modify it.

### Operations checklist (deploy)

- Run **`npm run audit`** regularly; address or track advisories (many may come from Hardhat / dev-only trees).
- In Vercel (or any host), put **only** public values in **`NEXT_PUBLIC_*`**. Do **not** set `DEPLOYER_PRIVATE_KEY` or other deploy secrets on the **web** project.
- Set **`NEXT_PUBLIC_APP_URL`** to your live **`https://…`** origin for correct absolute OG image URLs and consistent site metadata.

### Follow-ups for stricter setups

When you can test end-to-end (wallet popups, RPC hosts, fonts): consider a **Content-Security-Policy** with nonces or hashes, and **edge rate limiting** or caching for **`GET /card/og`** if abuse becomes a concern.

---

## Solidity contracts (summary)

| Contract | Main writes / reads |
|-----------|---------------------|
| `RitualGM` | `sendGM`, `sendGN`; events `GMSent`, `GNSent` |
| `RitualWen` | `sendWen`, `sendGRitual`; totals and per-user counts |
| `RitualGuestbook` | `writeMessage`, `getMessagesSlice`, `messageCount`; `MessageWritten` |
| `SimpleTemplateFactory` | `deploySimple(label)`; `ContractDeployed` |
| `SimpleOwned` | `owner`, `label`, `ping` |
| `RitualAIActionLog` | `logAIAction`; `AIActionLogged`; slices / `actionCount` |

Sources: `contracts/*.sol`. ABIs used by the app: `src/lib/abis.ts`.

---

## Repository layout (high level)

```
contracts/           Solidity sources
scripts/             Hardhat deploy scripts
src/app/             App Router pages, layout, providers
src/components/      UI (shell, dashboard, activity, tx helpers)
src/context/         Toast + tx history
src/hooks/           Activity feed, gas, Ritual balance gate
src/lib/             chain, contracts, abis, wagmi, decode helpers
hardhat.config.ts
next.config.ts
```

---

## UX notes

- **Preloader**: Branded splash on load; completion is stored in `sessionStorage` (`ritual_hub_preloader_done_v1`) so later visits in the same tab can skip it. On `/`, that flag is cleared only when the navigation type is **reload** or **back/forward** (so F5 on home shows the splash again, and the back stack behaves predictably). A plain **`navigate`** entry to `/` does not clear it—this avoids wiping the flag on React Strict Mode’s dev remount and matches “first paint” vs “user refreshed”. In-app client navigations do not re-run this document-level logic on every route change.
- **Writes**: Gated on correct chain (1979), configured contract address, and non-zero RITUAL balance where the UI checks it. Failed or reverted txs surface errors; no fake “success” state.

---

## Security and ops

Operational reminders overlap with [Application security](#application-security) above. In short: never commit `.env.local` or keys; scope here is **testnet / hobby** — do your own review and **`npm run audit`** before any high-value deployment.

---

## License

MIT
