import { neon } from "@neondatabase/serverless";

const base = process.env.BASE_URL || "http://localhost:3191";
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL required");
const sql = neon(process.env.DATABASE_URL);
const assetId = "tessera-spacex-tokenized-share";
const eventId = "tessera-spacex-no-start-2026-12-02";
const origin = new URL(base).origin;
let viewerId = null;
try {
  const saved = await fetch(`${base}/api/v1/me/watchlist`, { method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify({ assetId }) });
  if (!saved.ok) throw new Error(`Watchlist save returned ${saved.status}`);
  const cookie = saved.headers.get("set-cookie")?.split(";")[0];
  if (!cookie?.startsWith("assetrights_viewer=")) throw new Error("Private viewer cookie missing");
  viewerId = cookie.split("=")[1].split(".")[0];
  const subscriptions = await sql.query("SELECT id FROM monitoring_subscriptions WHERE viewer_id=$1 AND asset_id=$2 AND unsubscribed_at IS NULL", [viewerId, assetId]);
  if (subscriptions.length !== 1) throw new Error("Watchlist subscription missing");
  await sql.query(`INSERT INTO notifications(viewer_id,asset_id,event_id,title) VALUES ($1,$2,$3,$4)
    ON CONFLICT (viewer_id,event_id) DO NOTHING`, [viewerId, assetId, eventId, "Historical replay: no redemption start announced as of 2 December 2026"]);
  await sql.query(`INSERT INTO notifications(viewer_id,asset_id,event_id,title) VALUES ($1,$2,$3,$4)
    ON CONFLICT (viewer_id,event_id) DO NOTHING`, [viewerId, assetId, eventId, "Historical replay: no redemption start announced as of 2 December 2026"]);
  const first = await fetch(`${base}/api/v1/me/notifications`, { headers: { Cookie: cookie } });
  const notices = (await first.json()).data;
  if (first.status !== 200 || notices?.length !== 1 || notices[0].event_id !== eventId || notices[0].read_at) throw new Error("Historical replay notification not delivered exactly once");
  const denied = await fetch(`${base}/api/v1/me/notifications`, { method: "PATCH", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify({ id: notices[0].id }) });
  if (denied.status !== 401) throw new Error("Unsigned viewer could mark a private notification read");
  const marked = await fetch(`${base}/api/v1/me/notifications`, { method: "PATCH", headers: { Origin: origin, Cookie: cookie, "Content-Type": "application/json" }, body: JSON.stringify({ id: notices[0].id }) });
  if (marked.status !== 200 || !(await marked.json()).readAt) throw new Error("Read state did not persist");
  const second = await fetch(`${base}/api/v1/me/notifications`, { headers: { Cookie: cookie } });
  const after = (await second.json()).data;
  if (after?.length !== 1 || !after[0].read_at) throw new Error("Persistent read state missing");
  console.log(JSON.stringify({ historicalReplay: true, subscribed: true, deliveredOnce: true, privateReadProtected: true, readStatePersisted: true }));
} finally {
  if (viewerId) await sql.query("DELETE FROM viewers WHERE id=$1", [viewerId]);
}
