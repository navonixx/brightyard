# Deployment guide — Alderwell Creative website

Written for whoever deploys the site.

## What is deployed

- **The application.** The public site and the private admin are one Next.js 16.4 app (`e:\mind\brightyard`).
- **Hosting.** It is hosted on Vercel, project "brightyard". A push to `main` deploys production automatically.
- **Branch.** The new website is on branch `site-cinematic`.

## 1. Requirements

- Node.js 20 or later (built and tested on Node 24.18, npm 11.16).
- A Postgres database (Neon) in `DATABASE_URL`. It is used by the admin and by the contact form.

## 2. Environment variables

Copy `.env.example` to `.env.local` locally, or set the variables in Vercel → Settings → Environment Variables. The public site needs:

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical URLs, sitemap, Open Graph, JSON-LD. |
| `DATABASE_URL` | yes | Contact enquiries are stored here (admin → Leads). |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | optional | Phone alert for each new enquiry. |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | optional | Email copy of each enquiry to the studio inbox (Gmail App Password). |

- **Server-only secrets.** Only `NEXT_PUBLIC_*` values reach the browser; never put a secret in one of them.
- **No payment variables.** The shop has no checkout.

## 3. Build and verify locally

```bash
npm ci
npm run assets:check     # registry files exist; no review/blocked assets published
npm run lint
npm run typecheck
npm run build
npm run test:e2e         # starts `next start` on :3100 and runs Chromium, mobile, Firefox and WebKit
npm start                # serve the production build on :3000
```

Regenerate optimised images after changing approved assets: `npm run assets:build`. Refresh the scene matrix after editing `src/data/site/scenes.ts`: `npm run docs:scenes`.

## 4. Deploy

1. Review the branch: `git log main..site-cinematic`.
2. Optional preview first: push the branch (`git push -u origin site-cinematic`). Vercel builds a preview URL to check before production.
3. Merge to `main` and push. Vercel builds and promotes it to production.
4. After deploy, check:
   - `/`, `/work`, `/services`, `/shop`, `/contact`, one `/work/<slug>` and one `/demo/<slug>`.
   - `/sitemap.xml` and `/robots.txt`.
   - Submit one test enquiry, confirm it appears in admin → Leads, then delete it.
   - Measure field performance (Vercel Speed Insights or PageSpeed Insights) and record it in `PERFORMANCE_REPORT.md`.

## 5. Rollback

In Vercel → Deployments, promote the previous production deployment, or revert the merge commit on `main` and push.

## 6. Notes

- **Security headers** (`nosniff`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy`) are set in `next.config.ts`.
  - A Content-Security-Policy is not set yet, because the pages use small inline scripts (intro flag, JSON-LD).
  - Add a nonce-based CSP if one is required.
- **Search indexing.**
  - `robots.txt` disallows `/admin`, `/api`, `/p/` and `/demo/`.
  - Demo pages are also `noindex`, because the brands are fictional.
- **Hobby-plan CPU limit.** The Lead Engine should keep running locally, not on Vercel. The public site is almost entirely static and uses little server CPU.
