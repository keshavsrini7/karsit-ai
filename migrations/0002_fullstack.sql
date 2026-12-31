-- Full-stack dynamic CMS + lead management schema for KARSIT AI.
-- Apply with: wrangler d1 migrations apply karsit-enquiries --local|--remote

-- 1. Extend enquiries with lead management fields (idempotent additions).
ALTER TABLE enquiries ADD COLUMN full_name TEXT;
ALTER TABLE enquiries ADD COLUMN website_url TEXT;
ALTER TABLE enquiries ADD COLUMN timeline TEXT;
ALTER TABLE enquiries ADD COLUMN lead_status TEXT NOT NULL DEFAULT 'New';
ALTER TABLE enquiries ADD COLUMN internal_notes TEXT;
ALTER TABLE enquiries ADD COLUMN follow_up_date TEXT;
ALTER TABLE enquiries ADD COLUMN email_notified INTEGER NOT NULL DEFAULT 0;
ALTER TABLE enquiries ADD COLUMN archived INTEGER NOT NULL DEFAULT 0;
ALTER TABLE enquiries ADD COLUMN updated_at TEXT;

-- Backfill new names from legacy columns.
UPDATE enquiries SET full_name = name WHERE full_name IS NULL OR full_name = '';
UPDATE enquiries SET updated_at = created_at WHERE updated_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries (lead_status, archived);
CREATE INDEX IF NOT EXISTS idx_enquiries_email ON enquiries (email);

-- 2. Administrator accounts (password stored as salted PBKDF2 hash, never plaintext).
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL DEFAULT 'Administrator',
  role TEXT NOT NULL DEFAULT 'owner',
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 3. Admin sessions (random token, only its hash is stored).
CREATE TABLE IF NOT EXISTS admin_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON admin_sessions (token_hash);
CREATE INDEX IF NOT EXISTS idx_sessions_admin ON admin_sessions (admin_id);

-- 4. Dynamic services (public reads only published rows).
CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT NOT NULL DEFAULT '',
  full_description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'code',
  key_offerings TEXT NOT NULL DEFAULT '[]',
  suitable_for TEXT NOT NULL DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 5. Portfolio / technical demonstrations.
CREATE TABLE IF NOT EXISTS portfolio_projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  business_problem TEXT NOT NULL DEFAULT '',
  technical_approach TEXT NOT NULL DEFAULT '',
  technologies TEXT NOT NULL DEFAULT '[]',
  architecture_image TEXT NOT NULL DEFAULT '',
  project_images TEXT NOT NULL DEFAULT '[]',
  demonstration_url TEXT NOT NULL DEFAULT '',
  publication_type TEXT NOT NULL DEFAULT 'Technical Demonstration',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 6. Industries.
CREATE TABLE IF NOT EXISTS industries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  capabilities TEXT NOT NULL DEFAULT '[]',
  service_slugs TEXT NOT NULL DEFAULT '[]',
  is_primary INTEGER NOT NULL DEFAULT 1,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 7. Articles / insights.
CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  featured_image TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Insights',
  author TEXT NOT NULL DEFAULT 'Srinivasan G',
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Draft',
  published_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 8. FAQs.
CREATE TABLE IF NOT EXISTS faqs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 9. Website settings (key/value). Public reads only safe keys.
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 10. Media library (image data stored as validated data URL in D1; only reference URL is exposed).
CREATE TABLE IF NOT EXISTS media_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  data_url TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  is_public INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

