# SREE UNDEREYE

A Next.js / React / TypeScript skincare assessment and weekly tracker. The private sign-in uses usernames and passwords stored as bcrypt hashes in Supabase. Vercel runs the server endpoints that verify credentials and keep each user's assessment separate. Tracker photos remain in the browser.

## Local development

Install Node.js 24 and npm. Set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env.local`; the secret key must stay server-side and must never use a `NEXT_PUBLIC_` name. Then run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000/.

## Supabase setup

1. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor. It creates a private `app_users` table, password verification functions, and the per-user `user_assessments` table.
2. Add approved users from the SQL Editor with `select public.add_app_user('username', 'A_NEW_UNIQUE_PASSWORD_OF_AT_LEAST_12_CHARACTERS');`. The function hashes the password with bcrypt before storing it. The SQL command itself contains the password, so use a fresh password and don't save or share that query.
3. The app has a sign-in form only. Users are authenticated by the server using the private table; no Supabase Auth email or confirmation flow is involved. Disable or leave unused Supabase Auth sign-ups.

## Vercel deployment

Connect this GitHub repository to Vercel. In the Vercel project's **Environment Variables**, add these for Production:

- `NEXT_PUBLIC_SUPABASE_URL`: the Supabase project URL.
- `SUPABASE_SECRET_KEY`: the Supabase secret key (`sb_secret_...`) or legacy `service_role` key. Set its type to **Secret**. Never expose it in browser code, GitHub variables, or a `NEXT_PUBLIC_` variable.

Redeploy after adding or changing variables. The GitHub Actions workflow runs checks and a Next.js build; GitHub Pages cannot host the server-side login endpoints.

## Data and privacy

- `app_users` stores `username`, a bcrypt `password_hash`, an active flag, and an ID. It never stores plaintext passwords.
- `user_assessments` stores each user's draft and completed result under that user's ID. Browser clients cannot read these tables directly; the server checks the signed session and scopes all queries to that ID.
- Assessment photos are stored in the browser's local IndexedDB tracker, not Supabase.
- `lib/example.ts` contains fictional sample answers. The app offers educational guidance, not a diagnosis.
