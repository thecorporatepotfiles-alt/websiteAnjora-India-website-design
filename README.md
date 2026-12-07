# ANJORA INDIA — anjoraindia.com

The website for **ANJORA INDIA**, a marketing, advertising, branding and creative company.
*Built to Make Brands Matter.*

Astro 7 site with a small Node server: static pages for speed and SEO, plus one
server route (`/api/enquiry/`) for the contact and project forms.

| | |
|---|---|
| Framework | [Astro 7](https://astro.build) (content collections, fonts API, `astro:env`) |
| 3D / motion | Three.js (home hero, capable desktops only), GSAP (Philosophy section), CSS |
| Server | `@astrojs/node` standalone handler wrapped by `server.mjs` (security, CSP and cache headers) |
| Email | Resend or any SMTP mailbox (e.g. Google Workspace) via nodemailer |
| Node | 22.12 or newer |

---

## Quick start

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:4321. In development, form submissions are printed
(redacted) in the terminal instead of being emailed.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload (builds the portfolio admin first if needed) |
| `npm run build` | Production build into `dist/` (builds the portfolio admin first if needed) |
| `npm start` | Serve `dist/` with `server.mjs` (port `PORT`, default 4321) |
| `npm run preview` | Build, then start the production server |
| `npm run check` | Type-check `.astro` and `.ts` files |
| `npm run check:launch` | Pre-launch audit of the build: titles, descriptions, canonicals, one H1 per page, broken links, inline scripts, robots/sitemap/OG image, the portfolio admin, plus settings still to do |
| `npm run admin:build` | Rebuild the portfolio admin into `public/admin/cms/` (add `-- --force` to rebuild when it is up to date) |
| `npm run images` | Regenerate `public/og/anjora-india-og.png` and the maskable app icon from the logo pack |
| `npm run fonts:devanagari` | Rebuild the tiny Devanagari font subset after changing the Philosophy words |

---

## Where things live

```
src/
  config/site.ts            ← name, contact details, social links, navigation, CTAs
  content/services/*.md     ← the 11 services (one file each → /services/<file-name>/)
  content/portfolio/        ← case studies, one folder each (empty until real work is published)
  data/brand-story.ts       ← ANJORA values, approach stages, "why ANJORA" points
  pages/                    ← routes (file name = URL)
  components/               ← brand (logo), layout, home, services, story, forms, about, portfolio, seo
  scripts/                  ← client-side behaviour (reveal, hero 3D, forms, analytics)
  styles/tokens.css         ← brand colours, type scale, spacing, motion
  lib/forms/                ← validation, spam checks, rate limit, mailer
public/admin/               ← portfolio admin (Sveltia CMS): index.html + config.yml
server.mjs                  ← production server
scripts/                    ← launch check, admin build, image and font generators
docs/                       ← owner guides (updating-the-portfolio.md)
```

### Change contact details

Edit `src/config/site.ts` → `contact`:

```ts
email: 'inquiry@anjoraindia.com',
phoneDisplay: '+91 82503 77707',
phoneE164: '+918250377707',     // used for tel: links
whatsappNumber: '918250377707', // country code + number, no "+"
```

Every email, call and WhatsApp link, the footer and the structured data
update from there. **Social profiles** are in the same file (`social`):
currently Instagram and Facebook. Add a platform there once its profile is
live; it appears in the footer, the contact page and the structured data.

### Edit a service

Each service is a Markdown file in `src/content/services/`. The front matter
holds the title, summary, what's included, outcomes, related services and SEO
title/description (validated at build time, so a missing field fails the build
with a clear message). The Markdown body is the long description on the
service page. Renaming a file changes its URL.

### Updating the portfolio

The owner adds, edits, hides and deletes projects at **`/admin/`**, from a
computer or a phone, without code. Plain-English guide for the owner:
**[docs/updating-the-portfolio.md](docs/updating-the-portfolio.md)**.

The portfolio shows a "coming soon" state until the first project is
published, and stays out of the sitemap until then. Only publish work,
results and testimonials the client has approved.

**How it works.** `/admin/` is [Sveltia CMS](https://github.com/sveltia/sveltia-cms),
a static single-page app with no server or database of its own:

1. The owner signs in with a GitHub personal access token (no OAuth server
   needed). The token stays in that browser.
2. Saving commits straight to the repository, on the branch set in
   `public/admin/config.yml` (`backend.branch`, currently
   `claude/anjora-website-build`, the branch Render deploys). Commit
   messages read `Portfolio: add <slug>`, `Portfolio: update <slug>`, etc.
3. Render sees the commit and rebuilds; the change is live a few minutes later.

**Content format.** One folder per project, written by the admin exactly
as the build expects:

```
src/content/portfolio/<slug>/index.md     front matter + case study (Markdown)
src/content/portfolio/<slug>/*.webp       its images (cover and gallery)
```

The folder name is the URL (`/portfolio/<slug>/`), used exactly as written
(`generateId` in `src/content.config.ts`). It comes from the title on first
save; the owner can change it in the admin's Slug panel before that first
save (lowercase letters, digits and hyphens), never afterwards, so shared
links keep working. `src/content/portfolio/_TEMPLATE.md` documents every
field (files starting with `_` are ignored). The schema in
`src/content.config.ts` and the fields in `public/admin/config.yml` enforce
the same rules (lengths, year range, categories, services, required alt text
whenever there is an image, up to 12 gallery images), so an entry saved in
the admin cannot break the build. **Change the two together.** Two more
guards keep it that way:

- The admin writes every string in double quotes (`output.yaml.quote`), so a
  title such as `2025-01-26` is not read back as a date.
- `portfolioBodyGuard` in `astro.config.mjs` (a Sätteri Markdown plugin,
  portfolio bodies only) turns headings into level 2 or 3 and images in the
  text into their alt text. Text pasted from Word or Google Docs can carry
  an `<h1>` or an image reference the toolbar does not offer, and a missing
  local image would fail the build. After changing the guard, build locally
  with `npm run build -- --force`: Astro otherwise reuses its cached
  rendering of unchanged entries (Render's clean `npm ci` builds are not
  affected).

Images are converted to WebP (max 2400 px) in the browser before upload and
optimised again by `astro:assets` at build time. The case-study page shows
the cover, the case study, then the gallery; the cover becomes the share
image (cropped to 1200 × 630).

**Adding a project by hand** also works: create the folder (lowercase
letters, digits and hyphens: it is the URL), copy `_TEMPLATE.md` into it as
`index.md`, put the images next to it, fill in the fields and set
`draft: false`. Quote any text value that looks like a date.

**The admin build.** `public/admin/index.html` and `public/admin/config.yml`
are committed. The CMS code itself is built from the pinned `@sveltia/cms`
npm package into `public/admin/cms/` (gitignored) by
`scripts/build-admin.mjs`, which runs automatically before `npm run dev`
and `npm run build`, so Render and Docker builds include it. Everything is
self-hosted: no unpkg or jsDelivr. To update Sveltia CMS:

```bash
npm outdated @sveltia/cms                  # is there a newer version?
npm install @sveltia/cms@latest --save-exact
```

Sveltia CMS releases often and, installed from npm, only updates when you do
this. Check at least once a month and before launch, then test the admin
locally (below) before pushing. The Docker image removes the package after
the build; it is never needed at runtime.

**Security.**

- Only GitHub accounts with write access to the repository can sign in and
  save. `/admin/` gets its own Content-Security-Policy in `server.mjs`
  (GitHub API and image hosts, WebAssembly for image conversion).
- It is kept out of search by `<meta name="robots" content="noindex">` and
  `X-Robots-Tag: noindex, nofollow`. robots.txt deliberately does **not**
  disallow `/admin/`: a crawler that may not fetch the page never sees its
  noindex and can still list the bare URL. `npm run check:launch` checks the
  admin files, the meta tag and the sitemap, and warns if robots.txt blocks
  `/admin/`.
- **The repository is public.** Everything the admin saves, including
  projects marked "Hide from website" and their images, can be read on
  GitHub, and deleted projects stay in the history. The owner guide says so
  and asks for client-approved work only. **Recommended:** make the
  repository private (GitHub → Settings → General → Danger Zone → Change
  visibility), so hidden and deleted projects really are private. Render
  deploys private repositories through its GitHub connection: before
  switching, check that the Render service is linked to the repository via
  Render's GitHub app (Render → service → Settings → Repository) and that the
  app has access to it, or deploys stop. Trade-offs: the code is no longer
  publicly visible, and the one-click deploy link under "Deployment" only
  works for Render accounts whose GitHub connection can see the repository.
  Token sign-in works the same; collaborators' classic tokens need the
  `repo` scope either way.
- The token lives in that browser's localStorage
  (`sveltia-cms.user`), on the same origin as the public site. Any script
  the site loads could read it, so keep third-party scripts to the ones the
  site CSP already allows (GA4, Meta Pixel, Turnstile), and never add Google
  Tag Manager custom-HTML tags. For more isolation, serve `public/admin/`
  from its own origin later (e.g. `admin.anjoraindia.com` as a separate
  static site with the same files and the admin CSP).
- The owner guide asks for fine-grained tokens limited to this repository
  with **Contents: Read and write**, one per device, 90 days (never "No
  expiration"). A collaborator's classic `repo` token reaches all of that
  person's repositories: 90 days, used only for this admin.

**Testing the admin locally.**

```bash
npm run dev
```

Open http://localhost:4321/admin/index.html (or `/admin/`, which redirects
there in development). On localhost the sign-in screen also offers **Work
with Local Repository** (Chrome or Edge): pick this project's folder and the
admin reads and writes the files on disk instead of GitHub, so you can try
changes and see them in the dev server without committing anything. Choose
**Sign In Using Access Token** instead to test against GitHub (saves are real
commits).

**If the deploy branch changes** (for example when the site moves to `main`),
update `backend.branch` in `public/admin/config.yml` in the same commit.

---

## Environment variables

Copy `.env.example` to `.env` for local work. On the server, set them in the
environment. All are optional.

- `PUBLIC_*` values (Analytics, Meta Pixel, Search Console, Turnstile site key)
  are **baked in at build time**: rebuild after changing them.
- Secrets (`RESEND_API_KEY`, `SMTP_*`, `TURNSTILE_SECRET_KEY`) are read at
  runtime and never reach the browser.

### Email delivery (required for the forms)

Without a mail provider in production the forms do not pretend to succeed:
visitors are shown the WhatsApp and email alternatives instead.

**Google Workspace mailbox (inquiry@anjoraindia.com)**

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=inquiry@anjoraindia.com
SMTP_PASS=<app password>
ENQUIRY_FROM_EMAIL="ANJORA INDIA Website <inquiry@anjoraindia.com>"
ENQUIRY_TO_EMAIL=inquiry@anjoraindia.com
```

Create the app password under Google Account → Security → 2-Step
Verification → App passwords.

**Resend:** verify `anjoraindia.com` in Resend, then set `RESEND_API_KEY` and
`ENQUIRY_FROM_EMAIL="ANJORA INDIA Website <website@anjoraindia.com>"`.

The visitor's address is set as Reply-To, so replying to the notification
email answers them directly.

### Spam protection

Built in: a hidden honeypot field, a minimum fill time, link limits and a
per-IP rate limit (5 submissions per 10 minutes). For extra protection add
Cloudflare Turnstile keys (`PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`).

The rate limit is kept in memory per server process: with several instances
behind a load balancer, also rate-limit `/api/enquiry/` at the proxy or CDN.

---

## Deployment

### Free preview link (Render)

1. Open https://render.com/deploy?repo=https://github.com/thecorporatepotfiles-alt/websiteAnjora-India-website-design
2. Sign in (GitHub sign-in is easiest) and click **Deploy Blueprint**.
3. After the first build (a few minutes) the site is live at a link like
   `https://anjora-india-xxxx.onrender.com`. Every push to the default branch
   redeploys it.

`render.yaml` holds the settings. The free plan sleeps after 15 minutes
without visitors (the next visit takes about a minute). Preview copies send
`X-Robots-Tag: noindex`, so only anjoraindia.com is ever indexed. Add the
email settings (see below) under the service's **Environment** tab, and point
anjoraindia.com at it under **Settings → Custom Domains** when ready (a paid
plan avoids the sleep).

### Any Node host

The site needs a Node 22 host (a VPS, Render, Railway, Fly.io, a Docker host, etc.).

```bash
npm ci
```

```bash
npm run build
```

```bash
PORT=4321 npm start
```

Or with Docker:

```bash
docker build -t anjora-web --build-arg PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX .
```

```bash
docker run -d -p 4321:4321 --env-file .env --restart unless-stopped anjora-web
```

### Put a proxy in front for HTTPS

`server.mjs` sends the security headers (CSP, HSTS over HTTPS,
X-Frame-Options, Referrer-Policy, Permissions-Policy) and long-cache headers
for hashed assets. Terminate TLS and compress at Cloudflare, nginx or Caddy,
and forward `X-Forwarded-Proto` and `X-Forwarded-For`. Example nginx block:

```nginx
server {
  server_name anjoraindia.com;
  listen 443 ssl http2;
  # ssl_certificate … (e.g. via certbot)
  gzip on;
  gzip_types text/css application/javascript image/svg+xml application/json text/plain application/xml;
  location / {
    proxy_pass http://127.0.0.1:4321;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
}
server {
  server_name www.anjoraindia.com;
  listen 443 ssl http2;
  return 301 https://anjoraindia.com$request_uri;
}
```

Redirect `http://` and `www.` to `https://anjoraindia.com`. The site URL is set
in `astro.config.mjs` (`site`) and `src/config/site.ts`; change both if the
domain ever changes, and add the new host to `security.allowedDomains`.

---

## SEO, analytics and tracking

- Every page has a unique title and description, a canonical URL, Open Graph
  and Twitter tags and JSON-LD (Organization, WebSite, BreadcrumbList,
  Service, WebPage).
- `/sitemap-index.xml` is generated at build time; `/robots.txt` points to it
  and keeps `/api/` and `/thank-you/` out of search.
- **Google Search Console:** verify the domain by DNS (recommended) or set
  `PUBLIC_GSC_VERIFICATION`, then submit `https://anjoraindia.com/sitemap-index.xml`.
- **Google Analytics 4** and **Meta Pixel** load only after a visitor accepts
  the cookie banner (Consent Mode v2 for GA4). The banner appears only once an
  ID is set. "Cookie settings" in the footer reopens it.
- Tracked events: `generate_lead` (form sent; Meta `Lead`), `whatsapp_click`,
  `phone_click`, `email_click` (Meta `Contact`), `cta_click`, `form_error`.
  Mark any link for tracking with `data-track="event_name"`. In GA4, mark
  `generate_lead` as a key event.

---

## Before launch

Run `npm run build && npm run check:launch` and work through its warnings, then:

- [ ] Email delivery configured on the server; send a test enquiry from both forms
- [ ] Privacy policy reviewed by the business (Grievance Officer name added)
- [ ] GA4 / Meta Pixel IDs set (optional), Search Console verified, sitemap submitted
- [ ] HTTPS, `www` → apex and `http` → `https` redirects in place
- [ ] Test on a real phone: menu, forms, WhatsApp and call buttons
- [ ] Share a page on WhatsApp/LinkedIn to confirm the preview image
- [ ] Portfolio admin: Sveltia CMS up to date (`npm outdated @sveltia/cms`), repository visibility decided (public = hidden projects readable on GitHub), owner signed in once at `/admin/`

---

## Brand rules for anyone editing the site

From the ANJORA INDIA Brand Guidelines:

- **Colours:** Saffron `#E58A24`, Charcoal `#17191F`, Ivory `#F5F0E6`. Purple
  `#6B2FB3` appears only in the logo's triangle. Muted Gold `#C49A55` is a fine
  detail on charcoal, never on saffron.
- **Type:** Sora (600/700) for headlines, Manrope for body text. The tagline is
  Manrope 600, uppercase, wide tracking.
- **Logo:** always use `<Logo />` (official geometry). Never type "ANJORA" in a
  font as a logo, and never rotate, stretch, recolour or add shadows or glows.
- **Motion:** elements rise and settle (0.4–0.8 s, ease-out); no bounce or spin.
  Everything respects "reduce motion".
- **Imagery:** no stock photos. Use real work, or the brand's geometric
  elements: the sun ring, triangle, level line and slope.
- Never publish invented clients, projects, testimonials or statistics.
