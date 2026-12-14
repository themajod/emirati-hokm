# Emirati Hokm v0.11

A 4 or 6 player Emirati trick-taking card game.

- `public/` — the game itself (a static page)
- `worker/index.js` — the game's server: every online table is one Cloudflare Durable Object
- `wrangler.jsonc` — how Cloudflare deploys the two together
- `public/config.js` — the site's own settings (accounts, the "Yo" list). Keep your copy when updating.

Set-up notes: `CLOUDFLARE.md` (hosting) and `SETUP.md` (accounts and leaderboards).
