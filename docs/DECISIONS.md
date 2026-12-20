# Round 1 decisions — for the owner to review

Guiding rule for every call: **protect the little ones first** (privacy, calm, kindness),
then match the mockups and spec. Tick, change or strike anything below for round 2.

## A. The three open questions from CLAUDE.md
1. ✅ **English variant → British** (confirmed by owner). The voice prefers `en-GB`, then other English voices.
2. **Seasonal topics → Christmas only for now.** *Add a neutral "Winter Holidays" week alongside or instead?*
3. **Grown-up gate → a sum written in words** ("What is fifteen times four?"), typed as a number.
   Hard for a 7-year-old, no PIN to forget or leak. Unlocks until the page is reloaded. ✅ Confirmed by owner.

## B. Privacy and safety
4. **Zero external requests.** Fonts are bundled (`@fontsource`) instead of Google Fonts; a
   Content-Security-Policy in the built page blocks anything not from this site; `no-referrer`.
   The automated check confirmed no outside requests during a full playthrough.
5. **No microphone or camera in v1.** The spec's "record yourself" and "record a 20 s voice clip"
   are replaced with "say it out loud to a grown-up" (a button to tick). *Want real recording
   (stored only on the device in IndexedDB) in round 2?*
6. **Names: letters only, max 12.** Digits, @, dots and symbols can't be typed (blocks phone
   numbers, emails, web addresses). A small kind-words filter; unkind names get
   "Let's pick a different name". Same rules for the class pet's name.
