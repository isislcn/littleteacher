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

## G. Favicon
32. **Blackboard favicon:** wooden frame, green board, chalk "Aa" (white A, yellow a), chalk on the ledge.

## H. Left for round 2 (not built)
- Real illustrations for words and story pages (only simple line icons now).
- Voice recording (see 5). Drag-and-drop pins (see 22).
- Free-text "two stars and a wish" for grown-ups marking the child's work.
- More weeks of content (ideas are listed in `content/topics/index.json`).
- Export/backup of progress (everything is device-only, so a new device starts fresh).
- Repo social preview image: GitHub needs it uploaded by hand
  (Settings › General › Social preview → `public/social-preview.png`).
