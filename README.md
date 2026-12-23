# KoreaGo

KoreaGo brings the original Java desktop Korean learner into the browser. Ten beginner lessons cover Hangul, greetings, counting, colors, food, family, days, verbs, adjectives and questions. Each lesson has key words with romanization, a tip, and an illustrated lesson card. Learners practice by topic, take a mixed review or the 20-question final test, and track lesson completion, XP, streaks and badges.

**Live site:** https://majorfrieza.github.io/koreago-web/

## Run locally

You need Node 22.13 or newer and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev        # http://localhost:3000
```

Other scripts:

| Command | What it does |
| --- | --- |
| `pnpm test` | Run the tests (Vitest) |
| `pnpm lint` | Check the code with ESLint |
| `pnpm typecheck` | Check types with TypeScript |
| `pnpm build` | Build the static site into `dist/` |
| `pnpm preview` | Serve the built site at http://localhost:3000/koreago-web/ |

## How it works

- **React + Vite** single-page app, with **TanStack Router** for the `?view=` tabs.
- **Progress is saved in the browser** (`localStorage`). There is no account or server, so progress stays on that device and browser. Learners can reset it from the Badges page.
- **Deploys to GitHub Pages** through [.github/workflows/deploy.yml](.github/workflows/deploy.yml) on every push to `main`. The workflow lints, tests, builds and publishes.

## Project layout

```
src/
  main.tsx              App entry
  router.tsx            Routes
  home.tsx              Classroom page (Learn / Practice / Badges)
  classroom.css         Classroom styles
  components/           Dashboard, lesson dialog, quiz, error pages
  lib/curriculum.ts     Lessons, words, quiz questions and the final test
  lib/progress.ts       Saved progress, streaks, XP and score feedback
public/img/lessons/     Illustrated lesson cards from the desktop app
```

To add or edit lesson content, change `src/lib/curriculum.ts`.

## Credits

Based on the KoreaGo Java desktop app by Group 3 Benny Java (Hafizh Armansyah, Faqrulrazi, Macallister Anak Alias).
