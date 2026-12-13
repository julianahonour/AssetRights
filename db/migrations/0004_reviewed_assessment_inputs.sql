-- Reviewed event facts are versioned independently of issuer terms and detections.
ALTER TABLE event_observations ADD COLUMN IF NOT EXISTS reviewer_note text;
ALTER TABLE event_observations ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;
ALTER TABLE monitoring_runs ADD COLUMN IF NOT EXISTS invocation_source text NOT NULL DEFAULT 'unclassified';
ALTER TABLE monitoring_runs ADD COLUMN IF NOT EXISTS schedule_header text;
CREATE TABLE IF NOT EXISTS reviewed_assessment_inputs (
  asset_id text NOT NULL,
  version text NOT NULL,
  observation_id uuid REFERENCES event_observations(id),
  source_version_id uuid REFERENCES document_versions(id),
  source_clause text NOT NULL,
  event_evidence jsonb NOT NULL,
  evidence_ids text[] NOT NULL,
  reviewer_note text NOT NULL,
  effective_at timestamptz,
  reviewed_at timestamptz NOT NULL DEFAULT now(),
  review_status text NOT NULL CHECK (review_status IN ('reviewed','rejected')),
  PRIMARY KEY (asset_id, version),
  UNIQUE (observation_id, asset_id)
);
CREATE INDEX IF NOT EXISTS reviewed_inputs_current ON reviewed_assessment_inputs(asset_id, reviewed_at DESC) WHERE review_status='reviewed';
