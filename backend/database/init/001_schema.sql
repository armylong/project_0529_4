CREATE TABLE IF NOT EXISTS field_assets (
  asset_key VARCHAR(100) PRIMARY KEY,
  table_display_name VARCHAR(255) NOT NULL,
  column_display_name VARCHAR(255) NOT NULL,
  source_system VARCHAR(100) NOT NULL,
  data_type VARCHAR(50) NOT NULL,
  usage_score DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  ddl_comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_field_assets_source_system ON field_assets(source_system);
CREATE INDEX idx_field_assets_usage_score ON field_assets(usage_score DESC);

CREATE TABLE IF NOT EXISTS meaning_versions (
  id SERIAL PRIMARY KEY,
  asset_key VARCHAR(100) NOT NULL REFERENCES field_assets(asset_key) ON DELETE CASCADE,
  version_no INTEGER NOT NULL,
  meaning_text TEXT NOT NULL,
  business_formula TEXT,
  example_sentence TEXT,
  edited_by VARCHAR(100) NOT NULL,
  edited_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(asset_key, version_no)
);

CREATE INDEX idx_meaning_versions_asset_key ON meaning_versions(asset_key);
CREATE INDEX idx_meaning_versions_edited_at ON meaning_versions(edited_at DESC);

CREATE TABLE IF NOT EXISTS confirmation_tasks (
  id SERIAL PRIMARY KEY,
  asset_key VARCHAR(100) NOT NULL REFERENCES field_assets(asset_key) ON DELETE CASCADE,
  owner_team VARCHAR(100) NOT NULL,
  assignee_no VARCHAR(50) NOT NULL,
  requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  confirmed_at TIMESTAMP WITH TIME ZONE,
  confirm_comment TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected', 'returned')),
  UNIQUE(asset_key)
);

CREATE INDEX idx_confirmation_tasks_status ON confirmation_tasks(status);
CREATE INDEX idx_confirmation_tasks_owner_team ON confirmation_tasks(owner_team);
CREATE INDEX idx_confirmation_tasks_assignee_no ON confirmation_tasks(assignee_no);

CREATE TABLE IF NOT EXISTS conflict_merges (
  id SERIAL PRIMARY KEY,
  asset_key VARCHAR(100) NOT NULL REFERENCES field_assets(asset_key) ON DELETE CASCADE,
  candidate_meaning_id VARCHAR(100) NOT NULL,
  conflict_reason TEXT NOT NULL,
  merge_choice VARCHAR(20) CHECK (merge_choice IN ('keep_original', 'use_candidate', 'manual_merge')),
  final_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(asset_key, candidate_meaning_id)
);

CREATE INDEX idx_conflict_merges_asset_key ON conflict_merges(asset_key);
CREATE INDEX idx_conflict_merges_resolved_at ON conflict_merges(resolved_at);

CREATE TABLE IF NOT EXISTS publish_records (
  id SERIAL PRIMARY KEY,
  publish_no VARCHAR(50) UNIQUE NOT NULL,
  included_asset_keys TEXT[] NOT NULL,
  release_note TEXT NOT NULL,
  published_by VARCHAR(100) NOT NULL,
  published_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  rollback_from_no VARCHAR(50)
);

CREATE INDEX idx_publish_records_publish_no ON publish_records(publish_no);
CREATE INDEX idx_publish_records_published_at ON publish_records(published_at DESC);

CREATE TABLE IF NOT EXISTS asset_publish_status (
  asset_key VARCHAR(100) NOT NULL REFERENCES field_assets(asset_key) ON DELETE CASCADE,
  publish_no VARCHAR(50) NOT NULL REFERENCES publish_records(publish_no),
  published_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(asset_key, publish_no)
);

CREATE INDEX idx_asset_publish_status_asset_key ON asset_publish_status(asset_key);
