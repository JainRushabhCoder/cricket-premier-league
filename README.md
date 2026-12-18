# Cricket Premier League Auction Manager

Next.js full-stack IPL-style auction starter. `/` is the public live scoreboard. `/admin` is the admin console. Only the admin console can place bids, call players, pause/resume, declare SOLD/UNSOLD, add players and change bid increments.

## Run locally
Requires Node.js 20+.
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open http://localhost:3000 for the public scoreboard. Visit http://localhost:3000/admin to sign in. Set `ADMIN_PASSWORD` to a unique password of at least 12 characters and `ADMIN_SESSION_SECRET` to a random secret of at least 32 characters in `.env.local`. With `USE_LOCAL_JSON=true`, updates are written to `data/auction-state.json`.

## Free hosting: GitHub + Vercel
GitHub stores the source code. Vercel runs the Next.js server and API routes. **GitHub Pages cannot run Next.js API routes**, so it cannot host this full-stack app by itself.

1. Create a GitHub repo for this source code.
2. Create a second **private** GitHub repo named `cricket-auction-data`; put `data/auction-state.json` in its root as `auction-state.json`.
3. Create a GitHub fine-grained token restricted to that private data repo, with Contents read/write permission.
4. Import the source repo into https://vercel.com/new.
5. Add these Vercel environment variables: `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO=cricket-auction-data`, `GITHUB_BRANCH=main`, `GITHUB_DATA_PATH=auction-state.json`, `USE_LOCAL_JSON=false`.
6. Add `ADMIN_PASSWORD` (at least 12 characters) and `ADMIN_SESSION_SECRET` (at least 32 random characters) as Vercel environment variables. Keep both private; do not use the `NEXT_PUBLIC_` prefix.
7. Redeploy. Share `/` as the public display. The admin visits `/admin` and signs in with the configured password.

The token is used only by server-side API code; never add it to a `NEXT_PUBLIC_` variable or commit it.

## JSON data
Edit `data/auction-state.json` before deployment to customize franchises, budgets, player list and auction settings. Money values are crore. Use unique player IDs. The seed player names are placeholders.

## Important limitations
- The Admin Console and Public Screen navigation buttons have been removed. `/admin` remains reachable by direct URL but requires the configured admin password. Admin API mutations verify a signed, HTTP-only, eight-hour session cookie; unauthenticated requests are rejected. The public scoreboard remains available at `/`.
- Use a long, unique admin password and a cryptographically random `ADMIN_SESSION_SECRET`. Rotate both if exposed. This starter does not include login rate limiting or multiple administrator accounts.
- GitHub JSON storage commits a new revision for every state-changing action. It is suitable for a small, low-concurrency auction, not high-frequency or simultaneous writes. GitHub API limits and write conflicts can occur.
- The public screen polls every 2.5 seconds; it is not a WebSocket implementation.
- Excel bulk import, countdown timer, undo/rollback, player photo upload and PDF/Excel report export are not included in this starter. Players can be added in the admin form or edited in JSON.
- For larger auctions, use Supabase/Postgres with realtime subscriptions rather than a GitHub JSON file.
