# A. Hakim Group — business ledger app

Software created by Fazle Rabbi Bappy.

## What is here
- `index.html` — the web app for GitHub Pages. Sign-in and all data are stored in a Supabase project (server-side password check, sessions, access rules). Passwords are stored hashed (bcrypt) and are never sent to other users' browsers.
- `claude-page-version.html` — the original version that runs inside the Claude-hosted page (uses that page's own database). Kept for reference.

## Notes
- The page only holds the public Supabase key; all tables are locked and reachable only through checked server functions.
- Web version syncs by checking the server every few seconds, so two people see each other's changes within about 5 seconds.
- Version: matches app version 90 (Head Office loans with interest and repayment discount).

## Database
`supabase/migrations/` holds the database setup (tables, login functions, access rules). It contains no passwords or codes.
