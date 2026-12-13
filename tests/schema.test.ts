import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { changedExcerpt } from "../src/lib/source-diff";

test("document change excerpt shows the first changed passage", () => {
  assert.deepEqual(changedExcerpt("The holder may redeem after issuer notice.", "The holder may redeem only after issuer notice."), {
    previous: "The holder may redeem after issuer notice.",
    current: "The holder may redeem only after issuer notice."
  });
});

test("Neon migrations create durable monitoring tables and reject duplicate notifications", async () => {
  const db = new PGlite();
  for (const file of readdirSync("db/migrations").filter(name => name.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(`db/migrations/${file}`, "utf8"));
  }
  const tables = await db.query<{ tablename: string }>("SELECT tablename FROM pg_tables WHERE schemaname='public'");
  const names = new Set(tables.rows.map(row => row.tablename));
  for (const name of ["source_documents", "document_versions", "reviewed_events", "event_observations", "entitlement_conditions", "entitlement_assessments", "viewers", "watchlists", "monitoring_subscriptions", "notifications", "monitoring_runs"]) assert.ok(names.has(name), name);
  const sources = await db.query<{ count: number }>("SELECT count(*)::integer AS count FROM source_documents");
  assert.equal(sources.rows[0].count, 3);
  const versionColumns = await db.query<{ column_name: string }>("SELECT column_name FROM information_schema.columns WHERE table_name='document_versions'");
  assert.ok(versionColumns.rows.some(row => row.column_name === "content_text"));
  await db.exec("INSERT INTO viewers(id) VALUES ('00000000-0000-4000-8000-000000000001')");
  await db.exec("INSERT INTO reviewed_events(id,asset_id,kind,happened_at,title,summary,condition_effect,review_status) VALUES ('test-event','tessera-spacex-tokenized-share','document_revision',now(),'Test event','A controlled test event','context_only','reviewed')");
  const notice = "INSERT INTO notifications(viewer_id,asset_id,event_id,title) VALUES ('00000000-0000-4000-8000-000000000001','tessera-spacex-tokenized-share','test-event','Test') ON CONFLICT (viewer_id,event_id) DO NOTHING";
  await db.exec(notice);
  await db.exec(notice);
  const count = await db.query<{ count: number }>("SELECT count(*)::integer AS count FROM notifications");
  assert.equal(count.rows[0].count, 1);
  await db.close();
});