7. **Own-homework box** reminds: "Please don't write your last name, address or school."
8. **Drawings** are kept in IndexedDB on the device; the grown-up "Start again" wipes them too.
9. **Speech voices:** on-device voices are preferred. The grown-up voice list labels any
   "online voice" (which some browsers send to their maker's speech service).
10. **Social preview** (`og:image`) is set for link sharing; it shows no child data.
    Search engines may index the page. *Want `noindex`?*

## C. Kind and calm
11. **Wrong choices** get a gentle hint plus "Try another line" or "Keep going" (never blocked).
    The kind option is highlighted only after choosing.
12. **Success sound** is a soft two-note chime made in the browser (no audio files). Speech only
    plays when the child taps. Volume slider + "turn off all movement" in the grown-up area.
13. **Kind moments** (class-wide, per week) count: kind dialogue choices, kind replies in Sound
    Shop, thanking a student who teaches you, giving homework back with a sticker.
14. **Kindness pins** are created automatically (at most one per lesson per topic), for example
    "Teacher Rosie said 'Hello! Can I have a bun, please?' to Ben."
15. **"Teacher Rosie"** rather than "Ms. Rosie" (the mockup) so the title isn't gendered.

## D. Game rules I had to interpret
16. **Current topic** = the latest topic whose week (Monday start, local time) has begun. In a gap
    week the last topic stays current; before the first week, the first topic is playable.
    Today (Sun 20 Dec 2026) is **Bakery**; **Christmas opens Monday 21 Dec**.
17. ✅ **Class pet** arrives after **6 different weeks played** (confirmed by owner).
18. **Decorations** every 3 topic stickers, in order: plant, fish tank, rug, globe, bookshelf,
    lamp, clock, easel.
19. **Santa hat** unlocks when all 4 Christmas lessons are done; worn from "Make your teacher".
20. **Students teaching the teacher**: I added an optional `facts` list to the topic schema
    (2 facts per topic). About 1 in 5 Say Hello chats ends with one.
21. **Student moods** change once per day (same all day), not every page load.
22. **Notice board rearranging** uses Move earlier / Move later buttons instead of dragging
    (works for every child and keyboard). *Add drag as well?*
23. **Homework "two stars and a wish"** offers ready-made choices (some built from the
    content's fixes, e.g. "Next time, try 'bread'"). No free typing for marking students.
24. **Story pictures:** topic files name pictures like `story-snowman-1` that don't exist yet. Until
    real art is added to `public/pictures/`, each page builds a picture from its words (icons for
    known nouns, faces for named students).
25. **Word Garden** asks 3 "What is this?" questions after teaching all 5 words (not 5) to keep
    sessions around 10–15 minutes.

## E. Phone version (added in round 1b)
26. **Phones (up to 760 px wide) get their own layout.** Each screen fits without scrolling on an
    iPhone-size screen (390×844) and on a small iPhone SE (375×667). The only exception is the
    grown-up Sound tab on the SE, which scrolls slightly.
27. **Bottom bar on phones:** Class · Homework · Board · Library · Weeks. Lessons and "Make your
    teacher" hide it so the child can focus.
28. **Long flows become steps on phones:**
    - Make your teacher: name → skin → hair style → hair colour → extras, with the preview always on top.
    - Sound Shop: sort one word card at a time.
    - Say Hello: shows only the latest two lines of the chat.
    - Homework: choose a piece → read it and tap the mistakes → sticker → two stars → wish → give back.
    - Notice board: tabs (Board / Stickers / Classroom), 4 notes per page; tap a note to open it with its tools.
    - All weeks: one week per screen with arrows. Grown-up area: tabs.
29. **Lesson sidebar** (steps and teacher tip) is hidden on phones; the progress dots stay.
30. **"For grown-ups"** is a small person icon at the top of the phone hub.
31. **Known gaps:** turning a phone sideways crosses into the tablet layout and resets a half-done
    homework marking. Phone landscape scrolls. The notice-board archive album is desktop/tablet only.

## F. Round 1c changes (owner feedback)
33. **Hair covers the whole head.** Every hair style now has a back-of-head layer, and the fringe meets
    the edge of the face, so no skin shows above it. Ponytail ties are drawn on top as clips.
34. **Each speaker has their own voice.** The teacher uses the normal voice. Each student's pitch
    and speed are set in `content/students.json` (`voice`), so children sound younger than the
    teacher and different from each other. *Want different settings for any student?*
35. **Sound Shop "Hear it" plays real words** ("bread… brick… brush.") because speech voices read
    "br"/"sn" as letter names. An optional `soundShop.sayAs` (e.g. "shh") can add the sound on its own.
36. ✅ **Today's phrase text stays visible** on the phone hub, with a small "Hear it" button.

## F2. Round 1d changes (owner feedback)
37. **Speech made sturdier and louder.** Speech is only stopped when something is playing, then the
    next line starts a moment later (Safari drops lines spoken straight after a stop). The volume now
    starts at 90% (it was 60%), and quiet students speak at 80%. *Still silent on any device? Tell us which one.*
38. **Favicon** has a margin on every side. **Social preview** shows the blackboard and chalk words, with no faces.
39. ✅ **Curly hair is really curly**, like the owner's reference pictures. "Curly" is a cloud of
    springy curls with a curly fringe, and a new **"Long curls"** style falls past the shoulders.
    Leo (a student) uses "Curly".
40. ✅ **Money is in dollars**: "That is $1, please." (Content still uses British spelling: Mum, favourite.)
    *Is dollars + British spelling the mix you want, or should spelling become American too?*
41. ✅ **Stickers are shaped like their topic**, set in content with `sticker.shape`: loaf (Bakery),
    tree (Christmas), swim ring (Swimming), violin (Violin), warm mug (Cold Day). Stickers not
    earned yet show the same shape as a dashed outline. A new shape needs a small code change
    in `src/components/Sticker.tsx`.
42. ✅ **Croissant** added to the Bakery Word Garden (6 words now).
43. ✅ **Three new classes:**
    - **Swimming Class** (sound **sw**): walk safely on a wet floor, and help a scared friend feel brave.
    - **Violin Class** (sound **v**): the class feels the buzz in v but not in f. A squeaky violin is part of learning.
    - **Caring on a Cold Day** (sound **bl**): pretend play at home (offer a blanket, make tea),
      with Grandpa as the pretend family member, and "How do YOU help your family?"
    *Dates:* Swimming is the week of 30 Nov and Violin the week of 7 Dec, so both can be played
    now as earlier weeks. Cold Day is the week of 28 Dec, right after Christmas, and shows
    "coming soon" until then. *Want different dates, or Cold Day open now?*
    The six played weeks for the class pet can now come from five topics plus later weeks.

## F3. Round 1e changes (owner feedback)
44. **Phonics sounds on their own need recordings.** Browser and Mac speech voices can't say "br"
    or "sss" by itself. They read the letter names ("bee-ar"). I tested the Mac's voices and
    phoneme input isn't supported. So Sound Shop can now play a short recorded clip
    (`soundShop.audio`, files in `public/sounds/`, see `docs/SOUNDS.md`), with an "In words"
    button beside it. No clips are included yet. *Will a grown-up record them? Five are needed
    so far: br, sn, sw, v, bl.*
45. ✅ **Spelling is now a lesson: "Spell It"** (5th lesson, between Sound Shop and Story Time).
    The child hears a word and builds it from letter tiles. A wrong tile gets a gentle hint and
    the word is spoken again, with no fail state. Then the class spells it out loud together.
    Last, a student shows a mistake ("kake") and the child helps choose the right spelling,
    with a short tip. Words and the friend's mistake are content (`spelling` in each topic).
46. **Sticker now needs all 5 lessons.** Stickers already earned are kept. Story Time still opens
    after any 2 other lessons.
47. On phones the five lesson cards are compact rows, so the whole hub still fits without scrolling.
48. ✅ **Each Spell It set ends with a harder word:** flour, snowman, goggles, violin, blanket
    (longer words, double letters, or tricky parts like "ou").

## G. Favicon
32. **Blackboard favicon:** wooden frame, green board, chalk "Aa" (white A, yellow a), chalk on the ledge.

## H. Left for round 2 (not built)
- Real illustrations for words and story pages (only simple line icons now).
- Voice recording (see 5). Drag-and-drop pins (see 22).
- Free-text "two stars and a wish" for grown-ups marking the child's work.
- More weeks of content (ideas are listed in `content/topics/index.json`).
- Export/backup of progress (everything is device-only, so a new device starts fresh).
- Repo social preview image: GitHub needs it uploaded by hand
  (Settings › General › Social preview → `public/social-preview.png`, the PNG, not the HTML source in `design/`).
