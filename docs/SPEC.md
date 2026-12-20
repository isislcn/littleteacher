# Little Teacher — game spec

## 1. Core loop (one session ≈ 10–15 min)
1. Open the **Classroom hub**: greeting, this week's topic on the blackboard, the class.
2. Teach any of the **4 mini-lessons** for the topic (any order).
3. Open the **Homework tray**: mark pretend students' work kindly; pin favourites.
4. Visit the **Notice board** and **Sticker book** to see what the class made.

## 2. Topics and schedule
- One topic per ISO week. `content/topics/index.json` maps week start dates → topic file.
- Seasonal topics (e.g. Christmas) replace the regular one for that week.
- The current topic is chosen by the device date; **all past topics stay playable**.
  Future topics are visible as "coming soon" but not playable.
- Missing a week costs nothing. No "you missed it" messages.

## 3. The five mini-lessons (same shape every week)
| Lesson | Skill | Interaction |
|---|---|---|
| Say Hello | conversation | A short scripted dialogue (4–6 turns). The child picks the teacher's line from 2–3 kind options, taps "Hear it", then a student replies. Optional: record yourself saying the line. |
| Word Garden | vocabulary | 5 words with drawings. Teach each (hear → say → match picture). Then students ask "What is this?" and the child answers. |
| Sound Shop | phonics | One target sound. Hear it (an optional recorded clip of the sound on its own, `soundShop.audio`, plus example words) → sort 4–6 word cards into "has the sound / doesn't". A student makes a mistake; the child chooses a kind correction. |
| Spell It | spelling | 3 words from the week. Hear the word → build it from letter tiles (with 2–3 extra letters) → spell it out loud with the class (letter names). Then a student shows a spelling with a mistake and the child helps pick the right one. Content: optional `spelling` in the topic JSON. Without it, short Word Garden words are used. |
| Story Time | reading | A 6–8 page picture story using the week's words; read-along highlighting. Unlocks after any 2 other lessons that week. |

Completion = reaching the end. Wrong choices give a gentle hint and a retry; never a fail state.

## 4. Students
- 6 pretend students (`content/students.json`): name, look, personality, mood.
- Moods change per session (happy, sleepy, shy, excited, wiggly, curious) and shape their lines
  (e.g. a shy student speaks quietly; the teacher can choose an encouraging line).
- About 1 in 5 dialogues, a student teaches the teacher a fact ("Did you know snow is…?").

## 5. Homework
**Pretend students' homework** (from topic JSON `homework` entries): a written piece, drawing or
word hunt with 1–2 deliberate errors. The child:
- taps highlighted errors to see a kind fix suggestion,
- adds 1–2 stickers (Great try, Lovely sentence, Neat writing, So creative, Kind helper),
- writes/chooses "two stars and a wish",
- gives it back, and may **pin it to the notice board**.

**The child's own homework** (optional each week): one prompt from the topic
(write 3 sentences / draw and label / record a 20 s voice clip). Saved locally; a grown-up marks
it in the grown-up area with the same sticker + stars-and-wish tools.

## 6. Notice board
- Shows up to 12 pins (oldest roll into an "Archive" album). Pin types: homework, drawing,
  word hunt, **kindness** (auto-created when the child picks a kind reply, e.g.
  "Aiko helped Sam find the sn words").
- Child can rearrange pins (drag) and unpin.

## 7. Collectibles and unlocks (no currency)
| Earned by | Reward |
|---|---|
| Finishing all 5 lessons of a topic | That topic's sticker in the sticker book |
| A seasonal topic | Seasonal sticker + a seasonal avatar item (e.g. Santa hat) |
| Every 3 topic stickers | A classroom decoration (plant, fish tank, rug, globe, bookshelf…) |
| Week 6 | Class pet (child names it) |
| Each Story Time | That story added to the class library (re-readable) |

## 8. Avatar ("Make your teacher")
- Name: first name or nickname, max 12 chars, simple profanity filter.
- Skin (6 tones), hair colour (6), hair style: **short, long, ponytail, two ponytails, braids, curly**,
  glasses toggle, unlockable extras. Editable any time. See DESIGN.md for the SVG layering.

## 9. Persistence (localStorage `lt:v1`)
```ts
type SaveV1 = {
  version: 1;
  teacher: { name: string; skin: string; hair: string; style: HairStyle; glasses: boolean; extras: string[] };
  progress: Record<TopicId, { lessonsDone: LessonId[]; homeworkMarked: string[]; completedAt?: string }>;
  stickers: string[];        // sticker ids
  decorations: string[];
  pins: Pin[];               // notice board
  kindMoments: { weekOf: string; count: number }[];
  settings: { voiceURI?: string; reducedMotion?: boolean; volume: number };
};
```
Write a migration function from day one (`migrate(save: unknown): SaveV1`).

## 10. Screens (match the mockups)
Hub · Make your teacher · Lesson (one shell, 4 lesson types) · Homework tray · Notice board +
sticker book · Library · Grown-up area (settings, own-homework marking, reset).

## 11. Out of scope for v1
Accounts, cloud sync, multiplayer, chat, purchases, speech-recognition scoring.

## 12. Suggested build order
1. Scaffold, tokens, routing, save/load + migration (tests).
2. Avatar component + Make your teacher.
3. Content loader + schema validation + schedule logic (tests).
4. Hub. 5. Sound Shop. 6. Say Hello. 7. Word Garden. 8. Story Time.
9. Homework tray + marking. 10. Notice board + sticker book + unlocks.
11. Grown-up area. 12. GitHub Pages deploy, then accessibility pass.
