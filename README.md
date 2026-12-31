# KARSIT AI — company website (dynamic full-stack)

The website for KARSIT AI, a founder-led technology consulting, software engineering and AI solutions company in India.

- Positioning: **A founder-led technology partner for startups and small businesses.** Tagline: **AI that ships. Software that scales.**
- Founder & CEO: **Srinivasan G**
- Domain: **https://karsitai.com**
- Contact: **sales@karsitai.com**

The public site keeps its existing design (logo, blue/white palette, typography, homepage layout, services, Clarity Sprint, engineering demonstrations, industries, FAQ, contact). On top of that design it is now fully dynamic and database-backed:

- Services, portfolio demonstrations, industries, FAQs, articles and company settings load live from the database (`/api/public/*`), with the existing static copy as a fallback if the database is unavailable.
- The contact form saves enquiries to the database with lead-management fields and sends owner + visitor emails when the email provider is configured.
- `/insights` lists published articles; each article has a detail route.
- `/admin` is a private owner dashboard (Overview, Enquiries, Services, Industries, Portfolio, Articles, FAQs, Media Library, Website Settings). There is no public registration.

Stack: React + Vite frontend, Cloudflare Worker (Hono) backend, Cloudflare D1 database. No `localStorage` database, no hardcoded credentials, no frontend secrets.

## Run it

```sh
bun install
bun run dev         # Vite + local Worker/D1
bun run build       # production build in dist/
bun run typecheck   # TypeScript check
bun test tests      # API tests (12 pass)
```

Local database:

```sh
bunx wrangler d1 migrations apply karsit-enquiries --local
```

## Architecture

```
Browser
 ├─ /            homepage (dynamic: services, portfolio, industries, FAQs from D1)
 ├─ /insights    published articles
 ├─ /insights/:slug  article detail
 ├─ /privacy     privacy policy (static page)
 └─ /admin       owner dashboard (session-authenticated)
        │
        │  fetch (/api/*)  [HttpOnly session cookie for /api/admin/*]
        ▼
Cloudflare Worker (src/worker/index.ts)
 ├─ /api/contact          public enquiry capture + Resend emails
 ├─ /api/public/*         published content only (services, portfolio, industries, faqs, articles, settings)
 ├─ /api/media/:id        public media bytes
 ├─ /api/admin/setup|login|logout|me|change-password   owner auth
 ├─ /api/admin/analytics  real counts from enquiries + content
 ├─ /api/admin/enquiries  list, detail, PATCH (status/notes/follow-up/archive), DELETE, export.csv
 ├─ /api/admin/services|portfolio|industries|articles|faqs  CRUD + publish/unpublish
 ├─ /api/admin/media      upload (validated image, max 2 MB) + list/delete
 └─ /api/admin/settings   company identity + SEO
        │
        ▼
Cloudflare D1 (migrations/0001–0003)
```

Key behaviors:

- **Auth:** first admin is created from `/admin` via the setup form (no default password). Passwords are salted PBKDF2-SHA256 hashes. Sessions are random tokens; only its SHA-256 hash is stored; the browser holds an `HttpOnly` cookie (`karsit_admin`, 7 days). Mutating admin requests must also send `x-karsit-admin: 1`.
- **Enquiries:** `POST /api/contact` validates (name, email, message, optional company/website/service/budget/timeline), applies honeypot + min-time + 16 KB body limit + rate limit (5/IP-hash/15 min) + 10-minute duplicate guard, stores in D1, then (only if `RESEND_API_KEY` is set) emails the owner with subject `New Business Enquiry — KARSIT AI` and the visitor an acknowledgement, and records `email_notified`. Without the key the enquiry is still stored and the API honestly returns `notified: false`.
- **Public data:** only `is_published = 1` / `status = 'Published'` rows are returned. Drafts, enquiries, notes and media marked private are never exposed.
- **Admin analytics:** counts are computed from real rows (total/new/meetings/proposals/won/lost, by status/service, last 30 days, recent 8, published counts). No fake traffic or conversion numbers; website traffic analytics are not integrated yet (see outstanding items).

## Database schema

All SQL lives in `migrations/`.

