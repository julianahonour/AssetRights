-- AssetRights monitoring storage. All issuer observations enter pending review.
CREATE TABLE IF NOT EXISTS schema_migrations (
  version text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS source_documents (
  id text PRIMARY KEY,
  organization text NOT NULL,
  title text NOT NULL,
  url text NOT NULL UNIQUE,
  asset_ids text[] NOT NULL DEFAULT '{}',
  active boolean NOT NULL DEFAULT true,
  last_checked_at timestamptz,
  last_success_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS document_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id text NOT NULL REFERENCES source_documents(id),
  content_sha256 text NOT NULL CHECK (content_sha256 ~ '^[0-9a-f]{64}$'),
  content_excerpt text,
  retrieved_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  effective_at timestamptz,
  review_status text NOT NULL DEFAULT 'pending_review' CHECK (review_status IN ('pending_review','reviewed','rejected')),
  reviewed_at timestamptz,
  reviewer_note text,
  UNIQUE (source_id, content_sha256)
);
CREATE INDEX IF NOT EXISTS document_versions_source_time ON document_versions(source_id, retrieved_at DESC);

CREATE TABLE IF NOT EXISTS reviewed_events (
  id text PRIMARY KEY,
  asset_id text NOT NULL,
  kind text NOT NULL,
  happened_at timestamptz NOT NULL,
  source_published_at timestamptz,
  title text NOT NULL,
  summary text NOT NULL,
  evidence_ids text[] NOT NULL DEFAULT '{}',
  source_version_id uuid REFERENCES document_versions(id),
  condition_effect text NOT NULL CHECK (condition_effect IN ('context_only','satisfies_condition','conflicting')),
  review_status text NOT NULL CHECK (review_status IN ('pending_review','reviewed','rejected')),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS reviewed_events_asset_time ON reviewed_events(asset_id, happened_at DESC);

CREATE TABLE IF NOT EXISTS event_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id text NOT NULL REFERENCES source_documents(id),
  document_version_id uuid REFERENCES document_versions(id),
  observed_at timestamptz NOT NULL DEFAULT now(),
  observation_kind text NOT NULL CHECK (observation_kind IN ('source_changed','check_failed')),
  review_status text NOT NULL DEFAULT 'pending_review' CHECK (review_status IN ('pending_review','reviewed','rejected')),
  detail text NOT NULL,
  dedupe_key text NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS entitlement_conditions (
  id text NOT NULL,
  version text NOT NULL,
  asset_ids text[] NOT NULL,
  rule jsonb NOT NULL,
  evidence_ids text[] NOT NULL,
  review_status text NOT NULL CHECK (review_status IN ('pending_review','reviewed','rejected')),
  effective_at timestamptz,
  superseded_at timestamptz,
  PRIMARY KEY (id, version)
);

CREATE TABLE IF NOT EXISTS entitlement_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id text NOT NULL,
  version text NOT NULL,
  state text NOT NULL,
  headline text NOT NULL,
  deadline timestamptz,
  event_ids text[] NOT NULL DEFAULT '{}',
  evidence_ids text[] NOT NULL DEFAULT '{}',
  detail jsonb NOT NULL DEFAULT '{}',
  assessed_at timestamptz NOT NULL DEFAULT now(),
  review_status text NOT NULL CHECK (review_status IN ('pending_review','reviewed','rejected')),
  UNIQUE (asset_id, version)
);
CREATE INDEX IF NOT EXISTS assessments_asset_time ON entitlement_assessments(asset_id, assessed_at DESC);

CREATE TABLE IF NOT EXISTS viewers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
CREATE TABLE IF NOT EXISTS watchlists (
  viewer_id uuid NOT NULL REFERENCES viewers(id) ON DELETE CASCADE,
  asset_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (viewer_id, asset_id)
);
CREATE TABLE IF NOT EXISTS monitoring_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id uuid NOT NULL REFERENCES viewers(id) ON DELETE CASCADE,
  asset_id text NOT NULL,
  channel text NOT NULL DEFAULT 'in_app' CHECK (channel = 'in_app'),
  created_at timestamptz NOT NULL DEFAULT now(),
  unsubscribed_at timestamptz,
  UNIQUE (viewer_id, asset_id, channel)
);
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_id uuid NOT NULL REFERENCES viewers(id) ON DELETE CASCADE,
  asset_id text NOT NULL,
  event_id text NOT NULL REFERENCES reviewed_events(id),
  title text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz,
  UNIQUE (viewer_id, event_id)
);
CREATE INDEX IF NOT EXISTS notifications_viewer_time ON notifications(viewer_id, created_at DESC);

CREATE TABLE IF NOT EXISTS monitoring_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  state text NOT NULL CHECK (state IN ('running','completed','partial_failure')),
  checked_count integer NOT NULL DEFAULT 0,
  changed_count integer NOT NULL DEFAULT 0,
  failed_count integer NOT NULL DEFAULT 0
);
