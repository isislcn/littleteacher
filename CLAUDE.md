# Little Teacher — project brief for Claude Code

A calm, kind English-learning game for children aged 7–8. The child plays the **teacher**
of a small class of pretend students. By teaching, they practise English **conversation,
vocabulary and phonics**. A new topic arrives each week (seasonal topics at holidays).

Design mockups (source of truth for look and flow):
https://claude.ai/artifact/96EKpr1EPjCXbHeUpj4HAu — five screens: Classroom hub, Make your
teacher, Teach a lesson, Mark homework, Notice board + sticker book.

Read `docs/SPEC.md` (what to build) and `docs/DESIGN.md` (how it looks) before coding.

## Stack (decided)
- Vite + React + TypeScript, no backend. Static site on GitHub Pages.
- State: React context + `useReducer`; persist to `localStorage` (key `lt:v1`).
  Voice recordings (homework) go in IndexedDB, not localStorage.
- Audio: Web Speech API `speechSynthesis` for every word/sentence ("Hear it").
  Pick one English voice at startup (prefer `en-GB` or `en-US`, see Open decisions).
- Content is data: `content/topics/*.json`, validated by `content/schema/topic.schema.json`.
  Adding a week must never require code changes.
- Styling: plain CSS with the variables in `src/styles/tokens.css`. No UI kit.
- Tests: Vitest + Testing Library for logic (unlocks, schedule, persistence).

## Commands (create these when scaffolding)
- `npm run dev` · `npm run build` · `npm run preview` · `npm test`
- `npm run validate:content` — validates every topic JSON against the schema (use `ajv`).

## Deploy
- `vite.config.ts`: `base: '/<repo-name>/'` for GitHub Pages.
- `.github/workflows/deploy.yml` (included) builds and deploys on push to `main`.
  In the repo: Settings › Pages › Source = GitHub Actions.

## Non-negotiable principles
1. **Kind, not competitive.** No leaderboards, timers, streaks, lives, coins, or "wrong!" buzzers.
   Mistakes are met with encouragement and a second try. Counters are class-wide ("12 kind moments").
2. **Calm, not stimulating.** No flashing, shaking, confetti storms or autoplaying sound.
   Animations are short (≤250 ms) and respect `prefers-reduced-motion`.
3. **Respect, not authority.** The teacher says please/thank you; students sometimes teach the teacher.
4. **Child privacy.** First name or nickname only. No accounts, analytics, ads, external
   requests or third-party trackers. Everything stays on the device.
5. **Accessible.** Real buttons, tap targets ≥ 48 px, text contrast ≥ 4.5:1, every text has audio.
6. **Content-driven.** Never hard-code topic words, phrases or stories in components.

## Code conventions
- `src/screens/` one folder per screen; `src/components/` shared pieces
  (Avatar, Blackboard, LessonCard, Sticker, PinnedNote, SpeakButton).
- `src/game/` pure logic (schedule, unlocks, progress) with unit tests — no React in here.
- `src/content/` loaders + TypeScript types generated from / matching the schema.
- Keep components small; prefer props over global state where practical.

## Decisions (round 1, see docs/DECISIONS.md for the full list to review)
- English variant: British (content, UI copy, voice preference en-GB). Confirmed by owner.
- Seasonal topics: Christmas only for now; a neutral "Winter Holidays" week is an open question.
- Grown-up area: a "sum in words" gate (e.g. "fifteen times four"), no PIN to forget. Confirmed by owner.
- Fonts are self-hosted via @fontsource; a CSP meta tag (build only) blocks all external requests.
- No microphone use in v1: "record" homework becomes "say it to a grown-up".
