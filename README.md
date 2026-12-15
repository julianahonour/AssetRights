# AssetRights

**Know what you buy. Understand what you own.**

AssetRights is an evidence-backed investor rights and entitlement intelligence platform for tokenized assets on Solana. Investors can compare tokens, understand the rights and conditions behind their holdings and review issuer developments that may affect them.

**RightsGate by AssetRights** lets wallets, exchanges and financial applications deliver the same pre-purchase disclosures inside their own products. An application supplies the exact Solana mint through the public API or the reusable Web Component. Both products use the shared AssetRights Engine, reviewed issuer documents, CoinGecko market context and Solana verification.

**[Explore AssetRights](https://assetrights.vercel.app/assets)** · [Check a wallet](https://assetrights.vercel.app/wallet) · [RightsGate overview](https://assetrights.vercel.app/#rightsgate) · [Try RightsGate](https://assetrights.vercel.app/rightsgate-integration-example.html) · [Integration documentation](https://assetrights.vercel.app/developers#embed-rightsgate)

## Why this exists

The [US SEC staff's January 2026 statement](https://www.sec.gov/newsroom/speeches-statements/corp-fin-statement-tokenized-securities-012826-statement-tokenized-securities) describes tokenized security structures with different holder rights. The [Canadian Securities Administrators' November 2026 research](https://www.securities-administrators.ca/reports/tokenization-project/) notes that tokenization alone does not alter ownership rights. A token that tracks a company is not necessarily a share in that company.

AssetRights resolves an exact Solana mint, presents reviewed issuer rights, evaluates explicit event conditions, checks public wallet holdings, and links each important conclusion to its source. It is an information product, not a legal adviser, trading service or redemption provider.

## Current workflows

1. **Before purchase:** search an asset, open its RightsGate assessment, inspect sources, and compare SpaceX representations.
2. **After purchase:** enter a public Solana wallet address and inspect supported balances, reference exposure and each holding's entitlement status. No connection or signature is requested.
3. **When terms matter:** inspect the Tessera condition trace and dated issuer event, then save an asset to a private watchlist. Its terms require full issuer divestment, receipt of proceeds and an announced start before a 90-day burn/claim period. No current open window or deadline has been verified.
4. **For developers:** request the same assessment at `GET /api/v1/assets/{mint}` and embed the [standalone RightsGate widget](https://assetrights.vercel.app/rightsgate-integration-example.html) in a pre-purchase screen.

![Wallet holdings and entitlement status](docs/screenshots/desktop-wallet.png)

Public example wallet captured 13 December 2026 UTC. Holdings and reference values can change.

## Genuine example

The issuer-hosted [SpaceX PreStocks attestation](https://prestocks.com/documents/spacex-prestocks-attestation-report.pdf) identifies Solana mint `PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh`. Its mint account was read from Solana mainnet and its CoinGecko ID matched. The [PreStocks product page](https://prestocks.com/spacex) says the token provides economic exposure without direct ownership, voting or dividends. Tessera's [binding terms, §2.2](https://terms.tessera.pe/) describe a different, conditional loan participation claim. Tessera's [official mint list](https://docs.tessera.pe/technicals/on-chain-programs) identifies T-SpaceX and T-OpenAI; both mint and freeze authorities matched finalized Solana RPC observations.

In a [Tessera statement published 2 December 2026](https://blog.tessera.pe/posts/if-tesla-becomes-spacex), the issuer said its underlying T-SpaceX investment was being divested and no Redemption Start Date had been announced as of that date. This is a historical issuer update, not proof that the issuer has received proceeds or that redemption is open now.

![Tessera entitlement condition trace](docs/screenshots/desktop-monitor.png)

## How CoinGecko API is used

Server-side authenticated requests provide RWA and issuer discovery, exact token market context and Solana wallet balance data. CoinGecko data drives asset identity cross-checks and market context; it does not define contractual rights. The app never sends the API key to the browser. [Live validation details](docs/LIVE_VALIDATION.md) identify all successfully tested route families and the two obsolete IDs that returned 404. Market values are references, not guaranteed proceeds. [Data licensing notes](docs/DATA_LICENSING.md) explain the current API boundary and remaining third-party reuse question.

## How Solana is used

Read-only mainnet RPC establishes exact mint account state, token program, decimals and wallet token account balances. The public API includes a finalized slot for mint observations. Token-2022 account properties do not by themselves establish legal rights. Both SPL Token and Token-2022 wallet accounts are queried.

## Architecture

```mermaid
flowchart LR
  CG[CoinGecko API] --> ID[Exact mint registry]
  SOL[Solana RPC] --> ID
  ISS[Issuer documents] --> E[Evidence and reviewed rules]
  ID --> A[Deterministic assessment]
  E --> A
  SOL --> W[Wallet holdings]
  A --> UI[RightsGate and monitor]
  W --> UI
  A --> API[Developer API]
```

The source-derived rights registry is separate from CoinGecko's broader Solana discovery inventory and live market observations. Unknown, unverified and unavailable states remain explicit. The monitoring UI displays reviewed conditions, the last completed source-check record and per-source retrieval status. Neon stores immutable content versions separately from chronological successful observations, reviewed event history, assessment versions, private watchlists, subscriptions and in-app notifications. On 15 December 2026, scheduled GitHub Actions runs 49489516782 and 49512055172 each matched a completed automatic Neon record with three distinct observations and zero failures. The workflow requests checks at minutes 07 and 37 UTC each hour. GitHub may delay execution. A source change does not itself publish a new holder action. See [Neon monitoring](docs/NEON_MONITORING.md) for operational status and limits.

The public landing experience visualizes the same records used by the application: a live-rendered six-layer instrument, exact-mint SpaceX comparison, scroll-linked investor and evidence sequences, a working RightsGate Web Component, dated evidence activity and captured application views. The analytical workspace remains available through the main navigation. Motion stops or simplifies when reduced motion is requested.

## Run locally

Requires Node.js 22 or newer and an existing CoinGecko Analyst key.

```bash
npm install
cp .env.example .env.local
# Put the existing key in .env.local; never commit this file.
npm run dev
```

Environment variables:

| Name | Purpose |
| --- | --- |
| `COINGECKO_PRO_API_KEY` | Server-side authenticated CoinGecko requests |
| `SOLANA_RPC_URL` | Optional HTTPS mainnet RPC endpoint |
| `DATABASE_URL` | Neon pooled PostgreSQL URL, server-side only |
| `CRON_SECRET` | Authenticates the monitor API. Configure the same value as a GitHub Actions repository secret for scheduled and manual workflow calls. |
| `DATABASE_URL_UNPOOLED` | Direct Neon TLS connection used by the migration workflow on migration pushes or manual dispatch. |
| `SESSION_SECRET` | Signs anonymous private watchlist cookies |
| `REVIEW_ADMIN_TOKEN` | Protects manual review-event publication |

Run `npm test` for deterministic engine checks and `npm run build` for the production build. `scripts/validate_api.py` and `scripts/probe_rpc.py` reproduce read-only provider checks; see [live validation](docs/LIVE_VALIDATION.md). After starting the app, install `requirements-dev.txt` to run `scripts/validate_live_api.py` against the published OpenAPI schemas. Set `BASE_URL=https://assetrights.vercel.app` for production browser checks. The [entitlement methodology](docs/ENTITLEMENT_RULES.md), [API reference](docs/API.md), [deployment guide](docs/DEPLOYMENT.md), [implementation plan](docs/IMPLEMENTATION_PLAN.md), and [checkpoint](docs/CHECKPOINT.md) record the current state.

## Coverage and limitations

Six current CoinGecko-listed Solana representations have curated AssetRights entries: PreStocks SpaceX, Tessera SpaceX, Tessera OpenAI, Tessera Kalshi, Republic OpenAI and PreStocks OpenAI. The three Tessera mints and both PreStocks mints have issuer-controlled mint references. The Republic OpenAI mint remains unconfirmed by an issuer-controlled source, so its exact-token rights remain unknown. The [Asset Explorer](https://assetrights.vercel.app/assets) also searches a wider server-side CoinGecko catalogue: 1,432 distinct Solana mints appeared in the latest complete 34-issuer inventory on 14 December 2026, but those additional listings have no inherited rights assessment. The count can change as CoinGecko updates its catalogue. [Coverage methodology](docs/COVERAGE.md) distinguishes discovery, blockchain checks, issuer confirmation and reviewed terms. Rights coverage varies by issuer; unknown means evidence is insufficient. The old Republic SpaceX listing is excluded from curated assets because its provisional CoinGecko ID returned 404 and the earlier SpaceX RWA response did not list it.

Wallet searches are read-only and are not stored by this application. Public RPCs and CoinGecko can fail, rate-limit or return partial coverage. Verified Solana holdings and rights persist through CoinGecko failures; invalid individual quotes are omitted and incomplete totals are labeled partial. A failed current chain observation is distinct from a successfully observed wallet with no supported holdings. Production Neon watchlist persistence, document version storage and a manually invoked source check were verified on 14 December 2026. Signed manual and scheduled invocations have both been verified in production. In-app notices were verified through a controlled historical replay; none has yet been delivered for a newly occurring genuine issuer event. A positive reviewed condition update has not been published without new authoritative evidence. The 2:52 demo awaits publication approval. GitHub to Vercel automatic deployment is not connected; production releases currently use the Vercel CLI. See the [product audit](docs/PRODUCT_AUDIT.md) and [security and privacy review](docs/SECURITY.md) for controls and open risks.

## License and attribution

MIT; see [LICENSE](LICENSE). Market data © CoinGecko, used subject to its terms. Blockchain observations are from Solana mainnet. Issuer terms remain the authoritative source for contractual conditions; source organizations do not endorse AssetRights.
