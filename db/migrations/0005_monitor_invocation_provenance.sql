-- Repair the monitoring provenance columns if a prior migration was recorded
-- without both ALTER TABLE effects being present.
ALTER TABLE monitoring_runs ADD COLUMN IF NOT EXISTS invocation_source text NOT NULL DEFAULT 'unclassified';
ALTER TABLE monitoring_runs ADD COLUMN IF NOT EXISTS schedule_header text;
