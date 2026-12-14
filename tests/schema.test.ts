import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { canonicalTesseraTerms, changedExcerpt } from "../src/lib/source-diff";

test("document change excerpt shows the first changed passage", () => {
  assert.deepEqual(changedExcerpt("The holder may redeem after issuer notice.", "The holder may redeem only after issuer notice."), {
    previous: "The holder may redeem after issuer notice.",
    current: "The holder may redeem only after issuer notice."
  });
});

test("relative issuer-page age does not create a contractual change", () => {
  const first = "Redemption is conditional. Last updated 1 day ago 2.2 Redemption applies.";
  const second = "Redemption is conditional. Last updated 2 days ago 2.2 Redemption applies.";
  assert.equal(canonicalTesseraTerms(first), canonicalTesseraTerms(second));
  assert.notEqual(canonicalTesseraTerms(first), canonicalTesseraTerms(second.replace("conditional", "automatic")));
});

test("Neon migrations create durable monitoring tables and reject duplicate notifications", async () => {
  const db = new PGlite();
  for (const file of readdirSync("db/migrations").filter(name => name.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(`db/migrations/${file}`, "utf8"));
  }
  const tables = await db.query<{ tablename: string }>("SELECT tablename FROM pg_tables WHERE schemaname='public'");
  const names = new Set(tables.rows.map(row => row.tablename));
  for (const name of ["source_documents", "document_versions", "reviewed_events", "event_observations", "entitlement_conditions", "entitlement_assessments", "reviewed_assessment_inputs", "viewers", "watchlists", "monitoring_subscriptions", "notifications", "monitoring_runs"]) assert.ok(names.has(name), name);
  const sources = await db.query<{ count: number }>("SELECT count(*)::integer AS count FROM source_documents");
  assert.equal(sources.rows[0].count, 3);
  const versionColumns = await db.query<{ column_name: string }>("SELECT column_name FROM information_schema.columns WHERE table_name='document_versions'");
  assert.ok(versionColumns.rows.some(row => row.column_name === "content_text"));
  const runColumns = await db.query<{ column_name: string }>("SELECT column_name FROM information_schema.columns WHERE table_name='monitoring_runs'");
  assert.ok(runColumns.rows.some(row => row.column_name === "invocation_source"));
  assert.ok(runColumns.rows.some(row => row.column_name === "schedule_header"));
  await db.exec("INSERT INTO viewers(id) VALUES ('00000000-0000-4000-8000-000000000001')");
  await db.exec("INSERT INTO reviewed_events(id,asset_id,kind,happened_at,title,summary,condition_effect,review_status) VALUES ('test-event','tessera-spacex-tokenized-share','document_revision',now(),'Test event','A controlled test event','context_only','reviewed')");
  const notice = "INSERT INTO notifications(viewer_id,asset_id,event_id,title) VALUES ('00000000-0000-4000-8000-000000000001','tessera-spacex-tokenized-share','test-event','Test') ON CONFLICT (viewer_id,event_id) DO NOTHING";
  await db.exec(notice);
  await db.exec(notice);
  const count = await db.query<{ count: number }>("SELECT count(*)::integer AS count FROM notifications");
  assert.equal(count.rows[0].count, 1);
  const noticeId = await db.query<{ id: string }>("SELECT id FROM notifications LIMIT 1");
  const wrongViewer = await db.query("UPDATE notifications SET read_at=now() WHERE id=$1 AND viewer_id=$2 RETURNING id", [noticeId.rows[0].id, "00000000-0000-4000-8000-000000000002"]);
  assert.equal(wrongViewer.rows.length, 0);
  const rightViewer = await db.query("UPDATE notifications SET read_at=now() WHERE id=$1 AND viewer_id=$2 RETURNING id", [noticeId.rows[0].id, "00000000-0000-4000-8000-000000000001"]);
  assert.equal(rightViewer.rows.length, 1);
  await db.exec("INSERT INTO document_versions(id,source_id,content_sha256) VALUES ('00000000-0000-4000-8000-000000000010','tessera-blog',repeat('a',64))");
  await db.exec("INSERT INTO event_observations(id,source_id,document_version_id,observation_kind,detail,dedupe_key) VALUES ('00000000-0000-4000-8000-000000000011','tessera-blog','00000000-0000-4000-8000-000000000010','source_changed','Controlled change','controlled')");
  const reviewInput = "INSERT INTO reviewed_assessment_inputs(asset_id,version,observation_id,source_version_id,source_clause,event_evidence,evidence_ids,reviewer_note,review_status) VALUES ('tessera-spacex-tokenized-share',$1,'00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000010','Section 2.2',$2,'{tessera-terms}','Controlled review record','reviewed')";
  const eventEvidence = JSON.stringify({ divestment: "not_verified", proceedsReceived: "not_verified", announcedStart: null, holderEligibility: "unknown", evidenceIds: ["tessera-terms"], termsVersion: "2026-12-11" });
  await db.query(reviewInput, ["2026-12-13.1", eventEvidence]);
  await assert.rejects(db.query(reviewInput, ["2026-12-13.2", eventEvidence]));
  const history = await db.query<{ version: string }>("SELECT version FROM reviewed_assessment_inputs WHERE asset_id='tessera-spacex-tokenized-share'");
  assert.deepEqual(history.rows.map(row => row.version), ["2026-12-13.1"]);
  await db.close();
});
