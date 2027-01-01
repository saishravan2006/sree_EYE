# SREE UNDEREYE

A static Next.js / React / TypeScript site. The four pages are Home, Assessment, Assessment Result and Tracker. The assessment has 37 questions followed by a required weekly photo. The result includes a copyable prompt for an AI chat. No API key or server is needed.

## Publish on GitHub Pages

1. Extract the ZIP. Open the **sree-undereye** folder in Terminal. The root should contain `package.json`, `app/` and the hidden `.github/` directory.
2. Make an empty GitHub repository. Do not initialize it with a README, license or .gitignore. Use a public repository only if you are comfortable with the source and the deployed site being public.
3. Run these commands in the extracted folder. Replace `YOUR_USERNAME` and `YOUR_REPO` with the account and repository name. Use a GitHub account with permission to push workflows.

```sh
git init
git add .
git commit -m "Add SREE UNDEREYE and weekly tracker"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

4. In the repository, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
5. In **Actions**, select **Publish SREE UNDEREYE** and click **Run workflow** on `main` if the initial push didn't deploy. After the deployment succeeds, open the URL listed under **Settings → Pages**. Subsequent pushes to `main` trigger a new build.

The workflow in `.github/workflows/pages.yml` tests the code and publishes `out/`. It uses the Pages base path automatically, including for a repository URL such as `https://YOUR_USERNAME.github.io/YOUR_REPO/`. Keep the hidden workflow directory when copying the folder. Do not commit `node_modules/`, `out/`, or personal photos.

## Develop locally

Install Node.js 24 and npm. From the folder run:

```sh
npm ci
npm test
npm run dev
```

Open http://localhost:3000/ and stop the server with Ctrl+C. To build a production copy, run `npm run build`. This produces `out/` with static HTML, JavaScript, fonts and images. Use a web server, not a double-click on the HTML file.

## Supabase account storage

The app uses Supabase email/password authentication and stores each user's assessment draft and result in `public.user_assessments`. Row-level security limits each signed-in user to their own row. Tracker photos remain in the browser's local storage.

1. In the Supabase SQL Editor, run [`supabase/schema.sql`](supabase/schema.sql).
2. In **Authentication → Providers**, enable Email. The app accepts usernames and maps them to internal Supabase Auth email identities (`sreenitha` maps to `sreenitha@gmail.com`, `saishravan` maps to `saishravan@gmail.com`, and other usernames map to `<username>@accounts.sree-undereye.invalid`). In **URL Configuration**, allow `http://localhost:3000/**` and your deployed site URL.
3. For local development, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`, then restart the dev server. The publishable key is public client configuration; never use a service role key here.
4. For GitHub Pages, add repository Actions variables named `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`; the Pages workflow supplies them at build time. Add the deployed Pages URL to Supabase's Auth redirect allowlist.
5. Create each approved account in **Authentication → Users → Add user → Create new user**. Use the username's mapped email, set a password, and auto-confirm the user; no invitation email is needed. Keep public sign-ups disabled. The app is sign-in only and Supabase Auth stores passwords securely; they are not stored in `user_assessments`.

## Other static hosts

For a domain-root deployment use Node.js 24, install with `npm ci`, run `npm run build`, and publish the **contents of out/**. Do not add a single-page app redirect to the home page: each route has its own index.html. For a subfolder, set `NEXT_PUBLIC_BASE_PATH` to the path, e.g. `/sree-undereye`, before building. Leave it unset for a domain root.

## Privacy and assessment behavior

- This export does not include the original site's access controls or user data. GitHub Pages can be public. The app does not authenticate visitors or encrypt saved browser data.
- Assessment answers stay in memory unless the user chooses to save them locally. The weekly tracker stores a resized photo in the user's browser with explicit consent. A week is Monday through Sunday in local time. The user can reuse or replace the current week's photo. Photos are not uploaded or included in the AI prompt.
- Moving to a different host or browser will not transfer prior photos or answers. Use a trusted browser profile. Do not commit real photos or assessment data to this repository.
- `lib/example.ts` contains fictional sample answers. `lib/assessment.ts` defines the editable starter values. The hero is generated editorial imagery, not a patient photograph. The app offers educational guidance, not a diagnosis. The user decides whether to send the text prompt to a separate AI service.
