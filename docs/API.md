# AssetRights API v1

RightsGate by AssetRights delivers the same exact-mint disclosures as the investor platform. Embed the Web Component to display them in your product, or query the public read-only API to render your own disclosure UI.

Base path: `/api/v1`. The public developer endpoints below are read-only JSON and use the same registry and evaluation code as the public application. [OpenAPI 3.1 schemas](../public/openapi.json) describe requests, responses, and errors. This early API has no stability guarantee; version `v1` will preserve response meaning while additive fields may be introduced. No authenticated CoinGecko key is accepted from a client.

| Route | Purpose | Main errors |
| --- | --- | --- |
| `GET /assets?q=SpaceX` | Search supported assets, including exact mint | 400 long query |
| `GET /assets/{mint}` | Exact mint assessment with rights, evidence, market coverage metadata and chain status | 404 unsupported mint |
| `GET /assets/{mint}/events` | Reviewed issuer event history | 404 unsupported mint |
| `GET /assets/{mint}/versions` | Dated assessment versions | 404 unsupported mint |
| `GET /wallet/{address}` | Read-only wallet holdings verified through Solana RPC | 400 invalid address; 503 provider failure |
| `GET /evidence` | Research and issuer source register | — |

Asset identity states: `verified` means an issuer-controlled mint reference was found and cross-checked; `cross_checked` means CoinGecko and Solana agree but issuer mint publication remains pending. Rights use `yes`, `no`, `conditional`, or `unknown`.

The asset assessment API provides CoinGecko coverage metadata without raw price or liquidity values. In the public application, market values are reference information. `retrievedAt` marks AssetRights retrieval, not the market observation time. `marketTimestamp: null` means source freshness is not established. `blockchain.slot` is the finalized Solana context slot. `assessmentSource` distinguishes a reviewed Neon input, the committed baseline and unavailable current assessment data. Evidence records include original URL, organization, publication date where known, section, scope, interpretation, limitation, and access date.

Wallet lookup requests CoinGecko balance pages with 100 records per page, up to 10 pages, and independently reads Solana token accounts. `marketCoverage` is `partial` if CoinGecko reports more holdings than the bounded lookup retrieved; `complete` covers the provider-reported set, not every Solana token account. If CoinGecko fails, `marketCoverage: unavailable` preserves Solana-verified holdings and rights while all reference values remain null. A market quote is used only when CoinGecko's raw balance and decimals equal the finalized Solana balance. Each supported holding also includes its registry name and an `entitlement` assessment from the same deterministic engine used by the exact-mint API; `ruleMonitored` identifies reviewed entitlement rules, while `deadline: null` means no deadline is verified. `unrecognizedMintCount` counts distinct positive-balance mints without an assessment and excludes empty token accounts. `exposureByIssuer` and `exposureByUnderlying` sum quoted reference values with decimal arithmetic; `quotedHoldingCount` identifies incomplete groups. `marketUpdatedAt` comes from CoinGecko's Solana network record and may be null. Wallet addresses are not retained by AssetRights.

The developer page includes a live request and a working [RightsGate disclosure component](../src/components/rights-gate-disclosure.tsx) that fetches the same assessment API as the public asset view. An external React application can copy the component and pass `mint` plus `apiBaseUrl="https://assetrights.vercel.app"`; the exact-mint assessment route permits cross-origin read-only requests. This integration presents disclosures without executing a trade. API clients should handle market or blockchain objects with `status: unavailable` without treating an assessment as fully refreshed. CoinGecko commercial API access is server-side and is not proxied. The wallet API returns holding-specific reference values for the first-party experience; broader third-party reuse of CoinGecko-derived data requires a separate licensing determination.

## External RightsGate web component

The standalone [RightsGate widget](../public/rightsgate-widget.js) runs in any browser application without importing AssetRights application state or styling. It accepts an exact Solana mint, fetches `GET /api/v1/assets/{mint}` from the widget script's origin, and renders identity, rights, restrictions, entitlement status and source links in a shadow root. It never requests signatures or executes a purchase. The [integration playground](https://assetrights.vercel.app/rightsgate-integration-example.html) uses the public API to populate token choices and embeds this same script in a sample pre-purchase screen. It is an example application, not a wallet partnership.

```html
<script defer src="https://assetrights.vercel.app/rightsgate-widget.js"></script>
<asset-rights-gate mint="PreANxuXjsy2pvisWWMNB6YaJNzr7681wJJr2rHsfTh"></asset-rights-gate>
```

Set or change the `mint` attribute to load another exact asset. An invalid mint shows a local validation error; an unsupported mint returns an explicit unsupported state. The widget handles HTTP 429 and provider errors without substituting data. The host site's Content Security Policy must allow the widget script and `connect-src https://assetrights.vercel.app`. The exact-mint assessment API permits cross-origin GET; the wallet API does not opt into cross-origin browser access. Public API response semantics are versioned under `/api/v1`, with additive fields possible. Review the [OpenAPI specification](../public/openapi.json) before integrating.

The host can set `--rightsgate-ink`, `--rightsgate-surface`, and `--rightsgate-accent` CSS custom properties on the element. Keep sufficient contrast when customizing these values. The widget has compact one-column behavior below 480 px and respects reduced-motion preferences.

Provider-backed routes currently have a process-local request guard (120 assessments and 30 wallet lookups per minute); HTTP 429 includes `Retry-After: 60`. This guard is not a distributed production rate limit. Wallet responses are `private, no-store`, and CoinGecko wallet calls are not cached by AssetRights.

## Private in-app monitoring endpoints

The first-party application also uses `GET`, `POST`, and `DELETE /api/v1/me/watchlist`, plus `GET`, `PATCH`, and `DELETE /api/v1/me/notifications`. These use a signed, HttpOnly anonymous cookie; mutation requests require the same origin. `PATCH` marks a viewer-owned notice read. Adding a supported asset creates an in-app monitoring subscription, removing it unsubscribes, and deleting notifications erases the private viewer record and all linked watchlists and notices. These endpoints are not the public embeddable RightsGate interface. They return 503 when Neon storage is unavailable. No email delivery is configured.