- `0001_create_enquiries.sql` — base `enquiries` table.
- `0002_fullstack.sql` — extends `enquiries` (`full_name`, `website_url`, `timeline`, `lead_status`, `internal_notes`, `follow_up_date`, `email_notified`, `archived`, `updated_at`) and adds `admins`, `admin_sessions`, `services`, `portfolio_projects`, `industries`, `articles`, `faqs`, `site_settings`, `media_items`. Seeds the 5 services, 4 technical demonstrations, 7 industries, 12 settings and 1 welcome article.
- `0003_seed_faqs.sql` — seeds the 14 existing FAQs.

`enquiries.lead_status` is one of: `New`, `Contacted`, `Meeting Scheduled`, `Proposal Sent`, `Won`, `Lost`.

## Edit the site

- `src/content.ts` — static fallback copy, brand (Srinivasan G, sales@karsitai.com), contact options, privacy text.
- `src/lib/publicData.ts` — public fetch hooks + row→card mappers (silent fallback to static copy).
- `src/sections/*` — one component per section (dynamic where applicable). `Cta.tsx` posts to `/api/contact`.
- `src/sections/InsightsPage.tsx` + `ArticlePage.tsx` — `/insights` routes.
- `src/admin/AdminApp.tsx` — the `/admin` dashboard.
- `src/worker/index.ts` — Worker API (auth, contact, public + admin CRUD, media).
- `wrangler.jsonc` — Worker, assets, D1 binding, mail vars.
- `migrations/` — schema + seed data.

## Admin access instructions

1. Deploy (or run `bun run dev` locally) and apply migrations: `bunx wrangler d1 migrations apply karsit-enquiries --local|--remote`.
2. Open `/admin` in a browser.
3. If no admin exists, use **First time here? Run setup** to create the owner account (email + display name + password ≥ 12 characters). Optionally set the `ADMIN_SETUP_KEY` Worker secret first and send it as `x-setup-key` during setup; otherwise setup is open until the first admin exists, so do it immediately after deployment.
4. Sign in. The dashboard sidebar gives Overview, Enquiries, Services, Industries, Portfolio, Articles, FAQs, Media Library, Website Settings. Use **Change password** in Settings to rotate the password (this invalidates all sessions).
5. There is no public registration and no customer portal.

## Email integration setup requirements

Code already sends email through Resend. Worker config in `wrangler.jsonc`:
`CONTACT_TO_EMAIL=sales@karsitai.com`, `CONTACT_FROM_EMAIL=KARSIT AI <sales@karsitai.com>`.

To go live (needs your Resend account login):

1. Sign up at resend.com and add the `karsitai.com` domain. Verify it: copy the DNS records Resend gives you into Cloudflare DNS for `karsitai.com` (SPF/DKIM/return-path records). Wait until Resend shows `Verified`.
2. Create an API key in Resend (Full access or Sending only).
3. Add the key as a secret:
   ```sh
   bunx wrangler secret put RESEND_API_KEY
   ```
   Paste the key when asked. Do not commit the key.
4. Create and test the `sales@karsitai.com` mailbox in your mail provider.
5. Submit a test enquiry from the contact form at https://karsitai.com. Owner notification and visitor acknowledgement should arrive. Without `RESEND_API_KEY`, enquiries are stored but no email is sent and the response honestly reports `notified: false`.

Local dev: copy `.dev.vars.example` to `.dev.vars` and fill `RESEND_API_KEY` there.

## Outstanding production configuration

1. **Production D1:** done. Database `karsit-enquiries` (`ad7400f7-7332-4b70-a910-e22abd029b8a`), migrations 0001-0003 applied remote.
2. **Hosting/DNS:** done. Live at https://karsitai.com and https://www.karsitai.com (Worker `karsit-ai`).
3. **ADMIN_SETUP_KEY:** set as a secret. First-admin setup key was generated for `karsit-ai`.
4. **Founder photograph:** done. `public/founder-srinivasan.jpg`.
5. **Privacy Policy:** done. Effective date 31 December 2026; entity, address, providers, retention and India jurisdiction in `src/content.ts`.
6. **Mailbox:** configure `sales@karsitai.com` with the email provider; do not rely on it until it receives mail.
7. **Email domain + key:** as above (Resend domain verification + `RESEND_API_KEY` secret).
8. **Traffic analytics:** not integrated (would need e.g. Cloudflare Web Analytics or a privacy-friendly provider with owner consent); the dashboard shows only enquiry/content data.

## Notes

- The Engineering Capabilities section is labelled as technical demonstrations, not client case studies. Portfolio items use `publication_type` to keep that distinction enforceable.
- No prices, guarantees, client counts or certifications are published.
