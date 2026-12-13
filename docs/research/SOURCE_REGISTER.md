# Source register — updated 13 December 2026 UTC

Labels: **P** = issuer/platform primary statement or official docs; **T** = third-party published finding; **L** = local direct observation. Current-page text can change after this date. A source does not verify a different source's legal or on-chain claim.

| ID | Type | Source | Used for | Limitation |
| --- | --- | --- | --- | --- |
| S01 | P | [CoinGecko 9 Dec notice](https://status.coingecko.com/info_notices/416086) | Solana wallet announcement | Announcement, not authenticated response |
| S02 | P | [CoinGecko API index](https://docs.coingecko.com/llms.txt) | Endpoint discovery | Documentation can precede entitlement |
| S03 | P | [RWA API guide](https://www.coingecko.com/learn/tokenized-rwa-data-api-guide) | RWA workflow and issuer comparison | Marketing/how-to material |
| S04 | P | [CoinGecko API rate/error guide](https://docs.coingecko.com/docs/errors-and-rate-limits) | Rate and status meaning | Numeric paid limit plan-specific |
| S06 | P | [Tessera binding terms](https://terms.tessera.pe/) | Loan structure, eligibility, event/window/forfeiture | Revised 11 Dec; official status disclosure unresolved |
| S07 | P | [Tessera SpaceX blog, 2 Dec status](https://blog.tessera.pe/posts/if-tesla-becomes-spacex) | Dated no-start-date statement | Not binding; not current status |
| S08 | P | [Republic IPO Prime](https://republic.com/ipo-prime) | Note structure and non-US/Bitget venue | Specific note terms not obtained |
| S09 | P | [Bitget preSPCX completed settlement](https://www.bitget.com/support/articles/12560603902732) | Custodial conversion event | Does not establish self-custody entitlement |
| S10 | P | [Bitget split notice](https://www.bitget.com/support/articles/12560603884442) | Historical 1:5 unit change | Venue-specific |
| S11 | P | [PreStocks homepage](https://prestocks.com/) | Economic exposure / rights and US exclusion | Marketing and participant wording; full contract not obtained |
| S12 | P | [PreStocks SpaceX page](https://prestocks.com/spacex) | Corporate-action/conversion state | Inconsistent indexed and open renders |
| S13 | P | [PreStocks-hosted attestation](https://prestocks.com/documents/spacex-prestocks-attestation-report.pdf) | SpaceX mint and one-share-equivalent claim | Review date 17 June; not live chain state |
| S14 | P | [CoinGecko OpenAI PreStocks](https://www.coingecko.com/en/coins/openai-prestocks-2), [SpaceX PreStocks](https://www.coingecko.com/en/coins/spacex-prestocks-2) | Migrated IDs/mints; public classification | Public page fields may not be API fields |
| S15 | T | [Solscan OpenAI PreStocks](https://solscan.io/token/PreweJYECqtQwBtpxHL171nL2K6umo692gTm7Q3rpgF), [SpaceX PreStocks](https://solscan.io/token/PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh) | Displayed Token-2022, decimals and vault | Explorer view, not independent RPC evidence |
| S18 | T | [GridFi](https://gridfi.app/), [RWA.xyz](https://app.rwa.xyz/), [RWA Sonar](https://rwasonar.com/watch.html) | RWA competition | Public feature claims, not account tests |
| S20 | L | [API probe](../../evidence/api_probe.json), [RPC probe](../../evidence/rpc_probe.json) | Authenticated HTTP and mainnet mint-account reads on 12 Dec | See [live validation](../LIVE_VALIDATION.md); issuer authorization remains separate |
| S21 | L | `npm test` | Deterministic entitlement and decimal arithmetic checks | Controlled fixtures, not a live holder action |
| S22 | P | [Tessera, The Gate Moved](https://blog.tessera.pe/posts/the-gate-moved) | Historical T-SpaceX divestment progress and no start date as of 26 Nov | Issuer statement, not independent proof of proceeds receipt or current status |
| S23 | P | [Tessera on-chain programs](https://docs.tessera.pe/technicals/on-chain-programs) | Official T-SpaceX, T-Kalshi and T-OpenAI mint and authority references | T-Kalshi exact account matched finalized Solana RPC on 13 Dec; does not verify collateral or eligibility |
| S24 | P | [PreStocks OpenAI product page](https://prestocks.com/openai) | Product-header Solana mint link and issuer footer rights statement, checked 12 Dec | Identifies the mint and issuer-stated rights; binding OpenAI redemption terms and backing remain unverified |
| S25 | P | [Bitget preOPAI user confirmation](https://img.bgstatic.com/multiLang/events/preOPAI_User_Confirmation_EN.pdf) | Page 1 describes Republic note and absence of OpenAI ownership/voting/dividends; checked 13 Dec | No Solana mint in the document; exact-mint rights remain unknown |
| S26 | P | [Tessera, How T-Tokens Are Actually Structured](https://blog.tessera.pe/posts/how-t-tokens-are-actually-structured) | Issuer's 15 June 2026 explanation explicitly covers T-Kalshi loan participation and lack of direct equity, voting or dividends | Explanatory statement; 11 Dec binding terms and any series-specific additional terms govern |
| S27 | L | Finalized Solana `getAccountInfo` for `TKLSidmLVt3cqGaaodG8tyRzoANfQwoh67AccjmubeZ` | Token-2022 mint, nine decimals, Tessera-published mint/freeze authorities, slot 480952835 on 13 Dec 2026 | Token state, not legal rights or reserve proof |
| S28 | L | Authenticated CoinGecko exact-mint token read, 13 Dec 2026 | `tessera-kalshi-tokenized-share` coin ID matched the official mint | Market identity cross-check, not issuer rights |
| S29 | L | `scripts/discover_solana_rwas.py`, 13 Dec 2026 | 34 issuer records, 1,433 distinct Solana mints in a bounded authenticated inventory | Discovery only; local full snapshot is ignored from Git and not redistributed |

No credentials, raw authenticated response body, or private wallet material are in this register.
