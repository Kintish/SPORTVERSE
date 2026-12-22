# Setup

## 1. Install

```sh
npm install
cp .env.example .env.local
```

## 2. Supabase

1. Create a Supabase project.
2. Apply `supabase/migrations/202612220001_initial.sql` using the SQL editor or Supabase CLI.
3. Configure email/password and any enabled OAuth providers.
4. Set allowed redirect URLs.
5. Create private storage buckets as needed and add bucket/object policies matching `auth.uid()`.
6. Set web and mobile anon/publishable keys.

Do not expose `SUPABASE_SERVICE_ROLE_KEY` to either client app.

## 3. AI

Set `AI_PROVIDER` to `openai`, `anthropic`, or `gemini`, and configure the matching server key.
The Next.js API route is server-side. Restart the dev server after changing environment variables.

## 4. Web

```sh
npm run dev:web
```

Open `http://localhost:3000`.

## 5. Mobile

Set `EXPO_PUBLIC_API_BASE_URL` to a reachable web/API origin. Android emulators commonly need
the host machine LAN address rather than `localhost`. Start Expo:

```sh
npm run dev:mobile
```

Only publishable Supabase keys and public API origins belong in Expo variables.

## 6. Tests and checks

There is no claim of passing a full test suite until dependencies are installed and
app-specific tests/builds are run. At minimum, run:

```sh
npm install
npm run build:web
npm run check
```
