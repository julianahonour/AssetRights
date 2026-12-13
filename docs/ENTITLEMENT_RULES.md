# Entitlement rule methodology

AssetRights publishes holder-action findings only from reviewed issuer terms and reviewed event evidence. The evaluator in `src/lib/engine.ts` is deterministic. It does not infer legal rights from CoinGecko categories, token symbols, market prices, liquidity, or Solana mint controls.

## Tessera loan participation rule

The initial rule is based on [Tessera Terms, §2.2](https://terms.tessera.pe/), revised 11 December 2026. It applies only to supported Tessera series after exact mint identity is established. A burn and claim window requires all of the following:

1. Full issuer divestment of the relevant investment.
2. Issuer receipt of the proceeds in full.
3. An official Redemption Start Date.

The terms specify a start at 10:00 Panama time and an end at 22:00 Panama time on the 90th day thereafter. The evaluator returns a deadline only when the start and preceding conditions have reviewed evidence. It checks the announced start time against Panama local time; a malformed or inconsistent timestamp requires review.

An open window for an asset does not prove a particular holder is eligible. Without reviewed holder-specific eligibility evidence, the engine returns `eligibility_unresolved` and no action instruction. An explicitly ineligible holder receives `holder_ineligible`. Conflicting eligibility evidence blocks action. Issuer eligibility requirements must be evaluated before any individual instruction is issued.

## Current T-SpaceX finding

[Tessera's 28 November statement](https://blog.tessera.pe/posts/the-gate-moved) and [2 December statement](https://blog.tessera.pe/posts/if-tesla-becomes-spacex) describe divestment as underway and say no Redemption Start Date had been announced as of their respective dates. Neither establishes full divestment, full receipt of proceeds, or current status after 2 December. These records are historical context. AssetRights therefore returns `conditions_unresolved`, no action, and no deadline.

The reviewed condition record in `src/lib/events.ts` marks full divestment and proceeds as `not_verified`, the start date as unknown, and holder eligibility as unknown. `not_verified` describes the evidence available to AssetRights; it does not assert that an event did not happen. The public asset view, monitor, wallet and exact-mint API all evaluate that same record through `assessAsset`.

## Evidence changes

The scheduled source check compares hashes of the Tessera terms and blog index. A changed hash only triggers review. A reviewer must inspect the changed document, identify the relevant clause and applicable asset, resolve conflicts, update the versioned evidence record, and test the rule before publishing a new assessment. Formatting changes and unrelated blog posts do not automatically become entitlement events.
