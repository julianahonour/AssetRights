# CoinGecko API validation — 12 December 2026 UTC

## Observation boundary

The local `.env.local` contains `COINGECKO_PRO_API_KEY`; its value was neither displayed nor written to evidence. `python3 scripts/validate_api.py` attempted 30 authenticated requests. Every request failed at DNS resolution (`[Errno -3] Temporary failure in name resolution`), before an HTTP response. Thus **no live HTTP status, schema, rate header, plan entitlement, timestamp or API mint value was observed**. `evidence/api_probe.json` preserves request paths, parameters, UTC attempt times and the errors. A null `status` is not a 401, 403, 429 or endpoint failure. The published schemas below are documentation, not sanitized live responses.

The [9 December CoinGecko notice](https://status.coingecko.com/info_notices/416086) says balances and transfers now cover Solana, joining trades and PnL. The [official wallet guide](https://www.coingecko.com/learn/track-crypto-wallet-transactions-balances-pnl) says all four endpoints require Analyst or above. Actual access with this credential remains untested.

| Requested operation | Pro path under `/api/v3` | Documented shape / caveat | Attempted HTTP status |
| --- | --- | --- | --- |
| RWA list | `GET /rwas/list` | Array of `id`, `symbol`, `name`, `asset_type`; includes non-tokenized assets | none: DNS |
| RWA markets | `GET /rwas/markets` | Paginated array; `tokenized_market_data` price, cap, volume, `last_updated`; non-tokenized excluded by default | none: DNS |
| RWA by ID | `GET /rwas/openai-pre-ipo?tokens=true&tokenized_market_data=true` | `tokens` objects, underlying metadata, aggregate tokenized market data; exact ID must be confirmed from list | none: DNS |
| Issuer list | `GET /rwas/issuers/list` | Array of issuer ID and name | none: DNS |
| Issuer detail | `GET /rwas/issuers/republic` | Market cap, volume, token IDs and `platforms`; issuer ID is provisional until list readback | none: DNS |
| RWA tickers | `GET /rwas/openai-pre-ipo/tickers` | CEX and DEX tickers with venue, prices and volume | none: DNS |
| RWA history | `GET /rwas/openai-pre-ipo/market_chart?vs_currency=usd&days=7` | `tokenized_prices`, `tokenized_market_caps`, `tokenized_total_volumes` as timestamp/value arrays | none: DNS |
| Solana balances | `GET /onchain/wallets/{address}/balances?networks=solana` | Current token quantity, USD price/value and liquidity; a snapshot | none: DNS |
| Solana transfers | `GET /onchain/networks/solana/wallets/{address}/transfers` | Cursor paginated token moves; native SOL transfers excluded | none: DNS |
| Solana trades | `GET /onchain/networks/solana/wallets/{address}/trades` | Cursor paginated landed trades; `from`+`to` window max 30 days | none: DNS |
| Solana PnL | `GET /onchain/wallets/{address}/pnl?networks=solana` | Lifetime token PnL, per network/token; excludes network fees and native SOL | none: DNS |
| Historical SOL/USD | `GET /coins/solana/market_chart/range` for 15 Sept 2026 14:00–15:00 UTC | Timestamp/price pairs; Analyst historical precision is hourly, so minute-exact valuation is unavailable | none: DNS |
| Exact mint market | `GET /onchain/networks/solana/tokens/{mint}` for six public-page candidates | Price, volume, reserve, cap, last trade timestamp and top pools where indexed | none: DNS |
| Token info/security | `GET /onchain/networks/solana/tokens/{mint}/info` for six public-page candidates | Metadata; security field coverage for these mints unverified; mint authorities and extensions require RPC | none: DNS |
| Coin-to-mint resolution | `GET /coins/{id}` for six requested IDs | `platforms.solana` is the API field to compare character for character with issuer and RPC | none: DNS |

The path and documented shape sources are [RWA list](https://docs.coingecko.com/reference/rwas-list), [markets](https://docs.coingecko.com/reference/rwas-markets), [by ID](https://docs.coingecko.com/reference/rwas-id), [issuer list](https://docs.coingecko.com/reference/rwas-issuers-list), [issuer detail](https://docs.coingecko.com/reference/rwas-issuers-id), [tickers](https://docs.coingecko.com/reference/rwas-id-tickers), [history](https://docs.coingecko.com/reference/rwas-id-market-chart), [balances](https://docs.coingecko.com/reference/wallet-token-balances), [transfers](https://docs.coingecko.com/reference/wallet-token-transfers), [trades](https://docs.coingecko.com/reference/wallet-trades), [PnL](https://docs.coingecko.com/reference/wallet-pnl), [onchain token data](https://docs.coingecko.com/reference/token-data-contract-address) and [token info](https://docs.coingecko.com/reference/token-info-contract-address).

`/rwas/{id}` returns metadata alone by default; `tokens=true` and `tokenized_market_data=true` must be explicit. RWA market figures represent aggregate tokenized markets, not underlying stock spot prices. The historical endpoint documents stock/ETF availability from 1 July 2025, daily and hourly intervals, and 5-minute data only on Enterprise. [Official history docs](https://docs.coingecko.com/reference/rwas-id-market-chart). Paid plan rate limits depend on plan; the [error guide](https://docs.coingecko.com/docs/errors-and-rate-limits) documents 429 and that even 4xx/5xx requests count. No actual numeric Analyst limit or response headers were observed.

**Issuer-page boundary:** CoinGecko public coin pages show rights questions, often marked “Unknown.” The official issuer-detail response example contains market fields and tokens/platforms. It does not establish that page-level legal classifications are API fields. Do not build entitlement logic from those labels until observed in authenticated responses and reconciled to issuer terms. [Issuer API example](https://docs.coingecko.com/reference/rwas-issuers-id); [PreStocks public page](https://www.coingecko.com/en/coins/openai-prestocks).

## Rerun

`python3 scripts/validate_api.py` requires outbound DNS/HTTPS. It reads the existing environment key, saves only schemas and selected public identifiers, never raw response bodies or headers other than rate fields. Inspect `evidence/api_probe.json` for each HTTP status, schema and `last_updated`; resolve issuer IDs from `/rwas/issuers/list` before trusting issuer detail results. Recheck credential plan and rate headers without printing the key. API network access is an unresolved blocker.
