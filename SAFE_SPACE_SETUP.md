# The Safe Space — setup & privacy notes

CalmaraHealth's anonymous vent box, now a real page of the site at
**`#safe-space`** — in the header nav (between Self-Care and Talk to the AI)
and in the footer under *Explore*.

## How it works

| Piece | File |
|---|---|
| Page | `src/pages/SafeSpacePage.tsx` |
| Route | `src/App.tsx` — added `'safe-space'` to `VALID_PAGES`, `PAGE_TITLES`, and the render switch |
| Nav | `src/components/Header.tsx` (`NAV_ITEMS`) + `src/components/Footer.tsx` Explore links |
| API | `api/safe-space.js` — Vercel serverless function (ESM, no config needed): vents, named replies, reactions, lifetimes, moderation |
| Endpoint setting | `src/data/siteConfig.ts` → `integrations.safeSpaceEndpoint` |
| Database driver | `pg` (added to `package.json`) |

## Anonymous by design — what "anonymous" actually means here

- The form has **no name, email, phone, or account fields at all**. There is
  nothing identifying to submit.
- The API accepts only `{ text, mood }` (plus `like/unlike` reactions) and
  stores only `{ id, text, mood, likes, created_at }` in Postgres.
- It **never reads or logs IP addresses, user agents, cookies, or referrers**
  (no analytics-style capture anywhere in the request path), so a vent cannot
  be traced back to its sender — the database simply doesn't contain that
  information. The wall shows only *"Someone · 2h ago"* + a mood tag.
- On posting, the API returns a random **poster token** to that browser once
  and stores only its SHA-256 hash. It lets the poster reply to their own vent
  later as “Original poster” — still nameless — without any account.
- A hidden honeypot field silently drops bot spam.
- Responses send `Cache-Control: no-store`.

Honest limit: this guarantees *CalmaraHealth* collects and displays no
*venter* identity. Device/network-level privacy (a school or work Wi-Fi's
own logs) is outside any website's control — copy on the page is worded
accordingly.

## Replies — open chat, but not anonymous

Every vent can be opened into a thread ("Join the conversation"):

- **Replying requires a first name or nickname** (2–30 characters, remembered
  in the replier's browser for next time). That is deliberate: the venting
  person can recognise who is talking to them and talk back.
- The original poster answers as **“Original poster”** (OP badge, right-aligned
  bubble) — verified server-side by the poster-token hash, never by name.
- Replies are stored in `safe_space_replies` and returned nested under their
  vent by `GET /api/safe-space`.
- **Safety rule (built into the UI copy):** no phone numbers, social handles,
  addresses, or meetup plans in public replies. Conversations stay in-thread,
  visible, and moderatable rather than moving to private channels between
  strangers — important for a community that includes teenagers.
- Moderation: `DELETE /api/safe-space?replyId=...` with the admin key removes
  a single reply; `?id=...` removes a vent and all its replies.

## How long a vent lasts

The poster picks at posting time (the choice is on every card, with a live
“Ends in 12h” / “Stays up · Forever” pill):

| Choice | Behaviour |
|---|---|
| **Forever (suggested, pre-selected)** | Never expires — stays up so later visitors keep seeing they are not alone |
| 24 hours | Disappears after a day, replies included |
| One week | Disappears after 7 days, replies included |
| One month | Disappears after 30 days, replies included |

Expired vents are filtered out of `GET` immediately and pruned from the
database on the next write. `expires_at` is a column on `safe_space_vents`;
the schema migration in `api/safe-space.js` adds it automatically.

## Storage — you already have the database

No new service to sign up for. The Vercel project
**`calmarahealth.com-jvlz`** already has a Postgres database attached
(`DATABASE_URL` / `DATABASE_URL_POOLED` are injected automatically), and
`api/safe-space.js` uses it via the `pg` driver. The table
(`safe_space_vents` + `safe_space_replies`, max 500 vents) is **created/migrated automatically on first use** —
there is no SQL to run by hand.

Optional but recommended — moderation key:
Vercel → Project → Settings → Environment Variables → add
`ADMIN_KEY` = a long random secret only you know, then redeploy. Use it to
delete a post:

```bash
curl -X DELETE "https://calmarahealth.com/api/safe-space?id=POST_ID" \
  -H "x-admin-key: YOUR_ADMIN_KEY"
```

(Post IDs are in the `safe_space_vents` table / returned by the POST response.)

## Going live

1. **Commit & push these files to `main`** on GitHub
   (`1kuda/calmarahealth.com`). Vercel auto-deploys the
   `calmarahealth.com-jvlz` project from `main`, so the Safe Space goes live
   at `https://calmarahealth.com/#safe-space` with no dashboard changes.
   (If the site was deployed by uploading a built zip instead, rebuild with
   `npm run build` and upload the new `dist` **plus** the `api/` folder.)
2. **Before announcing it**, decide on the starter posts: `SEED_POSTS` in
   `SafeSpacePage.tsx` contains 4 clearly tagged *Example* vents so the wall
   doesn't look empty at first. Set it to `[]` if you'd rather launch empty,
   or replace them with real (permissioned) community sentiment.
3. **Check the wall daily at first.** An open vent box attracts honesty —
   and occasionally spam. The honeypot handles most bots; `ADMIN_KEY`
   deletion handles the rest. If abuse becomes a problem, the next step is
   approve-before-posting (add a `status` column; only return approved rows).

## Demo mode (why it still works before deployment)

Locally (`npm run dev` / `npm run preview`) there is no `/api` function, so
the page automatically falls back to: example posts + your own vents saved
in your browser, with a small honest note under the wall saying so. On
Vercel, the same code connects to Postgres and the wall becomes shared by
every visitor — with zero code changes.

## Notes on tone & safety (matched to the rest of CalmaraHealth)

- Copy follows the site's voice and boundaries ("peer support only, not
  therapy or emergency care") and links to the existing **Urgent Help** page
  and the verified **Find A Helpline** directory from `siteConfig.ts`.
  Following the site's own rule, **no phone numbers are hard-coded** in the
  Safe Space — verify a local Zimbabwe line first, then optionally add it to
  `EMERGENCY_REGIONS` in `siteConfig.ts` so it flows everywhere.
- “I feel this too” reactions are anonymous and stored in the same row;
  no accounts, no tracking of who reacted.
- Unlike the WhatsApp community (where phone numbers may be visible, as the
  homepage notes), the Safe Space collects nothing identifying.

## Making it private instead of public (alternative)

If you'd rather only you/your team see vents: remove the wall `<section>`
from `SafeSpacePage.tsx` and keep the API as-is (posts still land in
Postgres, visible only in your Vercel Storage tab). Ask and the files can be
adjusted — or add a `status` column for approve-before-posting moderation.
