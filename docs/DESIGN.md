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
- **Sticker**: a silhouette of the topic (`sticker.shape`: loaf, tree, ring, violin, mug) filled with the tint, with a 2.6 px ring-coloured outline and details, and the label underneath. Locked = dashed outline of the same shape. With no shape it falls back to round, tinted fill + 2 px darker ring.
- **PinnedNote**: coloured paper, slight rotation (−2.5° … 2°), coloured pin dot, small caps label.
- Icons: simple 2 px stroke line icons. No emoji.

## Avatar SVG (viewBox `-14 -6 84 70`, face circle at 28,28 r26)
Layer order, back to front:
0. Back of head (all styles, behind the face): `M-2 30 A30 30 0 0 1 58 30 L58 35 Q58 39 54 39 L2 39 Q-2 39 -2 35 Z`; `short` uses `M-1 30 A29 29 0 0 1 57 30 Q57 35 53 35 L3 35 Q-1 35 -1 30 Z`.
1. Back hair — `long`: `M3 28 Q2 2 28 2 Q54 2 53 28 L56 60 Q28 64 0 60 Z`; `curly`: a cloud of curl bumps on an arc around the head plus a curly fringe; `longcurly`: a long mane of curl bumps past the shoulders with a middle parting. Each curl gets a small spiral at 18% black for texture (see `Avatar.tsx`).
2. Tails — right ponytail `M47 12 Q66 10 64 34 Q62 46 56 50 Q58 34 49 22 Z` (+ tie at 50,15);
   left is its mirror `M9 12 Q-10 10 -8 34 Q-6 46 0 50 Q-2 34 7 22 Z`. `pony` = right only; `pigtails` = both.
   `braids` = 4 circles each side (x≈3–4 and 52–53, y 32/40/48/56) + small ties.
3. Face circle (skin).
4. Fringe cap (all styles): `M1.5 33 Q-1.5 0.5 28 0.5 Q57.5 0.5 54.5 33 Q50 15 28 15 Q6 15 1.5 33Z` (meets the face edge so no skin shows above it).
5. Eyes (20,30) and (36,30) r2.6; smile `M20 39 Q28 45 36 39`.
6. Extras: glasses (two r6.5 circles + bridge), hats, etc.

## Motion and sound
- Transitions ≤ 250 ms ease-out fades/slides; none when `prefers-reduced-motion`.
- Success = a soft chime + the student's smile; no fanfare. Volume control in the grown-up area.
- No autoplay audio; speech only when the child taps.
