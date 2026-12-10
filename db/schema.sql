CREATE TABLE IF NOT EXISTS items (
  id          BIGSERIAL PRIMARY KEY,
  url         TEXT UNIQUE NOT NULL,
  title       TEXT NOT NULL,
  snippet     TEXT,
  source      TEXT NOT NULL,
  lang        TEXT,
  tags        TEXT[] NOT NULL DEFAULT '{}',
  published_at TIMESTAMPTZ,
  scraped_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS items_pub_idx  ON items (published_at DESC);
CREATE INDEX IF NOT EXISTS items_tags_idx ON items USING GIN (tags);
