import { neon } from "@neondatabase/serverless";
import { reviewedEvents, assessmentVersions } from "../src/lib/events";
import { currentEventEvidence } from "../src/lib/events";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL or DATABASE_URL_UNPOOLED required");
const parsed = new URL(url);
if (parsed.hostname.includes("-pooler.")) parsed.hostname = parsed.hostname.replace("-pooler.", ".");
if (!parsed.hostname.endsWith(".neon.tech") || parsed.hostname.includes("-pooler.") || parsed.searchParams.get("sslmode") !== "require") throw new Error("Direct Neon TLS URL required");
const sql = neon(parsed.toString());
async function main() {
for (const event of reviewedEvents) {
  await sql.query(`INSERT INTO reviewed_events(id,asset_id,kind,happened_at,source_published_at,title,summary,evidence_ids,condition_effect,review_status,reviewed_at)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'reviewed',now()) ON CONFLICT (id) DO NOTHING`,
    [event.id,event.assetId,event.kind,event.happenedAt,event.sourcePublishedAt,event.title,event.summary,event.evidenceIds,event.conditionEffect]);
}
for (const assessment of assessmentVersions) {
  await sql.query(`INSERT INTO entitlement_assessments(asset_id,version,state,headline,deadline,event_ids,evidence_ids,detail,assessed_at,review_status)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'reviewed') ON CONFLICT (asset_id,version) DO NOTHING`,
    [assessment.assetId,assessment.version,assessment.state,assessment.headline,assessment.deadline,assessment.eventIds,assessment.evidenceIds,JSON.stringify({note:assessment.note}),assessment.assessedAt]);
}
await sql.query(`INSERT INTO entitlement_conditions(id,version,asset_ids,rule,evidence_ids,review_status)
 VALUES ('tessera-liquidity','2026-12-11',$1,$2,$3,'reviewed') ON CONFLICT (id,version) DO NOTHING`,
 [["tessera-spacex-tokenized-share","openai-tessera-pre-ipo","tessera-kalshi-tokenized-share"], JSON.stringify({requiredConditions:["full_divestment","proceeds_received_in_full","issuer_announced_start"],windowDaysAfterAnnouncedStart:90,holderEligibility:"review_required",currentSatisfaction:"unresolved"}), ["tessera-terms","tessera-mints"]]);
for (const [assetId, input] of Object.entries(currentEventEvidence)) {
  const version = assessmentVersions.find(item => item.assetId === assetId)?.version;
  if (!version) continue;
  await sql.query(`INSERT INTO reviewed_assessment_inputs(asset_id,version,source_clause,event_evidence,evidence_ids,reviewer_note,review_status)
    VALUES ($1,$2,'Tessera Terms §2.2',$3,$4,$5,'reviewed') ON CONFLICT (asset_id,version) DO NOTHING`,
    [assetId,version,JSON.stringify(input),input.evidenceIds,"Committed historical issuer statements do not establish complete divestment, receipt of proceeds, or a redemption start."]);
}
console.log(`Seeded ${reviewedEvents.length} reviewed events, ${assessmentVersions.length} assessment versions, and one reviewed condition definition`);
}
main().catch(error => { console.error(JSON.stringify({ seedFailed: true, code: error?.code ?? "unknown" })); process.exitCode = 1; });
