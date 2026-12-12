# AssetRights implementation plan

Updated 2026-12-12 UTC. Product direction: exact Solana asset identity, issuer rights, deterministic entitlement conditions, verified events, holdings, and inspectable evidence.

## Gates

1. **Research and dependencies — in progress.** Prior research recovered to `docs/research`; live CoinGecko and Solana probes succeeded on 12 December. Reconcile issuer-controlled mint references, current terms, and event status. The old Republic issuer slug and SpaceX Republic coin ID returned 404; discover current IDs before use.
2. **Core mechanism.** Versioned evidence registry, exact mint resolver, rights schema, deterministic rule evaluation, precise wallet balances, provider adapters, and a reproducible end-to-end assessment.
3. **Investor product.** RightsGate, comparison, wallet lookup, entitlement monitor, Evidence Center, and public API share one engine. Preserve unknown, pending, conflicting, and unsupported states.
4. **Operations.** Document version checks, scheduled monitoring only when deployed and configured, privacy controls, provider rate handling, and security gates.
5. **Quality and release.** Browser journeys, mobile/accessibility/motion verification, production deployment verification, source audit, documentation, and owner review. Official demo and submission require explicit approval.

## Architectural decisions

- Next.js with server-only CoinGecko and Solana adapters; read-only product, no contract or signing flow.
- Source-derived registry is separate from market observations. A CoinGecko listing plus an RPC account proves a listed mint exists, but not issuer authorization. Promote to fully verified identity only with an issuer-controlled mint reference.
- Reviewed terms become explicit rules. A liquidity event alone never opens redemption; issuer proceeds and an announced start are separate conditions.
- Market amounts are reference valuations, never redemption claims. Raw token amounts remain integers until display.
- Initial monitoring is honest: no background service claim until a scheduled worker and persistence are deployed.

## Sponsor removal test

Without CoinGecko, live RWA discovery, cross-issuer indexing, token market context, and wallet market valuation degrade materially. Without Solana, exact mint/account verification and wallet holding proof are lost. Issuer terms remain the authority for legal rights; neither sponsor substitutes for them.

## Competition requirements

Official [Analytics, Data & Media listing](https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data/) reviewed 2026-12-12: working tool, public repository, live app/demo, up-to-three-minute public video, README setup and `.env.example`, two to four actual screenshots or GIFs, attribution where CoinGecko data is shown. One project may enter one track. Build period is 1–15 December 2026; the listing's precise deadline timestamp should be confirmed in its submission UI before submission. The track values insight, useful end-to-end execution, meaningful CoinGecko and Solana integration, and clear design/demo. No official demo is authorized yet.
