# Product and security audit — 13 December 2026

This is an internal implementation review, not an independent security or legal audit. [Deployment verification](DEPLOYMENT.md), [coverage methodology](COVERAGE.md), [data licensing](DATA_LICENSING.md), and [security controls](SECURITY.md) give supporting detail.

| Component | Current state | Remaining acceptance gap |
| --- | --- | --- |
| AssetRights Engine | Exact-mint registry and deterministic, evidence-linked Tessera condition evaluation operate across asset, wallet and API views. | Reviewed condition updates are not yet published through the Neon review workflow. Coverage remains narrow. |
| RightsGate | Exact-mint API, external web component, and standalone pre-purchase integration example work. The widget exposes evidence and unknown states without a transaction. | Third-party reuse of CoinGecko-derived data needs licensing confirmation. |
| Entitlement Monitor | Neon persists historical reviewed events, assessments, source versions, watchlists, subscriptions and in-app notices. A daily Vercel Cron is configured and authorized checks run. | Automatic scheduled invocation has not been distinguished from manual runs; no genuine new source change or delivered notice has been exercised. The review route publishes context-only events only. |
| Wallet Intelligence | Read-only Solana account verification and exact-mint holdings work; CoinGecko values are omitted during provider failure or balance mismatch. | Public RPC and provider coverage can be partial. Wallet searches may appear in infrastructure access logs. |
| Evidence Center | Source register, assessment trace, dated issuer versions and change excerpts are public. | No substantive document revision has yet been observed and reviewed through the new comparison view. |
| Developer API | Versioned public read routes, OpenAPI schemas and external RightsGate example operate on the same registry and engine. | Process-local request limits are not distributed across serverless instances. |

## Verification

- 20 deterministic and migration tests passed; TypeScript and production build passed.
- Six signed-out production API responses validated against OpenAPI.
- The production investor/developer journey passed, including a private Neon watchlist save and later read, two genuine public-wallet holdings, unresolved Tessera conditions and no false deadline.
- Chromium found no page errors or overflow across 32 major-route/viewport combinations. Landing motion and reduced-motion behavior passed at 360, 390, 768, 1280, 1440 and 1920 px.
- The production dependency audit reported zero published vulnerabilities. A staged-file scan found no configured secret values; `.env.local` is Git-ignored.
- Production source monitoring checked three allowlisted issuer pages with no failures, and Neon retained the three document versions. An automatic Vercel Cron invocation is not independently confirmed.

## Evidence and operational limits

Six curated exact-mint entries are available; five have issuer-controlled mint references. Republic OpenAI remains partially verified. CoinGecko's broader Solana discovery catalogue had 1,432 distinct mints in the latest complete observed response; a listing alone confers no rights assessment. The Tessera holder-action case remains **conditions unresolved** with **no verified deadline**. The product has no verified current redemption window and does not send email notifications. The complimentary CoinGecko Analyst entitlement ends 31 December 2026 under the hackathon access terms; continuation requires an authorized entitlement. These gaps prevent final product acceptance under the master directive.
