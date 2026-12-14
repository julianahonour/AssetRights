import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import { PGlite } from "@electric-sql/pglite";
const { neonConfig } = createRequire(import.meta.url)("@neondatabase/serverless") as typeof import("@neondatabase/serverless");

// A fresh, in-memory database for each run. The adapter rejects every other database host.
const db = new PGlite();
const host = "isolated-replay-pooler.neon.tech";
process.env.DATABASE_URL = `postgresql://replay:replay@${host}/replay?sslmode=require`;
process.env.REVIEW_ADMIN_TOKEN = "isolated-replay-admin-token-local-only";
const hook = registerHooks({
  resolve(specifier, context, next) {
    return specifier === "server-only"
      ? next("node:assert/strict", context)
      : next(specifier, context);
  }
});
type Query = { query: string; params: unknown[] };
neonConfig.fetchEndpoint = `https://${host}/sql`;
neonConfig.fetchFunction = async (url, options) => {
  assert.equal(new URL(String(url)).hostname, host);
  const input = JSON.parse(String(options?.body)) as Query | { queries: Query[] };
  async function execute(connection: Pick<PGlite, "query">, query: Query) {
    const result = await connection.query(query.query, query.params, { rowMode: "array" });
    return {
      ...result,
      rows: (result.rows as unknown[][]).map(row => row.map(cell => {
        if (cell == null) return null;
        if (cell instanceof Date) return cell.toISOString();
        if (Array.isArray(cell)) return `{${cell.map(value => JSON.stringify(String(value))).join(",")}}`;
        if (typeof cell === "object") return JSON.stringify(cell);
        return String(cell);
      }))
    };
  }
  if ("queries" in input) {
    const results = await db.transaction(async transaction => {
      const results = [];
      for (const query of input.queries) results.push(await execute(transaction, query));
      return results;
    });
    return Response.json({ results });
  }
  return Response.json(await execute(db, input));
};

