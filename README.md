# Little Teacher

A calm, kind English game for 7–8 year olds: the child is the teacher and learns English
conversation, vocabulary and phonics by teaching a pretend class. New topic every week.

**Play:** https://isislcn.github.io/littleteacher/

## Promise to families
- No accounts, ads, analytics or trackers. The site makes **no requests to other websites**
  (enforced by a Content-Security-Policy).
- Everything (name, progress, homework, drawings) stays in the browser on this device.
- No camera, no microphone. First name or nickname only.
- No timers, streaks, lives, coins or leaderboards. Mistakes get a gentle hint and another try.

## Develop
```bash
npm install
npm run dev               # local dev server
npm test                  # unit tests (schedule, unlocks, save/migrate, names)
npm run validate:content  # checks every topic JSON against the schema
npm run build && npm run preview
```

## Adding a new week
1. Copy a file in `content/topics/`, rename it `YYYY-MM-DD-name.json` (the Monday of that week).
2. Change the words, dialogue, sound, story and homework. Pictures are icon ids
   (see `src/components/Icon.tsx`) or image files placed in `public/pictures/`.
   Pick a sticker silhouette with `sticker.shape` (loaf, tree, ring, violin, mug) or leave it out
   for a round sticker.
3. Add it to `content/topics/index.json`.
4. Run `npm run validate:content`, then push to `main`. GitHub Actions deploys it.

## Layout
- `content/` topic data, schema, students
- `src/game/` pure logic with tests (schedule, unlocks, progress, save + migration, names)
- `src/screens/` hub, make-your-teacher, lessons, homework, notice board, library, weeks, grown-ups
- `src/components/` Avatar, Blackboard, LessonCard, Sticker, PinnedNote, SpeakButton, Icon…
- `design/social-preview.html` source of `public/social-preview.png`
- `docs/` spec, design notes, and `DECISIONS.md` (choices made in round 1, for review)
