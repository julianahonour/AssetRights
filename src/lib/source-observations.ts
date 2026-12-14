type Queryable = {
  query: (query: string, params?: unknown[]) => Promise<unknown>;
  transaction?: unknown;
};
type ObservationResult = { changed: boolean | null; version_id: string; hash: string };

function rows(value: unknown): ObservationResult[] {
  if (Array.isArray(value)) return value as ObservationResult[];
  if (value && typeof value === "object" && Array.isArray((value as { rows?: unknown }).rows)) return (value as { rows: ObservationResult[] }).rows;
  return [];
}

/** Store content once, but compare and persist every successful chronological observation atomically. */
export async function recordSourceObservation(db: Queryable, input: { sourceId: string; runId: string; hash: string; content: string }) {
  const query = `WITH source_lock AS MATERIALIZED (
      INSERT INTO source_monitoring_locks(source_id,revision) VALUES ($1,1)
      ON CONFLICT (source_id) DO UPDATE SET revision=source_monitoring_locks.revision+1 RETURNING source_id
    ),
    prior AS MATERIALIZED (
      SELECT so.document_version_id, dv.content_sha256, dv.content_text
      FROM source_observations so JOIN document_versions dv ON dv.id=so.document_version_id
      CROSS JOIN source_lock WHERE so.source_id=$1 ORDER BY so.observed_at DESC, so.id DESC LIMIT 1
    ),
    version AS (
      INSERT INTO document_versions(source_id,content_sha256,content_excerpt,content_text)
      VALUES ($1,$3,$4,$5)
      ON CONFLICT (source_id,content_sha256) DO UPDATE SET content_text=COALESCE(document_versions.content_text,EXCLUDED.content_text)
      RETURNING id,content_sha256,content_text
    ),
    observation AS (
      INSERT INTO source_observations(source_id,run_id,document_version_id,previous_document_version_id,changed)
      SELECT $1,$2,v.id,p.document_version_id,p.document_version_id IS NOT NULL AND p.content_sha256<>v.content_sha256
      FROM version v LEFT JOIN prior p ON true
      ON CONFLICT (run_id,source_id) DO NOTHING
      RETURNING id,document_version_id,previous_document_version_id,changed
    ),
    changed_event AS (
      INSERT INTO event_observations(source_id,document_version_id,observation_kind,detail,dedupe_key,previous_excerpt,current_excerpt)
      SELECT $1,o.document_version_id,'source_changed','Document content changed; requires review before any entitlement conclusion.',
        $2 || ':' || $1,substring(p.content_text from 1 for 200),substring(v.content_text from 1 for 200)
      FROM observation o JOIN version v ON v.id=o.document_version_id JOIN prior p ON p.document_version_id=o.previous_document_version_id
      WHERE o.changed ON CONFLICT (dedupe_key) DO NOTHING RETURNING id
    )
    SELECT o.changed,v.id AS version_id,v.content_sha256 AS hash
    FROM version v LEFT JOIN observation o ON o.document_version_id=v.id`;
  const params = [input.sourceId, input.runId, input.hash, input.content.slice(0, 1000), input.content];
  let result: ObservationResult[] = [];
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const transaction = typeof db.transaction === "function"
        ? db.transaction as (this: Queryable, callback: (tx: { query: (query: string, params?: unknown[]) => unknown }) => unknown[], options: { isolationLevel: "Serializable" }) => Promise<unknown[]>
        : null;
      const response = transaction
        ? (await transaction.call(db, tx => [tx.query(query, params)], { isolationLevel: "Serializable" }))[0]
        : await db.query(query, params);
      result = rows(response);
      break;
    } catch (error) {
      const code = error && typeof error === "object" && "code" in error ? String((error as { code: unknown }).code) : "";
      if (code !== "40001" || attempt === 2) throw error;
    }
  }
  if (!result.length) throw new Error("Source observation was not recorded");
  return { changed: Boolean(result[0].changed), hash: result[0].hash };
}
