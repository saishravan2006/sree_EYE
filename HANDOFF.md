# SREE UNDEREYE project handoff

## Project purpose
SREE UNDEREYE is a web app with an eye/under-eye assessment flow. The home page's **Start My Assessment** action should start or continue the assessment. The assessment should resume from the user's saved progress, and the results should reflect their answers.

## Product and account requirements
- There are only two intended users: `sreenitha` and `saishravan`.
- Login uses username and password only. There should be no public signup and no email confirmation or email-based login flow.
- Each user must see and update only their own assessment progress/results. This is implemented by associating assessment rows with the user's ID in the app's own users table.
- Passwords must be stored as bcrypt hashes, never plaintext. Passwords that were shared earlier in the conversation/screenshots should be considered exposed and reset to new unique values. Do not copy them into code, docs, issues, or logs.
- The user's intent is a small closed group. A public Vercel URL is still reachable on the internet; username/password gating is not the same as a private network. Avoid claiming the site is network-private unless access restrictions are actually configured.

## Repository and deployment
- GitHub: https://github.com/saishravan2006/sree_EYE
- Vercel app/login: https://sreeeye-three.vercel.app/login/
- Supabase project URL: https://ljoaomleclhnucacaenj.supabase.co
- Latest auth/data implementation noted in the prior work: commit `5a3d9aa` (`Use private username table authentication`). Earlier related commits: `5dec2fc`, `feb64ad`, `9dfc079`.
- User reported pushing/redeploying to Vercel. Do not assume the current live deployment is verified until you test it.
- GitHub Pages workflow was changed to build/CI only; server routes require the Vercel deployment.

## Current authentication and data design
The app uses a custom server-side login backed by Supabase Postgres, not Supabase Auth:

- `public.app_users` holds a UUID, username, bcrypt password hash, active status, and creation time.
- `public.user_assessments.user_id` references `public.app_users.id`; this is the ownership boundary for assessment payloads.
- `public.add_app_user(username, password)` creates or updates a user with a bcrypt hash. The function/schema is in `supabase/schema.sql`.
- `public.verify_app_login` verifies credentials server-side.
- Server routes: `app/api/auth/login/route.ts`, `app/api/auth/me/route.ts`, `app/api/auth/logout/route.ts`, and `app/api/assessment/route.ts`.
- `lib/server/session.ts` signs/verifies an HTTP-only session cookie.
- `lib/server/supabase-admin.ts` uses server-only Supabase credentials. Do not put a Supabase secret/service-role key in browser code or a `NEXT_PUBLIC_` variable.
- `app/login/page.tsx` provides username/password login without signup. `components/shell.tsx` uses the session and user-scoped assessment API.
- Assessment data is expected to be saved after progress is made; simply having a user account does not create an assessment row.
- Photos are currently held in browser IndexedDB, not Supabase.

## Environment variables
Vercel project environment variables needed by the current server implementation:

1. `NEXT_PUBLIC_SUPABASE_URL` = the Supabase project URL above.
2. `SUPABASE_SECRET_KEY` = the Supabase server secret key (`sb_secret_...`) or compatible legacy service-role key. Set it as a Vercel **Secret** for **Production** (and Preview/Development only if those deployments need it). The actual value is deliberately not documented here. If unavailable, retrieve/create it in the Supabase dashboard and add it directly in Vercel; never paste it into chat or source control.
3. `NEXT_PUBLIC_SUPABASE_ANON_KEY` may be an older variable and is not used by the current server-only database path. Confirm against the current source before removing it.

After changing Vercel environment variables, redeploy so server functions get the new values.

## Supabase setup and account operations
- Apply the current `supabase/schema.sql` in the Supabase SQL Editor before running account-management SQL.
- The user previously ran SQL that created the `app_users` rows and a screenshot showed both usernames active with bcrypt hashes. That screenshot does not prove which password is currently valid.
- Add/reset a password only by running this in Supabase SQL Editor, replacing the placeholder with a new unique password of at least 12 characters:

```sql
select public.add_app_user('sreenitha', 'REPLACE_WITH_NEW_UNIQUE_PASSWORD_12_OR_MORE_CHARS');
select public.add_app_user('saishravan', 'REPLACE_WITH_NEW_UNIQUE_PASSWORD_12_OR_MORE_CHARS');
```

- Do not use a short/sample password in production. Never include the real replacement password in this handoff, source control, or a public channel.
- To inspect whether each account has saved assessment state:

```sql
select u.username, a.updated_at, a.payload
from public.app_users u
left join public.user_assessments a on a.user_id = u.id
order by u.username;
```

A `NULL` assessment timestamp/payload means there is not yet a saved assessment row for that account; it does not mean login failed. Test by logging in as that user, answering/saving some assessment steps, then rerun the query. Keep database access restricted to trusted operators; review row-level security and API ownership checks.

## Previously observed state
- On the later live-site check, `https://sree-eye.vercel.app/` and `/login/` returned HTTP 200. Unauthenticated `/api/auth/me/` and `/api/assessment/` returned HTTP 401. A deliberately invalid login returned HTTP 401, which shows the login RPC/server configuration was reachable.
- That check found the login RPC returns `user_id`, while the route expected `id`. The route was corrected to use `user_id`, and the login text was updated to describe the custom account system. The production build passed after the correction. Check Git history and live Vercel deployment to confirm this correction is deployed before testing real sign-ins.
- A Supabase screenshot showed `app_users` containing active `sreenitha` and `saishravan` rows with bcrypt hashes.
- The join query above returned both accounts with `updated_at` and `payload` as `NULL`. At that point, there was no saved assessment state for either account.
- The user believed a Supabase secret might already have been added in Vercel, then said the site had been redeployed. The exact secret variable name/value and successful server-side connection were not independently verified in the conversation.

## Verification done / remaining
Prior implementation work reported successful `npm run build` and `npx tsc --noEmit --incremental false`. The local build emitted a Node 20 deprecation warning for actions; the Vercel workflow was using Node 24. Do not claim production functionality has been tested based on a successful build alone.

Next checks:
1. Inspect the repo's current state and `supabase/schema.sql` before changing anything.
2. Confirm the Vercel Production variables are present with the names above; do not reveal secret values.
3. Test login with each account using newly reset credentials if needed.
4. For each user, save assessment progress, sign out, sign back in, and verify that progress resumes.
5. Run the join query and confirm rows are associated with the expected username; confirm users cannot access each other's assessment data.
6. Verify the live Vercel deployment points to the expected latest commit and check its runtime logs for missing env/config errors.

## Guidance for the next AI
The user has been confused by the distinction between Supabase Auth users and the app's custom `app_users` table. Explain in plain language: these two named accounts live in `app_users`, passwords are checked by the server, and each account's assessment is linked to its UUID. Do not direct them to create Supabase Auth email accounts. When asking the user to do dashboard steps, give one clear step at a time and name the exact dashboard section/button. Never ask for or repeat secret keys or passwords.