async function replay() {
  for (const file of readdirSync("db/migrations").filter(file => file.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(`db/migrations/${file}`, "utf8"));
  }
  const { POST } = await import("../src/app/api/internal/review-condition/route");
  const { currentAssessments } = await import("../src/lib/reviewed-assessments");
  const { GET: getEvents } = await import("../src/app/api/v1/assets/[mint]/events/route");
  const { GET: getVersions } = await import("../src/app/api/v1/assets/[mint]/versions/route");
  const { assets, evidence } = await import("../src/lib/registry");
  const { currentEventEvidence } = await import("../src/lib/events");
  const asset = assets.find(item => item.id === "tessera-spacex-tokenized-share")!;
  const source = evidence.find(item => item.id === "tessera-spacex-dec2")!;
  const baseline = currentEventEvidence[asset.id];
  const other = assets.find(item => item.id === "spacex-prestocks-2")!;
  const previousVersion = "2026-12-12.1";
  await db.query(`INSERT INTO reviewed_assessment_inputs(asset_id,version,source_clause,event_evidence,evidence_ids,reviewer_note,review_status)
    VALUES ($1,$2,'§2.2',$3,$4,'Historical replay baseline','reviewed')`, [asset.id, previousVersion, JSON.stringify(baseline), baseline.evidenceIds]);
  const document = await db.query<{ id: string }>(`INSERT INTO document_versions(source_id,content_sha256,content_text)
    VALUES ('tessera-blog',repeat('a',64),$1) RETURNING id`, [`Historical replay of ${source.title}: ${source.interpretation}`]);
  const observation = await db.query<{ id: string }>(`INSERT INTO event_observations(source_id,document_version_id,observation_kind,detail,dedupe_key)
    VALUES ('tessera-blog',$1,'source_changed','Isolated observation for genuine December 2 issuer commentary','historical-replay') RETURNING id`, [document.rows[0].id]);
  const viewer = await db.query<{ id: string }>("INSERT INTO viewers DEFAULT VALUES RETURNING id");
  await db.query("INSERT INTO monitoring_subscriptions(viewer_id,asset_id) VALUES ($1,$2)", [viewer.rows[0].id, asset.id]);
  const input = {
    observationId: observation.rows[0].id, assetId: asset.id, version: "2026-12-12.2",
    sourceEvidenceId: source.id, sourceClause: "Tessera terms §2.2",
    reviewerNote: "Isolated historical replay of genuine issuer context. The issuer did not confirm the conditions.",
    eventTitle: `Historical replay: ${source.title}`,
    eventSummary: source.interpretation, happenedAt: "2026-12-02T12:00:00Z",
    eventEvidence: { ...baseline, evidenceIds: ["tessera-terms", source.id] }
  };
  const submit = (payload = input, authenticated = true) => POST(new Request("http://localhost/api/internal/review-condition", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(authenticated ? { Authorization: `Bearer ${process.env.REVIEW_ADMIN_TOKEN}` } : {}) },
    body: JSON.stringify(payload)
  }));
  assert.equal((await submit(input, false)).status, 401);
  assert.equal((await submit({ ...input, eventEvidence: { ...input.eventEvidence, divestment: "verified" } })).status, 400);
  const accepted = await submit();
  const body = await accepted.json();
  assert.equal(accepted.status, 200, JSON.stringify(body));
  assert.equal(body.assessment.state, "conditions_unresolved");
  assert.equal(body.assessment.deadline, null);
  assert.equal((await submit()).status, 409);
  const holdings = await currentAssessments([asset, other]);
  const after = holdings.get(asset.id)!;
  assert.equal(holdings.get(other.id)?.version, null);
  assert.equal(after.version, input.version);
  assert.equal(after.source, "reviewed_database");
  assert.equal(after.assessment.deadline, null);
  const request = new Request(`http://localhost/api/v1/assets/${asset.mint}`);
  const context = { params: Promise.resolve({ mint: asset.mint }) };
  const { data: events } = await (await getEvents(request, context)).json();
  assert.ok(events.some((event: { id: string; conditionEffect: string; evidenceIds: string[] }) =>
    event.id === body.eventId && event.conditionEffect === "context_only" && event.evidenceIds.includes(source.id)));
  const { data: assessmentVersions } = await (await getVersions(request, context)).json();
  assert.equal(assessmentVersions[0].version, input.version);
  assert.equal(assessmentVersions[0].deadline, null);
  const versions = await db.query("SELECT version FROM reviewed_assessment_inputs ORDER BY version");
  assert.deepEqual(versions.rows, [{ version: previousVersion }, { version: input.version }]);
  const notices = await db.query("SELECT id FROM notifications");
  assert.equal(notices.rows.length, 0, "A context-only replay must not generate an investor notice");
  await db.query("UPDATE monitoring_subscriptions SET unsubscribed_at=now() WHERE viewer_id=$1 AND asset_id=$2", [viewer.rows[0].id, asset.id]);

  // Synthetic, isolated fixture: prove the positive material-change notification
  // lifecycle without registering an issuer claim in production evidence or data.
  const fixtureSource = {
    id: "isolated-material-transition-fixture", organization: "Isolated test fixture",
    title: "Synthetic material-transition verification fixture", published: "2026-12-12",
    url: "https://blog.tessera.pe/posts/isolated-material-transition-fixture",
    section: "Test fixture only", accessed: "2026-12-14", scope: "Isolated CI verification",
    interpretation: "Synthetic signal used only to exercise approval and notification delivery."
  };
  evidence.push(fixtureSource);
  asset.evidence.push(fixtureSource.id);
  const fixtureDoc = await db.query<{ id: string }>(`INSERT INTO document_versions(source_id,content_sha256,content_text)
    VALUES ('tessera-blog',repeat('b',64),'SYNTHETIC ISOLATED CI FIXTURE') RETURNING id`);
  const fixtureObservation = await db.query<{ id: string }>(`INSERT INTO event_observations(source_id,document_version_id,observation_kind,detail,dedupe_key)
    VALUES ('tessera-blog',$1,'source_changed','Synthetic material transition fixture; not issuer evidence','material-fixture') RETURNING id`, [fixtureDoc.rows[0].id]);
  const eligibleViewer = await db.query<{ id: string }>("INSERT INTO viewers DEFAULT VALUES RETURNING id");
  const unsubscribedViewer = await db.query<{ id: string }>("INSERT INTO viewers DEFAULT VALUES RETURNING id");
  await db.query("INSERT INTO monitoring_subscriptions(viewer_id,asset_id) VALUES ($1,$2),($3,$2)", [eligibleViewer.rows[0].id, asset.id, unsubscribedViewer.rows[0].id]);
  await db.query("UPDATE monitoring_subscriptions SET unsubscribed_at=now() WHERE viewer_id=$1 AND asset_id=$2", [unsubscribedViewer.rows[0].id, asset.id]);
  const positiveInput = {
    ...input, observationId: fixtureObservation.rows[0].id, version: "2026-12-12.3",
    sourceEvidenceId: fixtureSource.id, sourceClause: "Synthetic fixture clause",
    reviewerNote: "Synthetic isolated test fixture used to verify approval and notice delivery; not an issuer finding.",
    eventTitle: "Synthetic isolated material transition fixture",
    eventSummary: "Controlled verification only; no actual issuer event or investor notice is represented.",
    happenedAt: "2026-12-12T12:00:00Z",
    eventEvidence: { ...baseline, divestment: "verified" as const, evidenceIds: ["tessera-terms", fixtureSource.id] }
  };
  const positiveResponse = await submit(positiveInput);
  const positiveBody = await positiveResponse.json();
  assert.equal(positiveResponse.status, 200, JSON.stringify(positiveBody));
  const fixtureAssessment = await currentAssessments([asset]);
  assert.equal(fixtureAssessment.get(asset.id)?.version, positiveInput.version);
  assert.equal(fixtureAssessment.get(asset.id)?.assessment.state, "conditions_unresolved", "One verified condition must not imply redemption eligibility");
  assert.equal(fixtureAssessment.get(asset.id)?.assessment.deadline, null);
  const delivered = await db.query("SELECT viewer_id,event_id FROM notifications WHERE event_id=$1", [positiveBody.eventId]);
  assert.deepEqual(delivered.rows, [{ viewer_id: eligibleViewer.rows[0].id, event_id: positiveBody.eventId }]);
  assert.equal((await submit(positiveInput)).status, 409, "The same reviewed event cannot be approved twice");
  assert.equal((await db.query("SELECT id FROM notifications WHERE event_id=$1", [positiveBody.eventId])).rows.length, 1, "Notification delivery is duplicate-safe");
  const positiveEvents = await (await getEvents(request, context)).json();
  assert.ok(positiveEvents.data.some((event: { id: string; conditionEffect: string }) => event.id === positiveBody.eventId && event.conditionEffect === "satisfies_condition"));
  const positiveVersions = await (await getVersions(request, context)).json();
  assert.equal(positiveVersions.data[0].version, positiveInput.version);
  const noticeBeforeRead = await db.query("SELECT id,read_at FROM notifications WHERE event_id=$1 AND viewer_id=$2", [positiveBody.eventId, eligibleViewer.rows[0].id]);
  assert.ok(noticeBeforeRead.rows[0]);
  assert.equal(noticeBeforeRead.rows[0].read_at, null);
  const unauthorizedRead = await db.query("UPDATE notifications SET read_at=now() WHERE id=$1 AND viewer_id=$2 RETURNING id", [noticeBeforeRead.rows[0].id, unsubscribedViewer.rows[0].id]);
  assert.equal(unauthorizedRead.rows.length, 0, "A different viewer cannot alter another user's notice");
  await db.query("UPDATE notifications SET read_at=COALESCE(read_at,now()) WHERE id=$1 AND viewer_id=$2", [noticeBeforeRead.rows[0].id, eligibleViewer.rows[0].id]);
  const readNotice = await db.query("SELECT read_at FROM notifications WHERE id=$1 AND viewer_id=$2", [noticeBeforeRead.rows[0].id, eligibleViewer.rows[0].id]);
  assert.ok(readNotice.rows[0].read_at, "Read status persists only for the owning subscriber");
  console.log("Isolated historical replay passed, and synthetic material-transition integration fixture passed: protected review, versioned unresolved assessment, eligible-only persistent notification, duplicate prevention, read persistence, and viewer ownership. Fixture is not issuer evidence or a production event.");
}
try {
  await replay();
} finally {
  hook.deregister();
  await db.close();
}
