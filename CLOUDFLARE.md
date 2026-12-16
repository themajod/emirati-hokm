# Emirati Hokm on Cloudflare — set-up (one time, about ten minutes, free)

From v0.11 the game lives on Cloudflare. Cloudflare does two jobs:

- it **serves the page** (everything in `public/`), and
- it **runs the online tables** (`worker/index.js`). Every table is a small server of its own that is awake while a
  game is moving and asleep the rest of the time. A table no longer depends on its host's phone staying open.

Accounts, PINs, stats and the leaderboard stay where they are, in your Firebase project (see `SETUP.md`).
GitHub stays the place the code is kept: every push to this repository is deployed by Cloudflare by itself.

The free plan needs no card and no domain of your own.

## Part 1 — before the code is pushed

1. Go to <https://dash.cloudflare.com/sign-up>, create an account with your email and a password, and confirm the
   email Cloudflare sends you. If it asks what you want to do first, you can skip it.
2. In the dashboard's left menu open **Workers & Pages**. (The dashboard gives every new account a `workers.dev`
   subdomain the first time this page is opened.)
3. On that page find **Your subdomain** — it reads like `something.workers.dev`. Press **Change** next to it if you
   would like a nicer name; it is part of the game's address, and it is easier to choose now than later.
4. Send that subdomain to whoever builds the game. The game's address will be

   `https://emirati-hokm.YOUR-SUBDOMAIN.workers.dev`

   It has to be known before the code is pushed, because the old address (`themajod.github.io/emirati-hokm`) is
   turned into a signpost that sends every player, and every old invite link, to the new one.

## Part 2 — after v0.11 is in the repository

1. **Workers & Pages → Create application**.
2. Choose **GitHub** (it may be shown as **Import a repository → Get started**). GitHub opens and asks you to install
   the *Cloudflare Workers and Pages* app: choose **Only select repositories → `themajod/emirati-hokm`** and
   **Install & Authorize**.
3. Back in Cloudflare, pick **`emirati-hokm`** from the list.
4. On the set-up page:
   - **Project name:** `emirati-hokm` — exactly this. It must match the name in `wrangler.jsonc`, or the build fails.
   - **Build command:** leave it empty.
   - **Deploy command:** `npx wrangler deploy` (it is already filled in).
   - Leave everything else as it is.
5. Press **Save and Deploy** and wait about a minute for the build to finish.
6. Open `https://emirati-hokm.YOUR-SUBDOMAIN.workers.dev`. You should see the home screen with **v0.11** under the
   title.

### Check that it works

- Open `https://emirati-hokm.YOUR-SUBDOMAIN.workers.dev/api/ping` — a short line starting with `{"ok":true` means the
  game's server is running.
- Sign in, press **Create Online Table**, and open the invite link on a second device. Close the first
  device's page: the table should stay open, and the second device should become the host after half a minute.
- Open the old address, `https://themajod.github.io/emirati-hokm`. It should send you to the new one.

From now on there is nothing to do by hand: every push to GitHub is built and deployed by Cloudflare within a minute
or two. The list of builds is under **Workers & Pages → emirati-hokm → Deployments**.

## What the free plan gives

Cloudflare counts the game's server work per day (the day starts at 04:00 in the UAE, midnight UTC):

| What | Free each day | What the game uses |
|---|---|---|
| Table time awake | about 28 hours in all | one hour per table for every hour a game is actually moving; lobbies, paused games and finished matches cost nothing |
| Requests | 100,000 | about 30 for a quick Game |
| Storage writes | 100,000 | about 80 for a quick Game |
| Stored data | 5 GB | a table is about 16 KB, and is deleted when it ends |

That is roughly 28 one-hour games a day, or more shorter ones. Serving the page itself is free and not counted.

If a day's allowance ever runs out, or Cloudflare cannot be reached, nothing breaks: a new table is hosted from its
host's device instead, the way every table was before v0.11, until the servers are back.

A table nobody is connected to is kept for 10 minutes in the lobby and 60 minutes during a game, then cleared.

## If something goes wrong

- **The build fails and mentions the name.** The project name in Cloudflare is not `emirati-hokm`. Rename it under
  **Settings**, or delete the project and create it again with that name.
- **The build fails on `exports` or "Durable Object".** The build used an old Wrangler. Under
  **Settings → Builds** change the deploy command to `npx wrangler@latest deploy` and press **Retry**.
- **The page opens but online tables say they are hosted from this device.** Open `/api/ping`. If it does not answer
  with `{"ok":true…`, look at the last build under **Deployments**; its log says what went wrong.
- **Sign-in stopped working at the new address.** Only possible if you restricted your Firebase API key to the old
  website address in Google Cloud. Remove that restriction (the database rules protect the data, not the key): the
  game's server checks accounts too, and it has no website address to send.

## Later, if you want your own domain

Add the domain to Cloudflare, then **Workers & Pages → emirati-hokm → Settings → Domains & Routes → Add →
Custom domain**. Nothing in the game needs changing: it works at whatever address it is opened from.

## Optional: a relay for games hosted from a device (v0.16)

Phones on mobile data often can't connect to each other directly, which makes "Host from this device" games drop or
fail to connect. A TURN relay near the players fixes that. Cloudflare's TURN service has a generous free allowance.

1. In the Cloudflare dashboard open **Realtime → TURN Server** and create a TURN key. Copy its **Token ID** and
   **API Token**.
2. Open **Workers & Pages → emirati-hokm → Settings → Variables and Secrets** and add two **secrets**:
   `TURN_KEY_ID` (the Token ID) and `TURN_KEY_TOKEN` (the API Token).
3. Check: `/api/ice` should answer `{"ok":true,"iceServers":[…]}`.

Without these secrets everything works as before, using the network library's own relays.
