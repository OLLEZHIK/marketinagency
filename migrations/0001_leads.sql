-- Free 10-second ad requests from /free-ad
CREATE TABLE IF NOT EXISTS leads (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  name        TEXT    NOT NULL,
  email       TEXT    NOT NULL,
  website     TEXT    NOT NULL,
  product_url TEXT    NOT NULL,
  ad_message  TEXT,
  platforms   TEXT,            -- comma-separated: Meta, TikTok, Other
  ad_spend    TEXT,
  consent     INTEGER NOT NULL DEFAULT 1,
  country     TEXT,            -- from Cloudflare (request.cf.country), no IP stored
  ip_hash     TEXT,            -- salted SHA-256 of the IP, for rate limiting only
  status      TEXT    NOT NULL DEFAULT 'new'  -- new / replied / sent / won / lost
);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads (created_at);
CREATE INDEX IF NOT EXISTS idx_leads_ip ON leads (ip_hash, created_at);
