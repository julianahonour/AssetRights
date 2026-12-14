-- Keep source retrieval chronology independently from deduplicated document content.
UPDATE monitoring_runs SET invocation_source='unclassified' WHERE invocation_source='schedule_header';
ALTER TABLE monitoring_runs ADD COLUMN IF NOT EXISTS workflow_run_id text;
UPDATE monitoring_runs SET state='partial_failure',completed_at=COALESCE(completed_at,now()),failed_count=GREATEST(failed_count,1)
  WHERE state='running' AND started_at < now()-interval '5 minutes';
CREATE UNIQUE INDEX IF NOT EXISTS monitoring_runs_one_active
  ON monitoring_runs((state)) WHERE state='running';
CREATE UNIQUE INDEX IF NOT EXISTS monitoring_runs_workflow_run_unique
  ON monitoring_runs(workflow_run_id) WHERE workflow_run_id IS NOT NULL;
CREATE TABLE IF NOT EXISTS source_monitoring_locks (
  source_id text PRIMARY KEY REFERENCES source_documents(id),
  revision bigint NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS source_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id text NOT NULL REFERENCES source_documents(id),
  run_id uuid REFERENCES monitoring_runs(id),
  document_version_id uuid NOT NULL REFERENCES document_versions(id),
  previous_document_version_id uuid REFERENCES document_versions(id),
  observed_at timestamptz NOT NULL DEFAULT now(),
  changed boolean NOT NULL,
  UNIQUE (run_id, source_id)
);
CREATE INDEX IF NOT EXISTS source_observations_chronology
  ON source_observations(source_id, observed_at DESC);

-- Recover the existing successful retrieval chronology without rewriting documents.
WITH ordered AS (
  SELECT id,source_id,retrieved_at,content_text,
    lag(id) OVER (PARTITION BY source_id ORDER BY retrieved_at,id) AS previous_id,
    lag(content_sha256) OVER (PARTITION BY source_id ORDER BY retrieved_at,id) AS previous_hash,
    content_sha256
  FROM document_versions
)
INSERT INTO source_observations(source_id,document_version_id,previous_document_version_id,observed_at,changed)
SELECT ordered.source_id,ordered.id,ordered.previous_id,ordered.retrieved_at,ordered.previous_hash IS NOT NULL AND ordered.previous_hash<>ordered.content_sha256
FROM ordered
WHERE NOT EXISTS (
  SELECT 1 FROM source_observations existing
  WHERE existing.source_id=ordered.source_id AND existing.document_version_id=ordered.id
    AND existing.observed_at=ordered.retrieved_at AND existing.run_id IS NULL
)
ON CONFLICT DO NOTHING;

INSERT INTO event_observations(source_id,document_version_id,observation_kind,detail,dedupe_key,previous_excerpt,current_excerpt)
SELECT current.source_id,current.id,'source_changed',
  'Historical document-version transition recovered during migration; requires review before any entitlement conclusion.',
  'migration-0006:' || current.source_id || ':' || current.id,
  substring(previous.content_text from 1 for 200),substring(current.content_text from 1 for 200)
FROM (
  SELECT id,source_id,retrieved_at,content_text,
    lag(id) OVER (PARTITION BY source_id ORDER BY retrieved_at,id) AS previous_id,
    lag(content_sha256) OVER (PARTITION BY source_id ORDER BY retrieved_at,id) AS previous_hash,
    content_sha256
  FROM document_versions
) current
JOIN document_versions previous ON previous.id=current.previous_id
WHERE current.previous_hash<>current.content_sha256
ON CONFLICT (dedupe_key) DO NOTHING;
