# Live provider validation

12 December 2026 UTC. These results supersede the DNS-only observations in the recovered research reports. Credentials were read from the existing local environment and were not printed or committed.

## Network

Sandbox DNS lookup and `curl` to `pro-api.coingecko.com` failed. The same HTTPS request outside the sandbox reached CoinGecko and returned 401 without a key. The cause is the sandbox network boundary, not evidence of a host DNS failure.

## CoinGecko

`evidence/api_probe.json`: 30 authenticated requests; 28 returned HTTP 200 and two returned 404. The 404s were the provisional `/rwas/issuers/republic` slug and the obsolete `spacex-republic-pre-ipo` coin slug. `evidence/current_ids_probe.json`: all four follow-up requests returned 200. Current discovered issuer IDs are `republic-tokenized-pre-ipo-assets`, `tessera-tokenized-pre-ipo-assets`, and `prestocks-ecosystem`. The SpaceX pre-IPO RWA detail currently lists PreStocks and Tessera, not Republic.

Successful route families included `/rwas/list`, `/rwas/markets`, `/rwas/{id}`, `/rwas/issuers/list`, `/rwas/issuers/{id}`, `/rwas/{id}/tickers`, `/rwas/{id}/market_chart`, `/coins/{id}`, `/onchain/networks/solana/tokens/{mint}`, token `/info`, and Solana wallet balances, transfers, trades and PnL. A later provider check established 100-record wallet balance pagination; the application bounds retrieval to ten pages and reports partial coverage if a response remains incomplete. The direct token response exposed USD price and reserve strings. No legal rights fields were established in the API.

The public application currently uses exact mint token data and wallet balances through server-side calls. The provider key is never sent to the browser. Market response retrieval time is recorded; the token data sample did not establish a source market observation timestamp, so the UI labels freshness accordingly.

## Solana

`evidence/rpc_probe.json`: all six candidate mint accounts returned on mainnet with Token-2022 as owner. OpenAI Republic has 2 decimals; OpenAI Tessera 9; OpenAI PreStocks 9; SpaceX Republic candidate 2; SpaceX PreStocks 9; SpaceX Tessera 9. The historical block request in the inherited probe was unrelated to AssetRights and failed due to transaction version support, not mint verification.

The PreStocks SpaceX mint appears in its issuer-hosted 17 June 2026 attestation. The [PreStocks OpenAI product page](https://prestocks.com/openai) links its exact mint to a Solana explorer and carries the issuer's product rights disclaimer; the address matches CoinGecko and the finalized RPC observation. Tessera's [official on-chain programs document](https://docs.tessera.pe/technicals/on-chain-programs) identifies both T-SpaceX and T-OpenAI mints. Both Tessera mint and freeze authorities in that document match the finalized RPC observations. These four identities are marked verified. Republic OpenAI still lacks a reviewed issuer-controlled mint reference.

The [Bitget preOPAI user confirmation](https://img.bgstatic.com/multiLang/events/preOPAI_User_Confirmation_EN.pdf) describes the Republic contingent payout note and its lack of OpenAI equity, voting and dividend rights, but does not publish a Solana mint. It is recorded as offering context, not as exact-mint rights verification.

## End-to-end check

The local server and deployed application returned a 200 JSON assessment for mint `PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh` with reviewed evidence, CoinGecko market context and a Solana finalized slot. The public example wallet `shakRDxyKwaBbduqZTZt8Q4etTALbDLnAANStv9TLH3` returned two small supported holdings via Solana RPC. An initial CoinGecko response lacked matching quotes; later paginated requests supplied quote coverage. Reference values are shown only when raw balance and decimals match the chain observation. This is a third-party public address, not an AssetRights-owned account.

On 12 December 2026 UTC, six signed-out production API responses passed validation against `public/openapi.json`. The production browser journey passed exact mint search, rights and evidence inspection, wallet lookup, historical event review, cross-origin RightsGate disclosure, and reduced-motion checks. See `scripts/validate_live_api.py` and `scripts/verify-journeys.mjs` for reproducible checks.

## Remaining validation

An issuer-controlled mint reference for Republic OpenAI, current Tessera redemption notices, PreStocks binding conversion terms, global API rate limiting, source freshness, licensing for third-party redistribution, and persistent reviewed event storage remain open. The public deployment and current first-party wallet quote path have been verified; neither establishes comprehensive market coverage.

Tessera's [25 November update](https://blog.tessera.pe/posts/the-gate-moved) says T-SpaceX divestment was underway and no start date had been announced as of 26 November. This historical statement is displayed in the product with its date and limitation. It does not verify completion or proceeds receipt.
