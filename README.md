# KoreaGo

[![Deploy to GitHub Pages](https://github.com/MajorFrieza/koreago-web/actions/workflows/deploy.yml/badge.svg)](https://github.com/MajorFrieza/koreago-web/actions/workflows/deploy.yml)

A friendly way to start learning Korean in the browser. Fifteen short lessons go from your first Hangul letter to shopping, telling the time and finding your way. Each lesson has key words with romanization and a tip, and most have an illustrated lesson card. A syllable builder shows how letters join into blocks, final consonants included. Learners practice with quizzes, spaced review, sentence building and a 20-question final test, and collect XP, streaks and badges along the way.

KoreaGo is the browser redesign of our Java desktop app, [Language-Learning-app](https://github.com/MajorFrieza/Language-Learning-app).

**[Open the live site](https://majorfrieza.github.io/koreago-web/)**. No sign-up is needed: progress saves in your browser.

![A tour of the app: the classroom dashboard, building 하, 한, 안, 온 and 옷 in the syllable builder, final consonants included, opening the Colors lesson, playing two words aloud, scrolling to the illustrated lesson card, marking it complete, which reaches the daily goal with confetti, answering the lesson quiz, two listening practice questions, two Hangul sounds questions, a round of review your mistakes, two spaced review words, building a sentence from word tiles, reading two Hangul blocks, saying two words in speaking practice, flipping Food & dining flashcards, the badges page, back to the updated dashboard, where the daily goal ring has turned gold, and a switch to dark mode](docs/demo.webp)

<sub>Recorded at 1920 × 1080, 2 min 17 s. [Download the MP4](docs/demo.mp4).</sub>

**Contents:** [Screenshots](#screenshots) · [Features](#features) · [Technology stack](#technology-stack) · [Local setup](#local-setup) · [Project layout](#project-layout) · [Technical decisions](#technical-decisions) · [Credits](#credits)

## Screenshots

Taken from the live site with some sample progress. Select an image to see it at full size.

**On a phone.** The sidebar becomes tabs at the top, with the bell and theme buttons beside the logo. Lessons show just their titles, so more fit on screen.

![Six phone screenshots: the classroom dashboard, a lesson's key words with listen buttons, the practice page, a sentence built from word tiles, a speaking practice word said right, and the dashboard in dark mode](docs/screenshots/phones.webp)

**Classroom.** The next lesson, the learning path, your progress, streak and XP, your daily goal, and your badges.

![Classroom dashboard with the next lesson, Food & dining, a learning path of 15 lessons with six completed, a 40% progress ring, a 6-day streak, 125 XP, and a daily goal of 20 XP with 10 earned today and three goal days this week](docs/screenshots/learn.webp)

**Syllable builder.** Pick a consonant, a vowel and an optional final consonant and see them join into one block, with where each letter sits, the romanization and the sound.

![Syllable builder on the Learn page: ㅎ, ㅏ and the final ㄴ picked, a diagram with ㅏ beside ㅎ and ㄴ underneath, the block 한 read as han, “ㄴ is the final consonant (받침), so it goes at the bottom and says n”, a Listen to 한 button, and grids of 14 consonants, 10 vowels and 14 final consonants](docs/screenshots/builder.webp)

| ![Food & dining lesson dialog with a tip about 주세요 and a list of key words, each with a listen button, romanization and meaning](docs/screenshots/lesson.webp) | ![The same lesson scrolled down to its illustrated lesson card of Korean foods and restaurant phrases](docs/screenshots/lesson-card.webp) |
| :-- | :-- |
| **Lesson.** A tip, then the key words with romanization, meaning and a 🔊 button. | **Lesson card.** The illustrated card from the desktop app, which opens at full size. |
| ![Practice page with spaced review showing 29 words due today, a mixed review of one question from each of the 15 lessons, review your mistakes with 3 to review, and recent quiz scores](docs/screenshots/practice.webp) | ![Flashcard for 김치, flipped to show gimchi and Kimchi, with Previous, listen and Next buttons](docs/screenshots/flashcard.webp) |
| **Practice.** Spaced review, a mixed review, your mistakes to review, listening, reading and speaking practice, sentence building, the final test, flashcards, and a quiz for each lesson. | **Flashcards.** Tap to flip, listen, shuffle, or use the arrow keys. |
| ![Listening question with a Play again button and “Hi / bye (casual)” chosen correctly: “안녕 (annyeong) means Hi / bye (casual)”](docs/screenshots/listening.webp) | ![Hangul sounds question “Which letter did you hear?” with ㅓ, ㅏ and ㅜ as choices, ㅓ answered correctly: “ㅓ makes the eo sound”](docs/screenshots/letters.webp) |
| **Listening practice.** Hear a word, then pick what it means. | **Hangul sounds.** Hear a letter’s sound, then pick the letter. |
| ![Reading practice question “How do you read this block?” showing 흣, answered heut: “That’s right! 흣 is ㅎ + ㅡ + ㅅ, read heut”, with a note that ㅅ at the end says t](docs/screenshots/reading.webp) | ![Speaking practice: “Say this word” 분, bun, Minute, with a Hear it first button and “That’s right! We heard 분”, and a note that KoreaGo doesn’t record any audio](docs/screenshots/speaking.webp) |
| **Reading practice.** Read a new block, then see the letters it's made of. | **Speaking practice.** Say the word and the browser checks what it heard. |
| ![Spaced review question “What does this word mean?” showing 옷, answered correctly with Clothes, with a Listen to 옷 button](docs/screenshots/spaced.webp) | ![Sentence building: “Mom is at home.” built from the tiles 엄마는, 집에 and 있어요, with “That’s right!” and an explanation of each word](docs/screenshots/sentence.webp) |
| **Spaced review.** Words you've learned come back after 1, 3, 7, 14 and 30 days. | **Sentence building.** Tap the word tiles in order, then see what each word does. |
| ![Final test question “What sound does ㅏ make?” answered correctly, with feedback](docs/screenshots/quiz.webp) | ![Final test result: 19 of 20 correct, “Outstanding! So close to perfect!”, Gold star 95% and 95 XP earned](docs/screenshots/result.webp) |
| **Quiz.** Instant feedback with a short explanation after each answer. | **Results.** A score, feedback and a Gold, Silver or Bronze star. |
| ![Mistakes review question “What comes just before 열?” answered correctly with 아홉, question 1 of 3](docs/screenshots/mistakes.webp) | ![Badges page with twelve badges, from First Steps to Goal Getter, five earned and seven not yet earned](docs/screenshots/badges.webp) |
| **Review your mistakes.** Missed questions come back until you get them right twice in a row. | **Badges.** Twelve milestones, and an option to reset your progress. |
| ![The classroom dashboard in dark mode, with the moon theme button at the foot of the sidebar and a gold daily goal ring](docs/screenshots/dark-learn.webp) | ![The Food & dining lesson dialog in dark mode](docs/screenshots/dark-lesson.webp) |
| **Dark mode.** Follows your device, or pick light or dark with the theme button. | **Dark lessons.** Every screen has a dark version. |

**Daily goal reached.** The moment you pass your goal, confetti falls, a chime plays and a message pops up. Here it's the final test that did it.

![The final test result, 19 of 20 correct, with confetti falling and a “Daily goal reached! 105 XP today” message at the bottom](docs/screenshots/celebration.webp)

## Features

- **Fifteen beginner lessons:** three on Hangul (all 14 basic consonants, 10 basic vowels and final consonants), then greetings, numbers 1–10, colors, food and dining, shopping, family, days of the week, time of day, everyday verbs, adjectives, question words, and finding your way. That's 158 words, letters and phrases in all.
- **Syllable builder:** pick a consonant, a vowel and an optional final consonant and watch them join into one block (ㄱ + ㅏ = 가, ㅎ + ㅏ + ㄴ = 한). It shows the romanization, plays the sound, and explains where each letter sits and how a final consonant sounds (ㅅ at the end says “t”). It's on the Learn page and in all three Hangul lessons.
- **Lesson content:** every word comes with Hangul, romanization and an English meaning, plus a "Good to know" tip. The twelve lessons from the desktop app also have an illustrated lesson card.
- **Audio pronunciation:** a speaker button beside every word reads it aloud in Korean, using the browser's built-in Korean voice (in Chrome, Edge and Safari). If the device has no Korean voice, the lesson says how to get one.
- **Quizzes by topic:** three questions per lesson, with multiple choice, true or false, and typed answers. Typed answers accept Hangul or romanization.
- **Mixed review:** one question from each lesson.
- **Listening practice:** hear ten words from across the lessons and pick what each one means, with new words every time. On a device without a Korean voice, the word is shown instead.
- **Spaced review:** when you finish a lesson, its words come back for review the next day. Each right answer pushes a word further out, to 3, 7, 14 and then 30 days; a wrong answer brings it back the next day. The Practice page and the dashboard show how many words are due.
- **Sentence building:** put scrambled word tiles in order to make a Korean sentence, such as 저는 밥을 먹어요 (I eat rice). There are eight sentences a round, picked from 13. Each answer explains the words and particles, and other fair word orders count as right.
- **Review your mistakes:** every question you miss, in any quiz, is saved to a review list. A round asks up to ten of them, and a question leaves the list once you answer it right twice in a row.
- **Reading practice:** see a Hangul block you've never met, such as 밥 or 며, and type how to read it (bap, myeo). Each round has ten new blocks built from the letters in the Hangul lessons, and the answer splits the block into its letters, with a 🔊 button.
- **Speaking practice:** say five words aloud and the browser's speech recognition checks them. You can hear each word first and try up to three times. It works in browsers that recognize speech, such as Chrome and Edge; the browser turns your voice into text with its own speech service, and KoreaGo doesn't record or keep any audio.
- **Hangul sounds:** a “Which letter did you hear?” round of ten letters from the whole alphabet. The app plays a letter’s sound (ㄱ as 가, ㅏ as 아), and you pick the letter from three of the same kind, so you have to listen, not guess from the shape. This round needs a Korean voice.
- **Flashcards:** flip through any lesson's words, with Korean on the front and the reading and meaning on the back. Each card can be read aloud, the deck can be shuffled, and the arrow keys move between cards.
- **Final test:** 20 questions across every lesson, from the original desktop app. Results show "Outstanding!" to "Don't give up!" feedback and a Gold, Silver or Bronze star.
- **Daily goal:** pick Casual (10 XP), Regular (20 XP) or Serious (40 XP) a day. A ring on the Learn page fills as you earn XP today and turns gold when you reach the goal, and a row of seven dots shows which days of the past week you hit it. Days roll over at your local midnight, for the goal and the streak alike.
- **Sound effects and a celebration:** a short chime for a right answer and a softer tone for a wrong one. When you reach your daily goal, confetti falls and a message pops up. Turn sounds off with the bell button; with reduced motion on, the confetti is skipped.
- **Progress and motivation:** lessons completed, XP, a daily streak, recent scores and twelve badges, from a Gold Star for 80% or more on the final test to Clear Voice for a perfect speaking round and Goal Getter for seven goal days in a row.
- **No account needed:** progress saves in the browser and stays in sync across open tabs. Learners can reset it from the Badges page.
- **Install as an app:** in Chrome, Edge or Android, an Install app button adds KoreaGo to the home screen or desktop. After one visit it also works offline.
- **Dark mode:** the theme button switches between your device's setting, light and dark.
- **Quick controls:** the bell, theme and Install app buttons sit beside the logo on a phone and at the foot of the sidebar on a computer.
- **Works everywhere:** a responsive layout for phones, tablets and desktops, keyboard navigation and screen reader labels.

## Technology stack

| Area | Tools |
| --- | --- |
| App | React 19, TypeScript |
| Audio | Web Speech API: `speechSynthesis` to speak, speech recognition to listen; Web Audio API for sound effects |
| Build | Vite |
| Routing | TanStack Router |
| Styling | Plain CSS, Radix UI dialog, Lucide icons |
| Fonts | Outfit, DM Sans, Noto Sans KR |
| Saved progress | Browser `localStorage` |
| Offline and install | Web app manifest and a service worker |
| Tests and checks | Vitest, Testing Library, ESLint |
| Hosting | GitHub Pages, deployed with GitHub Actions |

## Local setup

You need Node 22.13 or newer and [pnpm](https://pnpm.io).

```sh
git clone https://github.com/MajorFrieza/koreago-web.git
cd koreago-web
pnpm install
pnpm dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the app at http://localhost:3000 |
| `pnpm test` | Run the tests |
| `pnpm lint` | Check the code with ESLint |
| `pnpm typecheck` | Check types with TypeScript |
| `pnpm build` | Build the static site into `dist/` |
| `pnpm preview` | Serve the built site at http://localhost:3000/koreago-web/ |

Every push to `main` runs [the deploy workflow](.github/workflows/deploy.yml): it lints, tests, builds and publishes to GitHub Pages.

## Project layout

```
src/
  main.tsx              App entry
  router.tsx            Routes
  home.tsx              Classroom page (Learn / Practice / Badges)
  base.css              Browser reset styles
  classroom.css         App styles
  dark.css              Dark mode
  components/           Dashboard, lesson dialog, quiz, sentence tiles, flashcards, syllable builder, speaking practice, goal celebration, quick controls, error pages
  lib/curriculum.ts     Lessons, words, quiz questions, sentences and the final test
  lib/progress.ts       Saved progress, mistakes, spaced review, streaks, XP and score feedback
  lib/hangul.ts         Hangul letters: their sounds and building syllable blocks
  lib/speech.ts         Speaking Korean aloud; lib/recognition.ts listens for it
  lib/theme.ts          Light and dark mode; lib/install.ts the Install app button
  lib/sounds.ts         Sound effects, made with the Web Audio API
public/sw.js            Service worker, for offline use
public/manifest.webmanifest, public/icons/   What an installed app is called and looks like
public/img/lessons/     Illustrated lesson cards from the desktop app
docs/                   README screenshots and demo
```

To add or edit lesson content, change `src/lib/curriculum.ts`.

## Technical decisions

- **No server or database.** Everything runs in the browser, so the site is free to host on GitHub Pages and has nothing to maintain. The trade-off is that progress stays on one device and browser.
- **Content lives in one typed file.** All lessons and questions are in `curriculum.ts`. The tests check that every answer is one of its choices, that lesson images are valid and that no word is taught twice across the course.
- **A hand-written service worker.** Pages load from the network first, so a new release shows up at once, and fall back to the saved app offline. Scripts, styles and images come from the cache and refresh in the background. It's about 40 lines, so no build plugin is needed.
- **Spaced review works out its schedule.** Only words you've reviewed are saved with their next date. A finished lesson's other words count as due the day after the lesson, so progress saved before this feature needs no conversion.
- **Sound effects without audio files.** Each effect is a few notes made with the Web Audio API, so there's nothing extra to download or cache.
- **Dark mode without a flash.** A tiny script in `index.html` applies the saved theme before the page draws; the app then keeps it in step with the device setting.
- **Light images.** The desktop app's lesson cards were about 3 MB each; they're resized to WebP at about 150 KB each and load only when a lesson opens.

## Credits

Based on the KoreaGo Java desktop app by Group 3 Benny Java: Hafizh Armansyah, Faqrulrazi and Macallister Anak Alias.