-- ---- Seed: website settings ----
INSERT OR IGNORE INTO site_settings (key, value, updated_at) VALUES
  ('company_name', 'KARSIT AI', '2026-12-30T00:00:00Z'),
  ('founder_name', 'Srinivasan G', '2026-12-30T00:00:00Z'),
  ('founder_role', 'Founder & CEO', '2026-12-30T00:00:00Z'),
  ('primary_email', 'sales@karsitai.com', '2026-12-30T00:00:00Z'),
  ('domain', 'https://karsitai.com', '2026-12-30T00:00:00Z'),
  ('tagline', 'AI that ships. Software that scales.', '2026-12-30T00:00:00Z'),
  ('footer_description', 'KARSIT AI is a founder-led technology consulting, software engineering and AI solutions company for startups and small businesses in India.', '2026-12-30T00:00:00Z'),
  ('social_linkedin', '', '2026-12-30T00:00:00Z'),
  ('social_x', '', '2026-12-30T00:00:00Z'),
  ('social_github', '', '2026-12-30T00:00:00Z'),
  ('seo_title_default', 'KARSIT AI — AI that ships. Software that scales.', '2026-12-30T00:00:00Z'),
  ('seo_description_default', 'KARSIT AI is a founder-led technology consulting, software engineering and AI solutions company for startups and small businesses in India.', '2026-12-30T00:00:00Z');

