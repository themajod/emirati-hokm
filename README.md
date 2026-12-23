# Emirati Hokm v0.28.8

Emirati Majlis card games: Hokm for four or six players, Trix for four, and Check for three to eight.

- `public/` — the game itself (a static page)
- `worker/index.js` — the game's server: every online table is one Cloudflare Durable Object
- `wrangler.jsonc` — how Cloudflare deploys the two together
- `public/config.js` — the site's own settings (accounts, the "Yo" list). Keep your copy when updating.

Set-up notes: `CLOUDFLARE.md` (hosting) and `SETUP.md` (accounts and leaderboards).
