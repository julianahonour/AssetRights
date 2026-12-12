# Engineering checkpoint

Updated 2026-12-13 Lagos time (2026-12-12 UTC). Branch: `main`; remote: `origin` (`julianahonour/AssetRights`). This is a verified implementation milestone, not the final acceptance gate.

## Completed

- Recovered AssetRights research reports, sanitized probes, source register, research fixtures and reproducible read-only scripts from the prior workspace.
- Read official Analytics, Data & Media requirements and the primary SEC, CSA, CoinGecko, and Tessera materials.
- Isolated prior DNS failure to the command sandbox: CoinGecko HTTPS responds outside it.
- Ran authenticated CoinGecko probe: 28 HTTP 200 and two HTTP 404 across 30 requests. See `evidence/api_probe.json`.
- Ran Solana mainnet RPC: all six candidate mint accounts returned Token-2022 owners and parsed decimals. See `evidence/rpc_probe.json`.
- Read Tessera Section 2.2: issuer receipt of full divestment proceeds and an announced Redemption Start Date govern an eventual 90-day holder burn/claim window. No current open window established.
- Built the Next.js public application, exact mint registry, deterministic entitlement engine, server-side provider adapters, read-only wallet lookup, RightsGate views, comparison, Evidence Center, monitor condition trace, and v1 API.
- Verified the local production API returns evidence, a live CoinGecko token response and finalized Solana mint state for the issuer-confirmed SpaceX PreStocks mint. A public wallet read returned two small supported holdings; matching market quotes were unavailable and omitted.
- Twelve TypeScript mechanism tests, six recovered Python research tests, and the production build passed. Browser checks covered eight routes on desktop and 390 px mobile, with no page errors or horizontal overflow. An interactive journey verified exact mint search, evidence inspection, invalid wallet handling, two public example holdings, the API response and reduced-motion behavior.
- Added a reviewed historical T-SpaceX event record, an initial dated assessment version, event/version API routes, and a browser-local asset watchlist. The event is context only and cannot satisfy redemption conditions.
- Added restrained scroll reveal and a continuously looping principle strip. Browser verification confirmed matched loop geometry, reduced-motion disabling, and readable desktop/mobile layouts.
- Found Tessera's official on-chain programs document. T-SpaceX and T-OpenAI exact mints, mint authorities, freeze authorities and decimals matched finalized Solana RPC. Both identities are now verified. SpaceX comparison now includes live CoinGecko reference prices and pool reserve with explicit non-equivalence caveats.
- Added a manual fixed-allowlist Tessera terms version checker. Its initial local snapshot is content-hashed and pending review. The scheduled repository check is active; there is no persistent production assessment store.
- Corrected CoinGecko wallet pagination (100 records per page, bounded to 10 pages). The public example returned two supported holdings with quote coverage and issuer/underlying exposure using precise decimal sums. Scheduled GitHub Actions source-hash checks use committed Tessera terms and blog-index baselines and never auto-publish entitlement rules.
- Published OpenAPI 3.1 response schemas and validated six local live API routes against them. The latest browser journey verified two public-wallet holdings, quote coverage, exposure group views, historical event status, and reduced-motion behavior.
- Reviewed Tessera's 2 December issuer commentary and recorded its dated no-start statement as a second historical context event. The statement does not establish a current redemption status.
- Pushed verified source through commit `87c39a5` to the public `main` branch. GitHub registered the scheduled source workflow and its first manual run, `49032878167`, succeeded. Created the Vercel `assetrights` project, stored the CoinGecko key as a sensitive production-only variable, set the Next.js framework, and disabled Vercel Authentication for public access. Production deployment `dpl_6nki8GdyMrH4CjKeYtFDUAriGVSy` is live at `https://assetrights.vercel.app`.
- Verified the signed-out production homepage, asset search, assessment, Evidence API, live CoinGecko price, finalized Solana mint slot, and public example wallet with two supported holdings. Production browser checks covered eight routes on desktop and 390 px mobile with no page errors or horizontal overflow; full production journeys passed. Current GitHub-to-Vercel connection failed despite a public repository, so releases use the CLI.
- Production release commit `ba81e58` was pushed and deployed as `dpl_3BAz5438dUPKqzAkmDCXFviZsyX5`. The updated monitor page and live CoinGecko/Solana assessment were checked on the public alias. Production screenshots were refreshed. An internal 14.56-second browser motion recording is at `artifacts/internal-motion-verification.webm` (ignored local verification artifact, not an official demo).
- Added Tessera blog-index change detection to the scheduled source check; both current hashes were unchanged on 12 December 2026. Added explicit holder eligibility states so a verified window cannot automatically become a holder action. Asset assessment API now omits raw CoinGecko price/liquidity fields; attribution follows CoinGecko's current API guidance. Local build, eleven tests, six live API schema validations, and the browser journey passed.
- Release `a1c864d` was pushed and deployed as `dpl_F9gR7Gseg1NmFiMvx7VV7tARUbgF`. The expanded GitHub source check passed as run `49037257209`. Signed-out production checks confirmed attribution, two source checks, limited market API fields, a finalized Solana slot, two public-wallet holdings, and the full browser journey.
- Added a reusable RightsGate disclosure component to the Developer page. It fetches the exact-mint assessment and renders rights, restrictions, entitlement status, and source links. The assessment API now permits cross-origin GET requests for this public disclosure. A browser test from a fresh unrelated origin and desktop/mobile developer-page checks passed.
- Release `7b6c55f` was pushed and deployed as `dpl_DwJ6AozksZV5fFxyQ2axc8ZXRHjD`. The signed-out production browser journey passed, including the working RightsGate component and a cross-origin exact-mint disclosure request.
- Expanded the Evidence Center with a linked T-SpaceX assessment trace and downloadable event/version records. The monitor now shows both reviewed historical statements and the recorded assessment version. Eleven tests, build, browser journeys, and eight desktop/mobile routes passed locally.
- Release `5fabf36` was pushed and deployed as `dpl_7jaCM8ygWiyjbHqcXdWpxr5mvtzT`. The full production journey and eight desktop/mobile routes passed with no page errors or horizontal overflow. Actual monitor and Evidence Center screenshots were captured and visually reviewed.
- Final claim review downgraded the cross-checked OpenAI PreStocks mint to unknown ownership, voting and distribution rights until an issuer-controlled exact-mint source is found. The general issuer disclosure is recorded separately and cannot establish that mint's binding rights. Twelve tests and a live local API assessment passed.
- Release `d17a08b` was pushed and deployed as `dpl_4RJwVNapU4CaM5kpkyQdEt7kY6a9`. A signed-out production API request confirmed the partial asset now shows unknown rights.
- Six signed-out production API responses passed OpenAPI schema validation on the current deployment. The full production browser journey passed, including wallet exposure, historical entitlement evidence, cross-origin RightsGate integration, and reduced-motion behavior.
- The Solana mint adapter now rejects unexpected account owners, non-mint accounts, missing fields and invalid authorities. This change is local pending a new release; TypeScript checks and thirteen mechanism tests passed.

