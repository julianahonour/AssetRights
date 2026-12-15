# Deployment

## Current reliability release

The existing AssetRights Vercel project is accessible as `julianahonour20-8470/assetrights` under `julianahonour20-8470s-projects`. Authenticated commands must use `--global-config /home/sopski/.vercel-accounts/assetrights` and the explicit project scope. The shared default Vercel configuration is reserved for KinShield and must not be used. The project has no Git repository connection, so GitHub pushes do not publish automatically. The user configured GitHub Actions secrets `DATABASE_URL_UNPOOLED` and `CRON_SECRET`. Migration 0006 applied and manual monitoring run 49471649951 matched its persistent Neon record. Scheduled executions 49489516782-1 and 49512055172-1 matched completed automatic Neon records on 15 December 2026. The existing Vercel domain, project and production environment variables are retained.

- Production application: https://assetrights.vercel.app
- Vercel project: `assetrights`
- Verified deployment: `dpl_3UC8zrUza6CmxNP8B6NvAvxPxBUo`, 13 December 2026 UTC
- Current production rollback target verified before this release: `dpl_23StD1H2DW5zSbzpE7Upap8QzmmT`, Ready with `assetrights.vercel.app` alias on 14 December 2026.
- Source commit: `8047fdf` on `main`

The Vercel project uses the Next.js framework preset. `COINGECKO_PRO_API_KEY` is stored as a sensitive production environment variable; it is never sent to the browser. `SOLANA_RPC_URL` is optional and defaults to Solana's public mainnet RPC endpoint. Vercel Authentication is disabled for signed-out public access. Neon Free PostgreSQL remains the database; the once-daily Vercel Cron has been removed. See [Neon monitoring](NEON_MONITORING.md) for the GitHub Actions cadence and production verification gates.

The Neon backend was deployed from commit `7f25ab1` as `dpl_G6NGQypB8n4re2sBKxRaBBs8jBER`. Production watchlist save, read and deletion and an authenticated source-check invocation succeeded. The motion frontend from commit `a6de229` was deployed as `dpl_CsXh4pu6bMr7TgcxataRiDFwJef2`. Release `e900be7` corrected an asynchronous watchlist loading race and clarified partial asset coverage; the full signed-out production browser journey passed, including a confirmed Neon save and later Monitor-page read. Three completed monitoring runs are recorded, but the historical Vercel invocation metadata required to distinguish an automatic run from manual checks is unavailable on the free tier. No paid add-on was enabled.

Release `8047fdf` added private source text retention and a public document-version view. Neon migration `0003_document_history.sql` applied before deployment. A subsequent authorized production monitor check completed all three issuer sources with zero changes and failures, populated text for all three stored versions, and the public Evidence Center rendered their timestamps and hashes. The production browser journey, six OpenAPI response checks, six-width motion check and 32 route/viewport checks passed. The browser recording at `artifacts/internal-motion-verification.webm` is an ignored local engineering artifact, not a submission demo.

The [hackathon access terms](https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data/) say complimentary Analyst API access ends on 31 December 2026. Continued live market and CoinGecko wallet coverage after that date requires an authorized replacement entitlement. The application reports provider unavailability rather than substituting historical values.

## Release procedure

1. Run `npm test` and `npm run build` locally.
2. Review staged files and scan for secrets before committing.
3. Push the verified commit to `main`.
4. Run `vercel --prod --yes` from the linked working tree.
5. Verify the signed-out production homepage, API, live market and chain observations, wallet lookup, and browser journeys with `BASE_URL=https://assetrights.vercel.app`.

GitHub-to-Vercel repository connection currently fails for this account, so a Git push alone does not publish a new Vercel build. Keep the deployed commit and Vercel deployment ID together in this document.

The current release passed the full signed-out production investor and developer browser journey, including keyboard skip navigation, exact-mint search, two genuine public-wallet holdings, asset-specific evidence links, visible mobile market and deadline status, a finalized Solana slot, and reduced-motion behavior. An earlier browser sweep checked 32 route/viewport combinations without page errors or horizontal overflow; its desktop and mobile monitor screenshots were visually reviewed. A signed-out Republic OpenAI API check confirmed its contextual document while identity and exact-token rights remain unresolved. The public wallet API reported 826 positive-balance unsupported mints at an earlier 13 December observation; this count can change.

The current deployment also passed a controlled local CoinGecko outage check: with an invalid API key, wallet lookup returned the two Solana-verified holdings and Tessera's unresolved entitlement state, with no market values. On production, the signed-out investor/developer browser journey passed and six live API responses validated against the current OpenAPI schemas. The current live public wallet still returned two supported holdings; coverage and unsupported-mint counts vary by observation.

The current Tessera condition record is consumed by the same assessment path across asset, wallet, monitor and API views. A signed-out exact-mint API read on deployment `dpl_Ge21XUur7F28YnK1C83epHupoLVR` returned `conditions_unresolved`, no deadline, five unique evidence references, and finalized Solana slot `480928973`.

Release `68af589` added the standalone RightsGate web component, a separate pre-purchase integration example, the server-side CoinGecko Solana issuer explorer, and a reviewed T-Kalshi profile. Production deployment `dpl_BA856oo9XSXgUNnw7g68Uqho5BoD` passed six signed-out API schema checks, the full investor/developer browser journey, and a widget test from a second origin. The exact T-Kalshi assessment returned KLSH Tessera Issuer Inc., unresolved redemption conditions, no deadline, and a finalized Solana slot. The initial complete catalogue response had 1,433 mints; a later complete refresh had 1,432 because the Atkore Ondo listing was absent. The public explorer showed 1,432 at verification time and updates with the provider.

## Monitoring

The source monitor executes the shared production monitoring engine through `https://assetrights.vercel.app/api/cron/monitor`. Manual run 49471649951 succeeded with 3 sources checked, 1 change and 0 failures; the Monitor page displayed matching Neon run `4cca65d8-bedb-4301-861b-732220fe2546` and manual provenance. GitHub Actions requests checks at minutes 07 and 37 UTC each hour (`7,37 * * * *`). Actual start times can vary. Vercel Cron remains disabled. The distinct CI workflow validates pull requests and pushes. Migration `0006_source_observations.sql` applied through the direct Neon connection secret. Both verified scheduled runs preceded the offset and each recorded three distinct sources, zero changes and zero failures. The offset requires no application deployment. See [Neon monitoring](NEON_MONITORING.md).

Text changes create pending review candidates only. Monitoring is not an automatic legal review service: an authorized reviewer must inspect source evidence, applicability and effective dates before any condition assessment or investor notification changes.
