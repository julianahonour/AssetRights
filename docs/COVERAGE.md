# Asset coverage and verification

AssetRights separates discoverable Solana representations from reviewed investor-rights assessments.

## CoinGecko discovery

On 13 December 2026 UTC, the authenticated [CoinGecko RWA issuer endpoints](https://docs.coingecko.com/demo/reference/rwas-markets) returned 34 issuer records. A bounded read-only inventory of `/rwas/issuers/{id}` completed all 34 and initially found 1,433 distinct Solana mint listings across 14 issuer families. A later complete refresh returned 1,432: the earlier Atkore (Ondo Tokenized) listing was absent. No duplicate Solana mint was present in either observation. The initial largest listed families were xStocks (842), Ondo Finance (481), and Backpack Securities (78). These numbers describe CoinGecko issuer-token records at dated observation times. They are not AssetRights rights assessments, issuer confirmations or blockchain account validations.

The authenticated inventory script is `scripts/discover_solana_rwas.py`. It saves a local sanitized working snapshot at `evidence/solana_discovery.json`, which is ignored by Git because CoinGecko's [API licensing guidance](https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses) distinguishes product display from dataset distribution. The public Asset Explorer uses a bounded server-side CoinGecko query and displays at most 20 matching records per page with attribution; it does not publish the complete API response or the working snapshot. The server cache refreshes hourly. If any issuer query fails, the explorer labels discovery as partial. If discovery is unavailable, the reviewed AssetRights registry remains visible.

CoinGecko's `/rwas/list` includes non-tokenized assets and is not a Solana mint inventory. Its [RWA API guide](https://www.coingecko.com/learn/tokenized-rwa-data-api-guide) says the list is a single call, while `/rwas/markets` supports pagination and excludes non-tokenized records by default. The implemented discovery pipeline uses the issuer token `platforms.solana` field to avoid treating an underlying RWA listing as a Solana token.

## Review tiers

| Tier | Meaning | Current basis |
| --- | --- | --- |
| CoinGecko listed | CoinGecko issuer record supplies a Solana mint address | 1,432 distinct mints at the latest 13 December refresh; the explorer refreshes hourly |
| Blockchain identity checked | Finalized Solana RPC confirms a token mint account | Six published AssetRights profiles; broader catalogue verification pending |
| Issuer mint confirmed | Issuer-controlled source identifies that exact mint | Five published profiles: three Tessera and two PreStocks |
| Rights assessed | Reviewed issuer evidence is attached to the exact asset | Six profiles, including one with unresolved issuer mint confirmation |
| Entitlement conditions monitored | Reviewed deterministic conditions and source checks exist | Tessera series; only T-SpaceX has a published historical event trace |

Republic OpenAI remains cross-checked through CoinGecko and Solana but lacks an issuer-controlled mint reference. The Bitget/Republic note confirmation is contextual offering evidence and does not establish that the listed Solana mint is the offered note. No newly discovered xStocks, Ondo or other issuer asset inherits a legal profile from its symbol, issuer name or underlying company.

T-Kalshi was added after [Tessera's exact mint register](https://docs.tessera.pe/technicals/on-chain-programs) and [11 December terms](https://terms.tessera.pe/) were checked against finalized Solana RPC and CoinGecko's exact-mint token ID. The reusable Tessera rights profile applies across three exact, separately issued series; issuer-specific event status remains independent. No Kalshi redemption start or holder deadline is verified.

Market quote availability is checked for an exact supported mint when requested. A CoinGecko issuer listing does not establish a current executable quote. Issuer-supplied terms determine legal rights; Solana token controls do not.
