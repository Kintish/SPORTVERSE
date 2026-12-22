# Deployment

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
