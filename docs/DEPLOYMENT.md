# Deployment

## GitHub Pages static frontend

The repository includes `.github/workflows/deploy-pages.yml`. GitHub Pages can host
the exported frontend, but it cannot execute Next.js `/api/*` route handlers.
The Pages build temporarily excludes `apps/web/app/api`; live sports/news/FPL
proxies, authenticated server community/fantasy routes, AI routes and payments
will not run on Pages.

Configure repository Variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Enable GitHub Pages in repository Settings → Pages → Build and deployment →
GitHub Actions. Push to `master` or run the workflow manually. Public data/API
features require a Node-capable host (for example Vercel) or direct-browser
provider integrations with correct CORS and public/publishable credentials.

## Web / Vercel

Create a Vercel project rooted in `apps/web` or configure the monorepo root and Next.js root
directory. Set all required server secrets in Vercel project settings, never in repository
files or `NEXT_PUBLIC_*` variables.

Before production:

- apply Supabase migrations;
- configure auth redirect URLs;
- configure storage buckets and policies;
- configure and test AI provider keys;
- add rate limiting and usage enforcement;
- add payment provider server secrets and signed webhooks;
- configure observability and error reporting.

## Supabase

Apply migrations through the Supabase CLI or dashboard SQL editor. Review RLS policies under
the target roles and add admin-only policies using secure role checks, not editable profile
fields alone.

## Expo

Use EAS builds and configure release environment variables. Store public/publishable values only;
use EAS secrets for server-side values and never bundle provider secret keys. Submit Android and
iOS builds through the respective store processes.

## Payments

M-Pesa and card payments require provider-specific server implementation, credentials, signed
webhook verification, idempotency and reconciliation. This scaffold does not claim or simulate
a completed payment integration.
