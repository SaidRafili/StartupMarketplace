-- Run this while connected to the database named "mercanowski".
CREATE TABLE IF NOT EXISTS items (
  id           BIGSERIAL PRIMARY KEY,
  url          TEXT UNIQUE NOT NULL,
  title        TEXT NOT NULL,
  snippet      TEXT,
  source       TEXT NOT NULL,
  lang         TEXT,
  tags         TEXT[] NOT NULL DEFAULT '{}',
  published_at TIMESTAMPTZ,
  scraped_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- AI columns (safe to re-run on an existing table)
ALTER TABLE items ADD COLUMN IF NOT EXISTS ai_summary      TEXT;
ALTER TABLE items ADD COLUMN IF NOT EXISTS ai_relevance    SMALLINT;      -- 0 to 10
ALTER TABLE items ADD COLUMN IF NOT EXISTS ai_entities     TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE items ADD COLUMN IF NOT EXISTS ai_processed_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS items_pub_idx  ON items (published_at DESC);
CREATE INDEX IF NOT EXISTS items_tags_idx ON items USING GIN (tags);
CREATE INDEX IF NOT EXISTS items_todo_idx ON items (scraped_at DESC) WHERE ai_processed_at IS NULL;
