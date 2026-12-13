# AssetRights implementation plan

Updated 2026-12-13 UTC. Product direction: exact Solana asset identity, issuer rights, deterministic entitlement conditions, verified events, holdings, and inspectable evidence.

## Gates

1. **Research and dependencies — active.** Prior research is preserved in `docs/research`; authenticated CoinGecko and finalized Solana reads succeeded. Five of six reviewed assets have issuer-controlled exact-mint references. Republic OpenAI still needs one. Current Tessera proceeds receipt and redemption start remain unverified.
2. **Core mechanism — working baseline.** Exact mint resolution, reviewed rights records, a deterministic Tessera rule, precise wallet balances, provider adapters and evidence-linked assessments are operational. Persisted review and full document-version workflows remain open.
3. **Investor product — working baseline.** RightsGate, SpaceX comparison, public-wallet holdings with per-asset entitlement states, historical Tessera event trace, Evidence Center and v1 API share the registry and engine. A standalone RightsGate web component and sample pre-purchase screen use the public exact-mint API. The explorer searches CoinGecko's Solana issuer catalogue and distinguishes discovery from reviewed rights. Expand genuine event coverage and reviewed action histories without inventing a current window.
4. **Operations — partial.** Daily allowlisted source checks run in GitHub Actions and flag changed hashes for human review. Add durable reviewed event storage, operational source freshness, global request limiting and notification decisions when suitable infrastructure is authorized and configured.
5. **Quality and release — active.** Eighteen mechanism tests, build, six local live API schema checks, full local investor/developer browser journey, external-origin widget test, and 32 route/viewport checks passed on the current candidate. Continue production verification, source, security, accessibility and responsive audit. Official demo and submission require explicit approval.

## Architectural decisions

- Next.js with server-only CoinGecko and Solana adapters; read-only product, no contract or signing flow.
- Source-derived registry is separate from market observations. A CoinGecko listing plus an RPC account proves a listed mint exists, but not issuer authorization. Promote to fully verified identity only with an issuer-controlled mint reference.
- Reviewed terms become explicit rules. A liquidity event alone never opens redemption; issuer proceeds and an announced start are separate conditions.
- Market amounts are reference valuations, never redemption claims. Raw token amounts remain integers until display.
- Scheduled source drift checks are described as checks, not automatic entitlement updates or holder alerts.

## Sponsor removal test

Without CoinGecko, live RWA discovery, cross-issuer indexing, token market context, and wallet market valuation degrade materially. Without Solana, exact mint/account verification and wallet holding proof are lost. Issuer terms remain the authority for legal rights; neither sponsor substitutes for them.

## Competition requirements

Official [Analytics, Data & Media listing](https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data/) reviewed 2026-12-12: working tool, public repository, live app/demo, up-to-three-minute public video, README setup and `.env.example`, two to four actual screenshots or GIFs, attribution where CoinGecko data is shown. One project may enter one track. Build period is 1–15 December 2026; the listing's precise deadline timestamp should be confirmed in its submission UI before submission. The track values insight, useful end-to-end execution, meaningful CoinGecko and Solana integration, and clear design/demo. No official demo is authorized yet.