## Current blockers and next actions

1. Confirm issuer-controlled mint references for Republic OpenAI and PreStocks OpenAI. Tessera T-SpaceX and T-OpenAI were confirmed against official Tessera documentation and finalized RPC authorities; PreStocks SpaceX has an issuer-hosted attestation.
2. Keep CoinGecko discovery IDs current. The recovered Republic issuer and SpaceX RWA IDs were re-probed successfully; the obsolete Republic SpaceX coin slug remains excluded from supported assets.
3. Finish persistent event ingestion, reviewed event records, watchlists, notification decisions, and a production data store. The daily GitHub Actions source checks are operational; they detect drift for human review but do not update the public assessment automatically.
4. Add API response validation to repeatable integration checks; replace process-local provider request guards with a distributed production limiter; add source freshness, document review workflow, and deployment-grade security controls.
   Confirm licensing scope before inviting third-party reuse of wallet market values; see `docs/DATA_LICENSING.md`.
5. Complete richer but accessible motion, final responsive review, deployment automation if GitHub integration becomes available, and production audit. Confirm licensing and the exact competition deadline in the submission UI.
6. Conduct final source/security/product audit, push verified source, and prepare owner review. Official demo production remains blocked pending explicit approval.
7. Plan for the complimentary CoinGecko Analyst access ending on 31 December 2026; ongoing live provider coverage needs an authorized plan or replacement key.

## Evidence boundary

Prior synthetic tests are not live validation. The current live probes establish API reachability and mint account state; they do not establish contractual rights, current entitlement event, or issuer authorization for every mint. Historical block failure in the inherited RPC probe is unrelated to AssetRights.