-- ---- Seed: five existing services ----
INSERT OR IGNORE INTO services (title, slug, short_description, full_description, icon, key_offerings, suitable_for, display_order, is_published, created_at, updated_at) VALUES
('Technology Consulting', 'technology-consulting', 'Make the right technical decisions, early.', 'For founders who need clarity before they build or hire. We help you choose the right approach, scope an MVP, review your codebase or act as a practical sounding board.', 'compass', '["Technology strategy and product roadmap","MVP scoping and system architecture","Code, vendor and cost reviews","Ongoing technology guidance for founders"]', 'Founders planning a product, fixing a stalled build, or deciding their next hire.', 1, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z'),
('Software Engineering', 'software-engineering', 'Turn your idea into working software.', 'We design, build and maintain web apps, internal tools and APIs for your business. Clear milestones, regular demos and code you own.', 'code', '["Web apps and customer-facing products","Internal tools and admin portals","APIs, integrations and databases","Deployment, monitoring and handover"]', 'Startups launching an MVP or replacing spreadsheets and manual processes.', 2, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z'),
('AI & Machine Learning', 'ai-machine-learning', 'Put AI to work on a real business problem.', 'We build AI features and systems your team and customers can trust: assistants that answer with sources, document processing, custom models and computer vision.', 'brain', '["AI assistants over your documents","Custom and fine-tuned models","Document extraction and OCR","Computer vision and inspection"]', 'Teams who need an AI feature or use case that works in production, not just in a demo.', 3, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z'),
('Workflow Automation', 'workflow-automation', 'Stop doing repeatable work by hand.', 'We automate the repetitive work that slows your team down: follow-ups, approvals, data entry, reporting and support replies. Your team approves the outcome and stays in control.', 'workflow', '["Automated follow-ups and lead routing","Invoice, order and document processing","Approval flows with a clear audit trail","Reports, dashboards and alerts"]', 'Small teams spending hours each week on repetitive manual work.', 4, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z'),
('Software Quality & Security', 'software-quality-security', 'Ship software you can trust.', 'We test, review and harden your software before it costs you customers. That includes automated testing, security checks, secure deployment and private or offline setups.', 'shield', '["Automated tests and release pipelines","Code reviews and quality audits","Security and dependency checks","Private, on-premises or offline deployment"]', 'Teams preparing for launch, an enterprise client or a security review.', 5, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z');

-- ---- Seed: four technical demonstrations ----
INSERT OR IGNORE INTO portfolio_projects (title, slug, category, summary, business_problem, technical_approach, technologies, publication_type, display_order, is_published, created_at, updated_at) VALUES
('Security Finding Intelligence', 'security-finding-intelligence', 'Security', 'AI-assisted triage for scanner and code review findings.', 'Security scans and code reviews produce long lists of findings. Teams need help separating real risk from noise before they can fix what matters.', 'Use language models and rule-based checks to enrich scanner findings, group duplicates and map each item to a clear priority and a suggested next step for the team.', '["AI-assisted triage","LLM integration","Code and dependency analysis","Security workflows"]', 'Technical Demonstration', 1, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z'),
('Private and Offline AI Systems', 'private-offline-ai-systems', 'AI Systems', 'Open-weight AI inside private infrastructure without cloud data leaving the network.', 'Some data cannot leave the organisation''s network or a private environment. That blocks the use of public AI services for sensitive work.', 'Deploy open-weight models and retrieval pipelines inside private infrastructure, using containerised services, local data storage and controlled access.', '["Open-weight models","Retrieval-augmented generation","Containerised deployment","On-premises or offline setup"]', 'Technical Demonstration', 2, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z'),
('Document Intelligence', 'document-intelligence', 'Document AI', 'Search and answer over PDFs, scans and forms with citations.', 'Important information sits locked in PDFs, scans and forms. Manual reading and data entry are slow, repetitive and easy to get wrong.', 'Extract text and tables, apply OCR where needed, and add search and question-answering with citations that link back to the source page.', '["OCR and document parsing","Information extraction","Search and retrieval","Answers with citations"]', 'Technical Demonstration', 3, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z'),
('Computer Vision and Image Processing', 'computer-vision-image-processing', 'Computer Vision', 'Classification, detection and OCR models for visual tasks at volume.', 'Visual checks and image-based tasks are slow and inconsistent when done by hand at volume.', 'Train and evaluate image classification, detection or OCR models on your labelled images, then deploy them for batch processing or camera input.', '["Image classification","Object detection","OCR","Model evaluation"]', 'Technical Demonstration', 4, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z');

-- ---- Seed: industries ----
INSERT OR IGNORE INTO industries (name, slug, description, capabilities, service_slugs, is_primary, display_order, is_published, created_at, updated_at) VALUES
('Technology Startups & SaaS', 'technology-startups-saas', 'Launch your MVP, add AI features, or fix performance and security before your next customer deal or funding round.', '["MVP development","AI features","Code and security review"]', '["software-engineering"]', 1, 1, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z'),
('Professional Services', 'professional-services', 'For CA firms, agencies, legal and consulting teams: replace email and spreadsheet work with client portals and automated follow-ups.', '["Client portals","Document automation","Quotation workflows"]', '["workflow-automation"]', 1, 2, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z'),
('Small and Growing Businesses', 'small-growing-businesses', 'For small businesses that want to digitise operations, automate routine work or fix unreliable software without hiring a full IT team.', '["Internal tools","Workflow automation","Software quality review"]', '["software-engineering"]', 1, 3, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z'),
('D2C, Retail & E-commerce', 'd2c-retail-ecommerce', 'Order updates, customer support replies, inventory reports and small web apps for retail teams.', '["Order updates","Support replies","Sales dashboards"]', '["workflow-automation"]', 0, 4, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z'),
('Healthcare & Diagnostics', 'healthcare-diagnostics', 'Appointment, reporting and document workflows. Regulatory needs vary, so we scope them with you and do not claim healthcare certifications.', '["Appointment tools","Reporting workflows","Document workflows"]', '["software-engineering"]', 0, 5, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z'),
('Manufacturing & Trading SMEs', 'manufacturing-trading-smes', 'Quotation, inventory, quality-check and supplier communication tools for small manufacturing and trading teams.', '["Inventory tools","Quality checks","Supplier workflows"]', '["workflow-automation"]', 0, 6, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z'),
('Education & Coaching', 'education-coaching', 'Learning platforms, student communication and content workflows for coaching institutes and small edtech teams.', '["Learning portals","Student updates","Content workflows"]', '["software-engineering"]', 0, 7, 1, '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z');

-- ---- Seed: welcome article ----
INSERT OR IGNORE INTO articles (title, slug, excerpt, content, category, author, status, published_at, created_at, updated_at) VALUES
('Welcome to KARSIT AI Insights', 'welcome-to-karsit-ai-insights', 'A short introduction to how we think about shipping AI and software that scales.', 'KARSIT AI is a founder-led technology consulting, software engineering and AI solutions company.\n\nIn this space we will share practical notes on building software and AI systems for startups and small businesses: how to scope work, how to choose tools, and how to ship safely.\n\nStart with a short conversation. Tell us the problem, not the technology.', 'Insights', 'Srinivasan G', 'Published', '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z', '2026-12-30T00:00:00Z');
