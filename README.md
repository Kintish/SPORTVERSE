# SPORTVERSE

**One world. Every sport. One community.**

This repository contains the SPORTVERSE web and Expo mobile MVP, Supabase migrations,
live public sports integration, AI provider boundaries, and setup surfaces for licensed
providers and payments.

## Prerequisites

- Node.js 20+
- npm 10+
- A Supabase project
- API keys for the AI providers you intend to enable

## Install

```sh
npm install
cp .env.example .env.local
```

Configure Supabase and at least one AI provider. Never place server-only secrets in
`NEXT_PUBLIC_*` variables or in the mobile app.

## Run

```sh
npm run dev:web
npm run dev:mobile
```

The web app is in `apps/web`, the mobile app in `apps/mobile`, shared contracts in
`packages/shared`, and database migrations in `supabase/migrations`.

## Live integrations

- Supabase: create the project, apply migrations, configure auth providers and URL
  allowlists, then set the environment variables.
- AI: configure provider keys server-side. The web API route chooses `AI_PROVIDER`.
- Payments: M-Pesa and card payment code is not included as a pretend integration.
  Add the selected PSP/Daraja credentials and webhooks in a server-only module.
- Mobile: Expo variables are public by design and must contain only anon/publishable keys.

See `docs/SETUP.md` and `docs/DEPLOYMENT.md`.
