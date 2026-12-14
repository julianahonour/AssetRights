# AssetRights acceptance matrix

Updated 14 December 2026. Status reflects verified behavior, not the presence of a route or table. Visual release `60dfb62` was verified as production deployment `dpl_FeLQj4RTkmTTdrB2p4B855mWVYQe`.

| Requirement | Status | Evidence or remaining gate |
| --- | --- | --- |
| Exact Solana mint identity | Implemented and verified | Six curated mints read on Solana; five have issuer-controlled mint references. Republic OpenAI remains partial. |
| CoinGecko RWA and issuer discovery | Implemented and verified | Authenticated 34-issuer inventory completed on 14 December 2026 at 03:23 UTC: 1,432 distinct Solana mints, zero issuer-request failures. This is discovery, not rights coverage. |
| Scalable discovery filtering | Partially implemented | Search, issuer and coverage filters work. Broad asset category fields are unavailable in the issuer-token response; category classification needs separately verified data. |
| Reusable issuer rights profile | Implemented and verified | The reviewed Tessera series profile applies to three exact mints with independent event state. Other issuers require their own binding evidence. |
| Broader reviewed rights coverage | Partially implemented | Five issuer-confirmed curated mints; xStocks and other discovered families have no inherited legal assessment. |
| Republic OpenAI issuer mint reference | Blocked by authoritative evidence | No reviewed issuer-controlled exact mint reference has been established. |
| Deterministic entitlement evaluation | Implemented and verified | Tests cover unresolved, conflicting, open, closed and eligibility states. No current open Tessera window is asserted. |
| Neon reviewed assessment propagation | Implemented but not operationally verified | Versioned reviewed input now feeds asset, wallet, monitor, Evidence Center and API assessments; no genuine newly approved condition change has occurred. |
| Secure source review and rejection | Partially verified | The protected queue rejected a Tessera relative-date change without publishing a finding. A positive condition approval still needs new authoritative issuer evidence and a substantive pending observation. |
| Persistent document history | Implemented and verified | Neon stores three official source versions, hashes and normalized text; Evidence Center renders history. No substantive changed clause has yet been reviewed. |
| Scheduled source monitoring | Partially implemented | Vercel daily Cron is configured. A missing run-provenance column was repaired with migration 0005; a new authenticated manual run checked three sources and persisted its execution. The next automatic invocation has not been independently observed. |
| In-app notification delivery | Implemented and controlled verification | A clearly labeled historical Tessera event replay reached one temporary private viewer exactly once; read state persisted and viewer data was deleted afterward. No genuine new production event notice has been delivered. |
| Persistent watchlists and unsubscribe | Implemented and verified | Production browser journey saved and reread a private Neon watchlist; unsubscribe and deletion paths exist. |
| Wallet exact-mint holdings | Implemented and verified | A public read-only example returned two supported Solana holdings, issuer/underlying exposure and provider-aware market values. |
| Wallet provider outage fallback | Implemented and verified | A controlled CoinGecko outage preserved Solana-verified holdings and rights without market values. |
| RightsGate exact-mint API | Implemented and verified | OpenAPI validation and signed-out response checks passed. Commercial data redistribution scope remains under review. |
| External RightsGate widget | Implemented and verified | Standalone Web Component and illustrative purchase workflow passed from a separate browser origin. |
| Genuine cross-issuer comparison | Implemented and verified | PreStocks SpaceX and Tessera T-SpaceX are distinct exact mints with different reviewed holder relationships. |
| Evidence Center and research | Implemented and verified | Primary research, issuer sources, Solana observations, market context and T-SpaceX trace are linked. |
| Developer API and OpenAPI | Implemented and verified | Six signed-out live response schemas passed; API and public app share registry and evaluator. |
| Distributed rate limiting | Not implemented | Current request guard is process-local and cannot enforce a global limit across serverless instances. |
| Email notifications | Not implemented | No authorized delivery provider is configured; in-app notices are the supported channel. |
| Cinematic landing and professional workspace | Implemented and browser verified; owner review pending | Production contains the hero, 3D rights decomposition, issuer comparison, five investor chapters, evidence transformation, actual workspace gallery, live RightsGate Web Component, dated evidence activity and closing scene. The workspace retains its analytical routes. |
| Full responsive and motion audit | Implemented and verified | Production Chromium verified six widths, moving tickers and evidence cards, scroll-linked chapters, interactive comparison and gallery, reduced motion, eight major routes, zero page errors and zero horizontal overflow. |
| Production dependency and secret audit | Implemented and verified | `npm audit --omit=dev` reported zero published vulnerabilities; `.env.local` is ignored, staged credential scan found zero matches, and the production key remains server-side. |
| Production deployment and functional regression | Implemented and verified | Deployment `dpl_FeLQj4RTkmTTdrB2p4B855mWVYQe` is READY on the public alias; 21 mechanism tests, six production OpenAPI checks, the signed-out investor journey, private watchlist, live wallet and separate-origin RightsGate passed. |
| Official demo and submission | Approval blocked | No official demo or submission may begin before product approval. |
