import "server-only";
import { database } from "./db";

export type SourceVersion = {
  id: string;
  sourceTitle: string;
  sourceUrl: string;
  retrievedAt: string;
  hash: string;
  reviewStatus: string;
  previousExcerpt: string | null;
  currentExcerpt: string | null;
};

export async function recentSourceVersions(): Promise<SourceVersion[]> {
  const sql = database();
  if (!sql) return [];
  try {
    const rows = await sql.query(`SELECT v.id, s.title, s.url, v.retrieved_at, v.content_sha256,
      v.review_status, o.previous_excerpt, o.current_excerpt
      FROM document_versions v JOIN source_documents s ON s.id=v.source_id
      LEFT JOIN event_observations o ON o.document_version_id=v.id AND o.observation_kind='source_changed'
      ORDER BY v.retrieved_at DESC LIMIT 12`);
    return rows.map(row => ({
      id: row.id,
      sourceTitle: row.title,
      sourceUrl: row.url,
      retrievedAt: new Date(row.retrieved_at).toISOString(),
      hash: row.content_sha256,
      reviewStatus: row.review_status,
      previousExcerpt: row.previous_excerpt,
      currentExcerpt: row.current_excerpt
    }));
  } catch { return []; }
}
