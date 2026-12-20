// Sticker silhouettes on a 48×48 grid: `body` is filled with the topic tint and outlined
// with its ring colour; `detail` is drawn on top in the ring colour. Topic content picks
// one with "sticker.shape"; unknown or missing shapes fall back to a round sticker.
const SHAPES: Record<string, { body: string; detail?: string }> = {
  loaf: {
    body: 'M5 22 Q5 8 24 8 Q43 8 43 22 Q43 26 40 27 V39 Q40 42 37 42 H11 Q8 42 8 39 V27 Q5 26 5 22 Z',
    detail: 'M16 14 L20 19 M23 13 L27 18 M30 14 L34 19',
  },
  tree: {
    body: 'M24 2 L35 15 H30 L39 27 H33 L42 39 H27 V45 H21 V39 H6 L15 27 H9 L18 15 H13 Z',
    detail: 'M17 33 h0.1 M29 24 h0.1 M22 19 h0.1 M31 35 h0.1',
  },
  ring: {
    body: 'M24 5 A19 19 0 1 1 23.99 5 Z M24 15 A9 9 0 1 0 24.01 15 Z',
    detail: 'M24 5 V15 M24 33 V43 M5 24 H15 M33 24 H43',
  },
  violin: {
    body: 'M22 3 H26 V15 Q33 15 33 22 Q33 26 30 27 Q36 30 36 37 Q36 46 24 46 Q12 46 12 37 Q12 30 18 27 Q15 26 15 22 Q15 15 22 15 Z',
    detail: 'M24 6 V40 M19 31 Q18 34 19 37 M29 31 Q30 34 29 37 M20 40 H28',
  },
  mug: {
    body: 'M7 16 H33 V20 Q43 20 43 28 Q43 36 33 36 V35 Q33 43 25 43 H15 Q7 43 7 35 Z',
    detail: 'M33 24 Q38 24 38 28 Q38 32 33 32 M20 34 Q13 29 15 25 Q17 22 20 25 Q23 22 25 25 Q27 29 20 34 Z M15 11 Q13 8 15 5 M22 11 Q20 8 22 5 M29 11 Q27 8 29 5',
  },
};

export function stickerShapes(): string[] {
  return Object.keys(SHAPES);
}

interface Props {
  label: string;
  tint?: string;
  ring?: string;
  shape?: string;
  locked?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function Sticker({ label, tint, ring, shape, locked, size = 'md' }: Props) {
  const s = shape ? SHAPES[shape] : undefined;
  const name = locked ? `${label}, not yet` : `${label} sticker`;
  if (!s) {
    return (
      <div className={`sticker sticker--${size} ${locked ? 'is-locked' : ''}`} style={locked ? undefined : { background: tint, borderColor: ring }} role="img" aria-label={name}>
        <span aria-hidden="true">{label}</span>
      </div>
    );
  }
  return (
    <div className={`sticker sticker--shaped sticker--${size} ${locked ? 'is-locked' : ''}`} role="img" aria-label={name}>
      <svg viewBox="-2 -2 52 52" aria-hidden="true">
        {locked ? (
          <path d={s.body} fill="#FBF8F1" fillRule="evenodd" stroke="#C9BDA6" strokeWidth="2" strokeDasharray="4 3" strokeLinejoin="round" />
        ) : (
          <>
            <path d={s.body} fill={tint} fillRule="evenodd" stroke={ring} strokeWidth="2.6" strokeLinejoin="round" />
            {s.detail && <path d={s.detail} fill="none" stroke={ring} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
          </>
        )}
      </svg>
      <span aria-hidden="true">{label}</span>
    </div>
  );
}
