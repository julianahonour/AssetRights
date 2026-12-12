# Security and privacy

AssetRights is a read-only intelligence service. It does not sign transactions, request seed phrases, store wallet searches, execute trades, or perform redemption. The public wallet example is a third-party address used only to demonstrate read-only lookup.

## Trust boundaries

| Input | Boundary | Current control | Remaining limitation |
| --- | --- | --- | --- |
| Asset names and symbols | User to registry search | Local exact-mint registry; no rights inherited from a symbol | Coverage is intentionally narrow |
| Wallet address | Browser to API and provider | Base58-shaped input validation, HTTPS provider calls, no application persistence, private no-store response | Public address may appear in infrastructure access logs; validation does not prove curve membership |
| CoinGecko response | External service to server | API key held server-side; exact coin ID conflict check; quote used only when raw balance and decimals match Solana | Provider freshness and coverage can be incomplete |
| Solana RPC response | External service to server | Finalized mint and token-account reads, HTTPS only, classic SPL and Token-2022 | Public RPC can be unavailable or rate limited; issuer identity is not inferred from account state |
| Issuer documents and blog index | External source to reviewed registry | Fixed allowlist, size limit, redirect rejection, content hash, manual review before rule changes | Source authenticity depends on the issuer-controlled domain and review; baseline hashes are change detectors, not proof of legal meaning |
| Holder-action rule | Reviewed evidence to public assessment | Deterministic prerequisites; no deadline without verified start | Current issuer event status after 2 December is unresolved |

## Implemented controls

- `.env.local` and `.vercel/` are ignored. The CoinGecko credential is a sensitive Vercel production variable and is never included in client bundles or responses.
- Server requests have 12-second timeouts. Source checks have 20-second timeouts and a 1 MB response limit.
- The API and pages expose unavailable and unknown states instead of substituting successful data.
- Standard security headers include content type protection, a referrer policy, frame denial, a permissions policy and a Content Security Policy.
- Public APIs expose a process-local request guard; wallet responses use `private, no-store`.
- Source URLs are fixed in code. No API accepts arbitrary URLs for server-side fetching.
- Browser watchlists use local storage only. No server account or notification subscription exists.
- The exact-mint rights assessment API permits cross-origin GET requests for public, source-linked disclosure data. The wallet endpoint does not opt into cross-origin browser reads.
- The source-monitoring workflow has read-only repository permission and stores hash metadata rather than full issuer documents.

## Open risks before production maturity

The process-local request guard does not enforce a global rate limit across serverless instances. The CSP permits inline scripts and styles for the current Next.js implementation. There is no persistent review database, automatic event ingestion, notification delivery, or audit log for published rights changes. Issuer pages can change and may not be binding documents. A compromised issuer domain or mistaken manual interpretation could still affect an assessment. These risks must be addressed before the service is described as production-grade investor infrastructure.

Report a security issue privately through the repository owner; do not include API credentials, private keys, or wallet secrets in a public issue.
