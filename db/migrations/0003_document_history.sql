-- Retain normalized text for private version comparison. Public views show short excerpts only.
ALTER TABLE document_versions ADD COLUMN IF NOT EXISTS content_text text;
ALTER TABLE event_observations ADD COLUMN IF NOT EXISTS previous_excerpt text;
ALTER TABLE event_observations ADD COLUMN IF NOT EXISTS current_excerpt text;
