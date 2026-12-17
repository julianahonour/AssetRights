# AssetRights

**Know what you buy. Understand what you own.**

Two tokens can reference the same company and give their holders very different rights. AssetRights helps investors understand those differences before buying, inspect the rights attached to their existing Solana holdings, and follow issuer developments that may affect them.

**RightsGate by AssetRights** brings the same evidence-backed disclosures directly into wallets, exchanges and financial applications through a reusable Web Component and public API.

**CoinGecko API × Superteam — Long Tail Solana Hackathon | Analytics, Data & Media**

[![Live application](https://img.shields.io/badge/Live_app-AssetRights-245743?style=flat-square)](https://assetrights.vercel.app/) [![Solana mainnet](https://img.shields.io/badge/Solana-Mainnet-7655CA?style=flat-square)](https://explorer.solana.com/address/PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh) [![CI](https://github.com/julianahonour/AssetRights/actions/workflows/ci.yml/badge.svg)](https://github.com/julianahonour/AssetRights/actions/workflows/ci.yml) [![Source monitoring](https://github.com/julianahonour/AssetRights/actions/workflows/source-monitor.yml/badge.svg)](https://github.com/julianahonour/AssetRights/actions/workflows/source-monitor.yml) [![MIT License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square)](LICENSE)

[**Launch AssetRights**](https://assetrights.vercel.app/) · [**Watch the official demo**](https://youtu.be/7_KYHu_dvFY) · [**Explore assets**](https://assetrights.vercel.app/assets) · [**Try RightsGate**](https://assetrights.vercel.app/rightsgate-integration-example.html) · [**Inspect monitoring evidence**](https://assetrights.vercel.app/monitor) · [**Developer documentation**](https://assetrights.vercel.app/developers#embed-rightsgate)

[![AssetRights desktop product preview](docs/screenshots/restored-desktop-1440.png)](https://assetrights.vercel.app/)

> **Release boundary:** AssetRights is read-only investor intelligence, not a trading, custody, redemption or legal advisory service. Reviewed rights coverage is limited; market values are references, and scheduled checks are not guaranteed real-time deadline alerts.

## Official product demo

[![Watch the official AssetRights demo on YouTube](https://img.youtube.com/vi/7_KYHu_dvFY/hqdefault.jpg)](https://youtu.be/7_KYHu_dvFY)

[**Watch AssetRights and RightsGate in action on YouTube**](https://youtu.be/7_KYHu_dvFY)

## The problem

A token linked to SpaceX is not necessarily a share in SpaceX. Even instruments referencing the same underlying company can have different ownership structures, contractual claims, restrictions and redemption conditions.

The [US SEC staff statement of 28 January 2026](https://www.sec.gov/newsroom/speeches-statements/corp-fin-statement-tokenized-securities-012826-statement-tokenized-securities) describes tokenized security structures with different holder rights. The [Canadian Securities Administrators' November 2026 research](https://www.securities-administrators.ca/reports/tokenization-project/) explains that tokenization alone does not alter ownership rights.

A ticker, price chart or blockchain balance cannot answer all the questions an investor needs to ask. AssetRights connects the exact token to reviewed issuer evidence and makes the distinction between established facts, conditional rights and unknown information explicit.

## What makes AssetRights different

- **Exact mint, not just a ticker.** Issuer-controlled references and Solana observations identify the actual instrument.
- **Rights, not just prices.** Reviewed sources explain the legal relationship, economic exposure, restrictions and redemption conditions.
- **Evidence, not invented deadlines.** A deterministic condition evaluator separates issuer developments from established redemption availability.
- **Before and after purchase.** RightsGate brings disclosures into external applications; Wallet Intelligence connects reviewed rights to existing holdings.
- **Resilient by design.** Missing market quotes do not erase observed holdings. Partial chain responses, cached market information and unavailable evidence remain visible.
- **Monitoring with review.** Source changes, including a return to previously observed terms, become review candidates rather than automatic legal conclusions.

## Explore the product in 60 seconds

| Experience | What to try |
| --- | --- |
| [Official demo](https://youtu.be/7_KYHu_dvFY) | Watch the product demonstration. |
| [Asset Explorer](https://assetrights.vercel.app/assets) | Find a supported instrument, inspect its exact mint and compare SpaceX-linked representations. |
| [RightsGate](https://assetrights.vercel.app/rightsgate-integration-example.html) | Select a token in the standalone integration example and inspect its disclosure and sources. No wallet or signature required. |
| [Wallet Intelligence](https://assetrights.vercel.app/wallet) | Use the public wallet example to inspect supported balances, reference values and entitlement status. |
| [Entitlement Monitor](https://assetrights.vercel.app/monitor) | Inspect Tessera's contractual conditions, dated issuer developments and last source check; save an asset to a private watchlist. |
| [Developer API](https://assetrights.vercel.app/developers#embed-rightsgate) | Learn how to embed RightsGate or request the same structured assessment through the API. |

## Same company, different rights

The SpaceX comparison is a concrete demonstration of the problem, not a hypothetical example.

| | PreStocks SpaceX | Tessera T-SpaceX |
| --- | --- | --- |
| Reviewed holder relationship | Economic exposure; issuer product page states no direct ownership, voting or dividend rights | Conditional loan participation claim under issuer terms |
| Identity evidence | [Issuer-hosted attestation](https://prestocks.com/documents/spacex-prestocks-attestation-report.pdf), CoinGecko match and finalized Solana mint observation | [Official mint list](https://docs.tessera.pe/technicals/on-chain-programs) and matching finalized mint/freeze authority observations |
| Contractual evidence | [PreStocks product disclosure](https://prestocks.com/spacex) | [Tessera binding terms, §2.2](https://terms.tessera.pe/) |
| Important distinction | Economic exposure does not establish direct equity ownership | A contractual claim does not establish a currently open redemption window |

PreStocks SpaceX exact mint: [`PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh`](https://explorer.solana.com/address/PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh).

The comparison does not imply equivalent pricing, economic exposure or liquidity.

### A real entitlement assessment

Tessera's reviewed terms require completed divestment, receipt of proceeds and an announced Redemption Start Date before the applicable 90-day burn/claim period. Its [2 December 2026 issuer update](https://blog.tessera.pe/posts/if-tesla-becomes-spacex) described divestment in progress and no announced start as of that date.

**Recorded assessment: conditions unresolved; no verified open redemption window or deadline.**

The historical announcement is not proof of subsequent completion or proceeds receipt. Asset-level redemption availability is also distinct from an individual holder's eligibility.

![Tessera entitlement condition trace](docs/screenshots/desktop-monitor.png)

[Inspect the live monitor](https://assetrights.vercel.app/monitor) · [Entitlement methodology](docs/ENTITLEMENT_RULES.md)

## One intelligence engine, two delivery channels

| Component | Product purpose |
| --- | --- |
| AssetRights Engine | Resolves exact mints and evaluates reviewed contractual conditions deterministically. |
| RightsGate | Delivers reusable pre-purchase disclosures inside external applications. |
| Wallet Intelligence | Connects observed public Solana holdings to supported rights assessments. |
| Entitlement Monitor | Tracks issuer source observations, reviewed developments, watchlists and in-app notices. |
| Evidence Center | Connects conclusions to issuer documents, dated source versions and blockchain observations. |
| Developer API | Exposes the shared structured assessment and provenance through versioned routes and OpenAPI. |

**For investors:** discover, compare, inspect holdings and follow relevant developments.

**For platforms:** supply an exact Solana mint to the public API or embed the reusable RightsGate component. The standalone example demonstrates the integration; it is not a claim of an existing exchange partnership.

```http
GET /api/v1/assets/{mint}
```

[Try the integration](https://assetrights.vercel.app/rightsgate-integration-example.html) · [Example source](public/rightsgate-integration-example.html) · [Web Component](public/rightsgate-widget.js) · [API reference](docs/API.md) · [OpenAPI schema](public/openapi.json)

![Read-only wallet holdings and entitlement status](docs/screenshots/desktop-wallet.png)

Public example wallet captured 13 December 2026 UTC. Holdings and reference values can change.

## CoinGecko is part of the intelligence mechanism

CoinGecko supplies asset discovery, identity cross-checks and market context. It does not define contractual rights: those are derived from reviewed issuer evidence.

| Integration | Product purpose |
| --- | --- |
| RWA list, markets and issuer discovery | Discover relevant tokenized assets and their issuer families across the long tail. |
| RWA detail and issuer inventory | Cross-reference supported listings and distinguish distinct Solana representations. |
| Exact-mint Solana token data | Attach available market context to the intended instrument rather than relying on a ticker. |
| Paginated Solana wallet balances | Enrich chain-observed holdings with reference values when raw balances and decimals agree. |
| Market and provider freshness | Identify missing, invalid or cached quotes without inventing upstream observation timestamps. |

Additional RWA ticker, market-chart, token-info, wallet transfer, trade and PnL route families were exercised during provider research; this is distinct from claiming that every route powers a production feature.

The Analyst API key stays server-side. Invalid quotes are omitted individually, unpriced holdings remain visible, and incomplete market totals are labeled partial. Reference valuations are not guaranteed sale proceeds or contractual redemption values.

[Live provider validation](docs/LIVE_VALIDATION.md) · [Coverage methodology](docs/COVERAGE.md) · [Data licensing](docs/DATA_LICENSING.md)

## Solana verification and architecture

Read-only Solana mainnet RPC establishes mint account state, token program, decimals and public wallet balances. Both SPL Token and Token-2022 account families are queried. Finalized mint observations include a slot; issuer confirmation and the current chain observation have separate statuses.

Solana establishes observed blockchain facts, not legal ownership or off-chain redemption eligibility.

```mermaid
flowchart TD
    CG[CoinGecko API] --> R[Exact-mint registry and market adapter]
    SOL[Solana mainnet RPC] --> R
    SOL --> W[Public wallet holdings]
    ISS[Issuer documents] --> E[Reviewed evidence and rules]
    R --> A[AssetRights Engine]
    E --> A
    G[Scheduled GitHub Actions] --> M[Authenticated source monitor]
    M --> N[(Neon PostgreSQL)]
    N --> Q[Protected review and versioned assessments]
    Q --> A
    A --> UI[Investor application and Evidence Center]
    W --> UI
    A --> API[Developer API]
    API --> RG[RightsGate Web Component]
    N --> UI
```

| Component | Technology |
| --- | --- |
| Application | Next.js 16, React 19, TypeScript |
| Interactive visualization | Three.js, GSAP |
| Asset identity and wallet observation | Solana mainnet RPC, SPL Token and Token-2022 |
| Discovery and market intelligence | CoinGecko Analyst API |
| Rights evaluation | Deterministic reviewed rules and versioned assessment inputs |
| Integration | Web Component, versioned JSON API, OpenAPI |
| Persistence and monitoring | Neon PostgreSQL, authenticated GitHub Actions |
| Verification | TypeScript tests, PGlite integration fixtures, Python, Playwright, GitHub Actions |
| Hosting | Vercel |

## Proof, not promises

The repository distinguishes live provider observations, deployed application checks, historical evidence replays and isolated synthetic integration tests.

| Verification | Recorded result |
| --- | --- |
| CoinGecko discovery | 1,432 distinct Solana mints across 34 issuers in the complete 14 December 2026 inventory; discovery only |
| Curated coverage | Six Solana-observed entries; five issuer-controlled mint references |
| Live provider research | 28 of 30 initial authenticated requests succeeded; four follow-up requests succeeded after resolving obsolete IDs |
| Public wallet example | Two supported holdings returned from Solana mainnet |
| API validation | Six signed-out production responses validated against OpenAPI in the recorded browser/provider verification |
| External integration | RightsGate disclosure verified from a separate browser origin |
| Independent reliability review | Chronological observations, quote validation, partial chain reads, freshness provenance and atomic watchlist writes addressed and regression-tested |
| Scheduled monitoring | Three automatic executions matched completed Neon records on 15 December 2026 |
| Notification lifecycle | Controlled historical replay and isolated synthetic material-transition tests; no verified delivery for a newly occurring genuine issuer event |
| Frontend verification | Recorded desktop/mobile browser checks and reduced-motion tests; physical-device review remains separate |

[Acceptance matrix](docs/ACCEPTANCE_MATRIX.md) · [Live validation](docs/LIVE_VALIDATION.md) · [CI history](https://github.com/julianahonour/AssetRights/actions/workflows/ci.yml) · [Security and privacy](docs/SECURITY.md)

### Independent review and reliability improvements

| Finding | Correction |
| --- | --- |
| A → B → A document reversion could be missed | Chronological successful observations are stored separately from deduplicated content; reversion creates a review candidate. |
| Malformed quote could interrupt wallet inspection | Individual decimal quote validation and optional market enrichment preserve observed balances and rights. |
| Partial chain read could obscure available holdings | Partial, empty, unsupported-only and unavailable states are differentiated. |
| Verification and cache freshness could be misleading | Issuer, chain, market and assessment provenance are separated. |
| Watchlist and subscription writes could diverge | Related writes and removals are atomic, with rollback and idempotency tests. |

The [acceptance matrix](docs/ACCEPTANCE_MATRIX.md) records the reproduction, fixes and remaining limitations. Provider outage and transaction failure injection were tested in isolation, rather than deliberately disrupting live service.

### Browser-independent monitoring

GitHub Actions invokes the authenticated production monitor. Neon records the run, per-source observations, immutable content versions and review candidates. Authorized review is required before a source change affects an assessment or subscriber notification.

| Scheduled run | Completed UTC, 15 Dec 2026 | Sources | Changes | Failures |
| --- | --- | ---: | ---: | ---: |
| [49489516782](https://github.com/julianahonour/AssetRights/actions/runs/49489516782) | 07:36:49 | 3 | 0 | 0 |
| [49512055172](https://github.com/julianahonour/AssetRights/actions/runs/49512055172) | 09:51:00 | 3 | 0 | 0 |
| [49546134927](https://github.com/julianahonour/AssetRights/actions/runs/49546134927) | 13:02:06 | 3 | 1 | 0 |

The third run detected a source revision awaiting review. It did not establish a redemption deadline or trigger a verified new-event notification.

The requested cadence is minutes 07 and 37 UTC each hour. GitHub may delay execution; this is not a guaranteed 30-minute or real-time alert service.

[Production Monitor](https://assetrights.vercel.app/monitor) · [Monitoring workflow](.github/workflows/source-monitor.yml) · [Neon execution records and methodology](docs/NEON_MONITORING.md)

## Coverage: discovery is not reviewed rights

| Coverage dimension | Recorded inventory |
| --- | --- |
| CoinGecko discovery | 1,432 distinct Solana mints across 34 issuer inventories (14 December 2026) |
| Curated exact-mint entries | PreStocks SpaceX, PreStocks OpenAI, Tessera SpaceX, Tessera OpenAI, Tessera Kalshi, Republic OpenAI |
| Issuer-controlled mint references | Five of the six curated entries |
| Partial identity | Republic OpenAI lacks a reviewed issuer-controlled exact mint reference; exact-token rights remain unknown |
| Scheduled source monitoring | Three allowlisted issuer pages |

A discovered token does not inherit a reviewed rights assessment. The inventory can change with CoinGecko, and unknown means evidence is insufficient. The obsolete Republic SpaceX listing is excluded from curated coverage.

[Coverage methodology](docs/COVERAGE.md)

## Run locally

Requirements: Node.js 22 or newer, npm and an authorized CoinGecko Analyst API key.

```sh
git clone https://github.com/julianahonour/AssetRights.git
cd AssetRights
npm ci
cp .env.example .env.local
npm run dev
```

Configure the ignored local environment before running provider-dependent workflows. Open [localhost:3000](http://localhost:3000).

| Environment variable | Purpose |
| --- | --- |
| `COINGECKO_PRO_API_KEY` | Server-side authenticated CoinGecko requests |
| `SOLANA_RPC_URL` | Optional HTTPS mainnet RPC endpoint |
| `DATABASE_URL` | Server-side pooled Neon PostgreSQL URL |
| `DATABASE_URL_UNPOOLED` | Direct TLS connection for database migrations; see deployment instructions |
| `CRON_SECRET` | Authenticates scheduled and manual monitoring requests |
| `SESSION_SECRET` | Signs private anonymous watchlist cookies |
| `REVIEW_ADMIN_TOKEN` | Authorizes protected review operations |

Never commit credentials. Use a separate local/test database for development and verification. See [deployment instructions](docs/DEPLOYMENT.md) and [Neon setup](docs/NEON_MONITORING.md) for migration, seed and hosted configuration details.

## Reproduce the tests

```sh
npm test
npx tsc --noEmit
node --import tsx scripts/verify-reviewed-condition-replay.mts
python -m unittest discover -s tests -p 'test_*.py'
npm run build
```

The application CI runs these checks and a production dependency audit on pull requests and pushes to main. Provider-dependent checks are documented separately:

- `scripts/validate_api.py` and `scripts/probe_rpc.py`: read-only provider validation.
- `scripts/validate_live_api.py`: validate live responses against OpenAPI after installing the development Python requirements.
- `scripts/verify-journeys.mjs`: browser journeys; use the documented `BASE_URL` for the intended deployment.

[Application CI](.github/workflows/ci.yml) · [Live validation](docs/LIVE_VALIDATION.md) · [Acceptance matrix](docs/ACCEPTANCE_MATRIX.md)

## Security and release boundaries

- No custody, wallet signature, trading execution or redemption processing is required for public inspection.
- Reviewed terms are limited in coverage and may change. Source changes require review; the application does not provide legal advice.
- Public RPC and CoinGecko can fail or return partial results. Cached observations and unavailable data are explicitly distinguished.
- In-app notifications are supported; email, SMS and guaranteed deadline delivery are not. New genuine issuer-event notification delivery remains unverified.
- A positive production condition update has not been published without new authoritative evidence. Isolated test fixtures are not issuer evidence.
- Wallet searches are not stored by the application; infrastructure access logs may still contain request information.
- Current rate limiting is process-local. Third-party redistribution of CoinGecko-derived data requires licensing confirmation.
- The product has not undergone an independent legal or security audit. Continued CoinGecko access requires an authorized API entitlement.
- Production deploys use the Vercel CLI; a GitHub push alone does not deploy a new application build.

[Security and privacy](docs/SECURITY.md) · [Data licensing](docs/DATA_LICENSING.md) · [Deployment](docs/DEPLOYMENT.md)

## What's next

The next priorities are deeper issuer-reviewed coverage, reliable operational monitoring, review of genuine new issuer developments, distributed API rate limiting and validation with wallet and trading-platform developers.

Premium investor monitoring, API usage plans and institutional RightsGate licensing are potential business models, not demonstrated revenue or adoption.

---

Built for the **CoinGecko API × Superteam Long Tail Solana Hackathon**.

[Live application](https://assetrights.vercel.app/) · [Official demo](https://youtu.be/7_KYHu_dvFY) · [RightsGate integration](https://assetrights.vercel.app/rightsgate-integration-example.html) · [Evidence and monitoring](https://assetrights.vercel.app/monitor) · [MIT License](LICENSE)

Market data © CoinGecko, subject to its terms. Blockchain observations are from Solana mainnet. Issuer documents remain authoritative for contractual conditions; source organizations do not endorse AssetRights.
