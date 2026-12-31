-- Website enquiry storage for the KARSIT AI contact form.
-- Apply with: wrangler d1 migrations apply karsit-enquiries --local|--remote

CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  company TEXT,
  interest TEXT,
  budget TEXT,
  message TEXT NOT NULL,
  ip_hash TEXT,
  source TEXT NOT NULL DEFAULT 'website'
);

CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries (created_at);
CREATE INDEX IF NOT EXISTS idx_enquiries_ip_hash ON enquiries (ip_hash, created_at);
