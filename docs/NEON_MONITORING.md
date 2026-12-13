# Neon persistence and scheduled monitoring

AssetRights uses Neon PostgreSQL for private watchlists, in-app subscriptions and notifications, issuer source versions, reviewed events, entitlement condition records, and assessment history. The reviewed asset registry and rights engine remain the current production baseline. A source change never changes a holder-action assessment automatically.

## Free-tier setup

Create a Neon Free PostgreSQL project in a region near the Vercel project. In Neon **Connect**, copy two connection strings for the same production branch and database:

| Environment variable | Neon connection | Use |
| --- | --- | --- |
| `DATABASE_URL` | **Pooled** host containing `-pooler`, with `sslmode=require` | Vercel request and cron handlers via Neon's HTTP serverless driver |
| `DATABASE_URL_UNPOOLED` | **Direct** host without `-pooler`, with `sslmode=require` | Optional explicit one-time migration and seed connection |

Keep URLs server-side only. The runtime validates the pooled host and TLS mode. The migration scripts derive the direct host from the pooled URL when `DATABASE_URL_UNPOOLED` is absent. A separate direct URL is therefore not required for the current Neon project. `DATABASE_URL_UNPOOLED` is not read by public request handlers. Do not use a `NEXT_PUBLIC_` prefix. Add the pooled URL to the ignored local `.env.local` and to the Vercel **Production** environment. Migrations run locally and do not need a direct URL in Vercel.

Generate three independent, random secrets of at least 32 characters and set them in Vercel **Production**:

- `CRON_SECRET`: Vercel sends it as `Authorization: Bearer …` to the daily monitor route. The route rejects missing or invalid values.
- `SESSION_SECRET`: signs anonymous private viewer cookies. Keep this stable across deployments or existing watchlists become inaccessible.
- `REVIEW_ADMIN_TOKEN`: authorizes manual promotion of a detected document change into a reviewed **context-only** event. Keep it out of browser code and logs.

For local development, put these secrets in `.env.local`. Do not paste them into issues, commits, screenshots, or chat. Rotate all affected values if exposed. The CoinGecko key and Solana RPC configuration remain separate.

Run:

```bash
npm install
node --env-file=.env.local scripts/migrate-db.mjs
node --env-file=.env.local --import tsx scripts/seed-reviewed.ts
```

The migrations are idempotent; the seed does not replace existing reviewed records. Apply migrations before enabling `DATABASE_URL` in production. The seed copies only the existing reviewed Tessera baseline into Neon, including its versioned assessment input. The baseline says redemption conditions are unresolved and establishes no deadline.

## Monitoring operation

`vercel.json` configures one daily production cron invocation at `09:17 UTC`. Vercel Hobby may invoke it within the scheduled hour; this is not a real-time alert service. The handler checks three allowlisted issuer pages with an eight-second timeout and a 512 KB response cap. It stores document hashes, check times, failures, and pending observations in Neon. A first observation establishes a baseline; later content changes create a pending review record. Formatting changes may create false positives, so each change requires human review.

Migration `0003_document_history.sql` retains normalized source text privately so later changes can show a short before/after passage. The Evidence Center lists version hashes, retrieval times, review states, and any detected excerpts. Initial versions from before this migration have only their earlier excerpts until their next unchanged source check. The monitor does not interpret a text change as a contractual amendment. Reverting to a previously seen hash does not create a second document version; source check times remain recorded separately.

Use the original `POST /api/internal/review-event` endpoint only after inspecting the source and comparing the versions. It accepts an observation UUID, exact supported asset, a dated source-backed summary, registered evidence references, and a reviewer note. It publishes a **context-only** event and creates deduplicated in-app notifications for matching active subscriptions. That route cannot mark an entitlement condition satisfied or open a redemption window.

Migration `0004_reviewed_assessment_inputs.sql` adds versioned reviewed event facts, reviewer notes, observation uniqueness and monitoring invocation metadata. The protected `GET /api/internal/review-queue` lists pending observations with source excerpts; `POST /api/internal/review-queue` rejects one with an audit note. `POST /api/internal/review-condition` accepts an exact asset, a pending Tessera announcement observation, a newly registered issuer evidence record, reviewed condition facts and a reviewer note. It runs the deterministic evaluator and writes the input, reviewed event, assessment version, review decision and subscribed in-app notices in one serializable transaction. It cannot approve holder-specific eligibility, change binding Tessera terms or treat an unreviewed page change as an action window. A material terms amendment still requires a separate reviewed rule implementation before an affirmative action can be published.

The asset view, RightsGate API, wallet holdings, Entitlement Monitor and Evidence Center now read the latest reviewed input through one assessment service. If Neon is unavailable, entitlement-bearing assets fail closed to review required. The public assessment API exposes `assessmentSource` so clients can distinguish a reviewed database input from the committed baseline or provider unavailability. No positive condition update has been published.

The browser watchlist creates an anonymous, signed, HttpOnly cookie. Adding a supported asset opts into in-app reviewed-event notices for that asset. Removing the asset unsubscribes. The Monitor page offers persistent read status and deletion of the viewer, watchlist, subscriptions, and notifications. No email address or wallet signature is collected. Clearing the cookie without using deletion makes the private records inaccessible; data retention and cleanup policy remain to be finalized.

## Verification gate

Before calling persistence operational, verify the migration and seed against the actual Neon branch, then check:

1. The unauthorized cron route returns 401 and an authorized invocation records a monitoring run.
2. A repeated unchanged source check creates no duplicate observation.
3. A changed source creates a pending observation and leaves the holder-action assessment unchanged.
4. A reviewed context event appears in the API and Monitor page, and one notification appears for each subscribed viewer.
5. Watchlists and notifications survive a deployment and can be deleted.

On 13 December 2026, the local pooled TLS connection succeeded; three migrations applied; two historical events, one unresolved assessment, one condition definition, and three issuer sources were seeded. A local production server saved and removed a private watchlist across separate requests, returned an empty notification list, and deleted the test viewer. Three source-check runs each checked all three allowlisted sources with no failures. The database contains three first-observation document versions and zero change observations. A production browser journey confirmed a watchlist persisted across requests and was deleted afterward. An automatic Vercel Cron invocation has not been distinguished from manual runs: historical function invocation logs require a paid Observability add-on, which was not enabled. The separate GitHub Actions source check remains available as an additional drift signal.

The fourth migration and seed applied later on 13 December. A local production-mode journey and protected queue check passed against Neon. A controlled historical replay created one in-app notice for a temporary private viewer from the already reviewed 2 December Tessera event; duplicate insertion produced one notice, another viewer could not mark it read, read state persisted, and the temporary viewer was deleted. This was a mechanism check, not a newly occurring issuer event or production-wide notification delivery. No source-change observation is pending, so the new approval transaction has not been exercised with a genuine issuer update. The Cron handler now records whether a request carried the configured schedule header; that header is operational metadata, not independent proof of a scheduled invocation.
