# KoreaGo

KoreaGo brings the original Java desktop learner into the browser. Its ten beginner lessons cover Hangul, greetings, counting, and the vocabulary needed for everyday exchanges. Learners can practice by topic or take a mixed review, then track lesson completion, quiz scores, XP, streaks, and badges.

## Run locally

Use Node 22.13 or newer, pnpm, and the Netlify CLI. To work with saved progress, use the CLI linked to the Netlify project:

```sh
pnpm install
netlify link
netlify dev --port 8889
```

Open `localhost:8889`. `pnpm dev` also serves the UI without Netlify’s local platform integrations. `pnpm test` runs the test suite.

## How it works

TanStack Start and React render the classroom. Validated server functions use Drizzle and Netlify Database to store progress. There is no sign-in: saved progress is associated with a cookie in the current browser and does not sync between browsers. The app does not import progress from the desktop version. Netlify Image CDN serves the illustrated Seoul artwork.
