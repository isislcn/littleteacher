# Little Teacher — design notes

Mockups: https://claude.ai/artifact/96EKpr1EPjCXbHeUpj4HAu (export PNGs via Share › Export
and drop them in `docs/mockups/` so Claude Code can see them).

## Look: "chalk and crayon"
Warm paper background, a wooden-framed green blackboard as the hero of every screen,
soft crayon accents. Flat colours, no gradients or glows. Target device: tablet landscape
(1180×820 mockups), must also work on a laptop and a phone (stack columns under 760 px).

## Colour tokens (see `src/styles/tokens.css`)
| Token | Hex | Use |
|---|---|---|
| paper | #F6F1E7 | page background |
| paper-2 | #EFE6D6 | soft panels |
| card | #FFFFFF | cards, inputs |
| line | #E8DFCF | card borders |
| board | #2E4A3D | blackboard, primary buttons |
| chalk | #F3F0E6 | text on board |
| chalk-accent | #F2C66D | highlighted sound on board |
| wood | #B98A5E | board frame |
| cork | #C9A27A / frame #9C7350 | notice board |
| ink | #2B2B2B | body text |
| ink-muted | #5C5A55 | secondary text (passes 4.5:1 on paper) |
| handwriting | #2D3A6B | children's writing |
| sky / sage / mustard / coral / lilac | #6FA8C9 / #8DB38B / #E8B44C / #E07A5F / #9A86B8 | stickers, tints, pins |

## Type
- Fonts are bundled with the site (`@fontsource/*`), never loaded from Google.
- Headings: **Fredoka** 500/600.
- Body: **Andika** 400/700 (made for early readers: single-storey a and g).
- Children's handwriting: **Patrick Hand**.
- Sizes: body 17–19 px, small 14 px minimum, headings 20 / 26 / 36 / 46 px. Line height 1.4.

## Components
- **Blackboard**: wood frame (12 px padding, radius 14) → green board (radius 6), chalk text,
  little chalk + chalk-accent pieces on the ledge.
- **LessonCard**: white, 2 px line border, radius 16, 48 px tinted icon tile, name, one-line
  description, status ("Ready to teach", "Done — lovely!", "Opens after 2 lessons").
- **SpeakButton**: outline pill with speaker icon, "Hear it".
- **Choice** (dialogue reply): full-width left-aligned button, radius 12. Kind option highlighted
  only after choosing, never before.
- **Sticker**: round, tinted fill + 2 px darker ring; locked = dashed ring, paper fill.
- **PinnedNote**: coloured paper, slight rotation (−2.5° … 2°), coloured pin dot, small caps label.
- Icons: simple 2 px stroke line icons. No emoji.

## Avatar SVG (viewBox `-14 -6 84 70`, face circle at 28,28 r26)
Layer order, back to front:
1. Back hair — `long`: `M3 28 Q2 2 28 2 Q54 2 53 28 L56 60 Q28 64 0 60 Z`; `curly`: circle (28,22,r27) + side circles (4,30,r8), (52,30,r8).
2. Tails — right ponytail `M47 12 Q66 10 64 34 Q62 46 56 50 Q58 34 49 22 Z` (+ tie at 50,15);
   left is its mirror `M9 12 Q-10 10 -8 34 Q-6 46 0 50 Q-2 34 7 22 Z`. `pony` = right only; `pigtails` = both.
   `braids` = 4 circles each side (x≈3–4 and 52–53, y 32/40/48/56) + small ties.
3. Face circle (skin).
4. Fringe cap (all styles): `M6 26 Q8 4 28 4 Q48 4 50 26 Q44 14 28 14 Q12 14 6 26Z`.
5. Eyes (20,30) and (36,30) r2.6; smile `M20 39 Q28 45 36 39`.
6. Extras: glasses (two r6.5 circles + bridge), hats, etc.

## Motion and sound
- Transitions ≤ 250 ms ease-out fades/slides; none when `prefers-reduced-motion`.
- Success = a soft chime + the student's smile; no fanfare. Volume control in the grown-up area.
- No autoplay audio; speech only when the child taps.
