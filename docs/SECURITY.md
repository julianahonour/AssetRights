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
- CoinGecko and Solana requests have 12-second timeouts. Invalid CoinGecko decimal quotes are discarded before public display or valuation. Each monitored issuer request has an eight-second timeout, a 512 KB response limit and redirect rejection.
- The API and pages expose unavailable and unknown states instead of substituting successful data.
- Standard security headers include content type protection, a referrer policy, frame denial, a permissions policy and a Content Security Policy.
- Public APIs expose a process-local request guard; wallet responses use `private, no-store`.
- Source URLs are fixed in code. No API accepts arbitrary URLs for server-side fetching.
- Anonymous watchlists, opt-in in-app subscriptions and notification records use Neon. The signed, HttpOnly viewer cookie is scoped to this site. Mutation routes require a same-origin request. The Monitor view supports unsubscribe and deletion of viewer data.
- The exact-mint rights assessment API permits cross-origin GET requests for public, source-linked disclosure data. The wallet endpoint does not opt into cross-origin browser reads.
- The source-monitoring workflow has read-only repository permission and signs its invocation provenance. Its manual production run on 15 December matched a persisted Neon run; the 30-minute schedule is configured but has not yet produced independently verified execution evidence. The monitor retains normalized text privately for version comparison. Detected changes remain pending review. Protected review routes require an independent bearer secret, verify exact asset and registered source applicability, and record reviewer notes. Approved assessment inputs pass through the deterministic engine and are written with event and notification records in a serializable transaction. Public entitlement-bearing assessments fail closed if the current Neon record cannot be read.
- Notification read updates are scoped to the signed viewer cookie and require the same origin. A controlled historical replay verified one private delivery, read persistence and duplicate prevention; it was deleted afterward.

## Open risks before production maturity

The process-local request guard does not enforce a global rate limit across serverless instances. The CSP permits inline scripts and styles for the current Next.js implementation. A genuine newly reviewed source change has not exercised the approval transaction or live notice delivery; email delivery is not configured. The new approval route updates reviewed event facts under the existing Tessera rule but cannot replace a materially amended binding rule without a separately reviewed engine change. The source monitor checks a narrow allowlist rather than all supported issuers. Issuer pages can change and may not be binding documents. A compromised issuer domain or mistaken manual interpretation could still affect an assessment. These risks must be addressed before the service is described as production-grade investor infrastructure.

Report a security issue privately through the repository owner; do not include API credentials, private keys, or wallet secrets in a public issue.
