# Emirati Hokm — setting up accounts (one time, about ten minutes, free)

By itself the game can only remember players on the device they play on.
To let a username and PIN work on **any** device — with one leaderboard for everyone and bots that learn from
everyone's games — the game uses a free Firebase project that belongs to you. Until you do this, the game still
works: it simply keeps each player's data on their own device.

Firebase's free "Spark" plan needs no card. This game uses two of its services: **Authentication** (it checks the
PINs) and **Realtime Database** (it stores stats, the leaderboard and what the bots learn).

## 1. Create the project

1. Go to <https://console.firebase.google.com> and sign in with a Google account.
2. **Create a project** (any name, e.g. `emirati-hokm`). Google Analytics is not needed — you can switch it off.

## 2. Switch on username + PIN sign-in

1. In the left menu: **Build → Authentication → Get started**.
2. Under **Sign-in method**, choose **Email/Password**, switch **Enable** on, and **Save**.
   (Players never type an email: the game turns each username into a private code and uses that.)

## 3. Create the database and paste its rules

1. In the left menu: **Build → Realtime Database → Create Database**.
2. Pick the location nearest to your players, choose **Start in locked mode**, and **Enable**.
3. Open the **Rules** tab, delete what is there, paste everything from the box below, and press **Publish**.

```json
{
  "rules": {
    "names": {
      ".read": true,
      "$key": {
        ".write": "auth != null && !data.exists() && newData.val() === auth.uid && auth.token.email === $key + '@players.example.com'"
      }
    },
    "lb": {
      ".read": true,
      "$uid": {
        ".write": "auth != null && auth.uid === $uid",
        ".validate": "newData.hasChild('key') && root.child('names').child(newData.child('key').val()).val() === $uid"
      }
    },
    "users": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "proof": {
      ".read": true,
      "$uid": {
        ".write": "auth != null && auth.uid === $uid"
      }
    },
    "bots": {
      ".read": true,
      "$bot": {
        "$mode": {
          "$stat": {
            ".write": "auth != null",
            ".validate": "newData.isNumber() && newData.val() >= 0 && ((!data.exists() && newData.val() <= 400) || (data.exists() && newData.val() >= data.val() && newData.val() - data.val() <= 400))"
          }
        }
      }
    },
    "learn": {
      ".read": true,
      "$level": {
        "$tally": {
          "$i": {
            ".write": "auth != null",
            ".validate": "newData.isNumber() && newData.val() >= 0 && ((!data.exists() && newData.val() <= 100000) || (data.exists() && newData.val() >= data.val() && newData.val() - data.val() <= 100000))"
          }
        }
      }
    },
    "train": {
      ".read": true,
      "$bot": {
        "$part": {
          "$key": {
            ".write": "auth != null && (auth.token.email === 'ufd65ed5e9bf6cfb7af48001d0834fbfb3e98d834@players.example.com' || auth.token.email === 'uc4a3c8cf637b3e216bb61b687fe5236a8dcb635a@players.example.com')",
            ".validate": "newData.isNumber()"
          }
        }
      }
    }
  }
}
```

**Updating from v0.10?** Nothing changes here: v0.11 uses the same rules. (From v0.9: the rules gained a `train` block in v0.10 — open the Rules tab again, replace everything with the box above, and press Publish. Paste only what is inside the box: it must start with `{` and end with `}`.)

What the rules mean: anyone may read the leaderboard, the bots' stats and what the bots have learnt; a username can
be registered once, by the account it belongs to; each player can write only their own stats and settings; and the
bots' numbers can only ever go up, a little at a time.

## 4. Copy the two values into `config.js`

1. Click the **gear** next to *Project Overview* → **Project settings**. On the **General** tab, under *Your apps*,
   press the **`</>`** (Web) button, give the app any nickname and press **Register app** (no hosting needed).
2. The page shows a block of settings. You need two lines from it:
   - `apiKey: "AIza…"`
   - `databaseURL: "https://…firebaseio.com"` (or `…firebasedatabase.app`).
     If that line is missing, copy the address shown at the top of **Realtime Database → Data** instead.
3. Open `public/config.js` in the repository and paste them between the quotes:

```js
firebase: {
  apiKey: 'AIza…your key…',
  databaseURL: 'https://your-project-default-rtdb.firebaseio.com'
},
```

4. Save (commit) the file. Cloudflare deploys it within a minute or two, and the main menu will then say stats are kept "on any device". The game's server reads the same file, so it checks accounts against the same project.

The API key is meant to be public (it only names your project); the rules above are what protect the data.

## 5. Right after it is live

- **Sign in as `themajod` and as `majid` once**, with their PINs, before sharing the link — that registers both
  usernames to you.
- Players choose a username and PIN again: all scores started from zero with v0.9.

## Updating the game later

When a new version is pushed, **`public/config.js` keeps your values** — whoever builds the game carries them over.
If you ever replace the files by hand, keep your own `config.js` and not the empty one from the zip.

## Good to know

- The "Yo Players" list is in `config.js` too: add a line per player, `{ user: 'username', say: 'the line' }`.
- A PIN has 4–6 digits. Firebase slows down anyone who keeps guessing, but a PIN is not a bank password — tell
  players not to reuse an important one.
- Stats are counted by each player's own device and sent to your database. That means a determined cheat could
  inflate their own numbers (never anyone else's).
- Free limits: 1 GB stored and 10 GB downloaded a month — far more than a table of friends will use. You can watch
  usage under **Realtime Database → Usage**.
