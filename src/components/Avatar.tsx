import type { Mood } from '../content/types';

export interface AvatarLook {
  skin: string;
  hair: string;
  style: string;
  glasses?: boolean;
  extras?: string[];
}

interface Props {
  look: AvatarLook;
  size?: number;
  mood?: Mood | 'proud';
  label?: string;
  glassesColor?: string;
}

// Curls: round bumps placed along an arc, each with a little spiral drawn on top.
type Curl = [number, number, number]; // cx, cy, r
const arc = (cx: number, cy: number, rad: number, from: number, to: number, step: number, r: number): Curl[] => {
  const out: Curl[] = [];
  for (let a = from; a <= to + 0.01; a += step) out.push([+(cx + rad * Math.cos((a * Math.PI) / 180)).toFixed(1), +(cy + rad * Math.sin((a * Math.PI) / 180)).toFixed(1), r]);
  return out;
};
// Short curly cloud (top and sides of the head, down to the ears).
const CURLY_BACK: Curl[] = arc(28, 27, 25, -210, 30, 20, 8);
const CURLY_FRINGE: Curl[] = [[6, 19, 6], [12, 12, 7], [21, 8, 7.5], [30, 7, 7.5], [39, 9, 7], [46, 13, 7], [51, 20, 6], [17, 15, 5], [27, 14, 5.5], [37, 15, 5], [44, 18, 4.5]];
// Long curls: a big mane that falls past the shoulders.
const LONG_BACK: Curl[] = [
  ...arc(28, 28, 25, -200, 20, 20, 8.5),
  [-3, 42, 8.5], [0, 51, 8], [-2, 57, 6], [8, 57, 6], [59, 42, 8.5], [56, 51, 8], [58, 57, 6], [48, 57, 6],
];
const LONG_FRINGE: Curl[] = [[5, 24, 6], [9, 15, 6.5], [16, 8, 6.5], [24, 5, 6], [32, 5, 6], [40, 8, 6.5], [47, 15, 6.5], [51, 24, 6]];

function Curls({ curls, color, texture = true }: { curls: Curl[]; color: string; texture?: boolean }) {
  return (
    <>
      <g fill={color}>{curls.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>
      {texture && (
        <g fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="1.3" strokeLinecap="round">
          {curls.map(([x, y, r], i) => {
            const k = r * 0.45;
            return <path key={i} d={`M${x - k} ${y} A${k} ${k} 0 1 1 ${x} ${y + k} A${k * 0.5} ${k * 0.5} 0 0 1 ${x - k * 0.3} ${y}`} />;
          })}
        </g>
      )}
    </>
  );
}

// Layering follows docs/DESIGN.md (viewBox -14 -6 84 70, face at 28,28 r26).
export function Avatar({ look, size = 56, mood = 'happy', label, glassesColor = '#2E4A3D' }: Props) {
  const { skin, hair, style, glasses, extras = [] } = look;
  const ink = '#2B2B2B';
  const eyes =
    mood === 'sleepy' ? (
      <g stroke={ink} strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M17 30 Q20 32 23 30" />
        <path d="M33 30 Q36 32 39 30" />
      </g>
    ) : mood === 'excited' || mood === 'proud' ? (
      <g fill={ink}>
        <circle cx="20" cy="29.5" r="3" />
        <circle cx="36" cy="29.5" r="3" />
        <circle cx="21" cy="28.5" r="0.9" fill="#fff" />
        <circle cx="37" cy="28.5" r="0.9" fill="#fff" />
      </g>
    ) : (
      <g fill={ink}>
        <circle cx="20" cy="30" r="2.6" />
        <circle cx="36" cy="30" r="2.6" />
      </g>
    );
  const mouth =
    mood === 'shy' ? 'M23 40 Q28 42 33 40' :
    mood === 'excited' || mood === 'proud' ? 'M19 38 Q28 47 37 38' :
    mood === 'curious' ? 'M24 40 Q28 42 32 39' :
    mood === 'wiggly' ? 'M20 39 Q24 42 28 39 Q32 42 36 39' :
    'M20 39 Q28 45 36 39';

  return (
    <svg width={size} height={size * (70 / 84)} viewBox="-14 -6 84 70" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      {/* back of the head: every style has hair behind the face */}
      <path d={style === 'short' ? 'M-1 30 A29 29 0 0 1 57 30 Q57 35 53 35 L3 35 Q-1 35 -1 30 Z' : 'M-2 30 A30 30 0 0 1 58 30 L58 35 Q58 39 54 39 L2 39 Q-2 39 -2 35 Z'} fill={hair} />
      {style === 'long' && <path d="M3 28 Q2 2 28 2 Q54 2 53 28 L56 60 Q28 64 0 60 Z" fill={hair} />}
      {style === 'curly' && (
        <>
          <circle cx="28" cy="25" r="27" fill={hair} />
          <Curls curls={CURLY_BACK} color={hair} />
        </>
      )}
      {style === 'longcurly' && (
        <>
          <path d="M-2 28 Q-2 -2 28 -2 Q58 -2 58 28 L60 54 Q28 63 -4 54 Z" fill={hair} />
          <Curls curls={LONG_BACK} color={hair} />
        </>
      )}
      {(style === 'pony' || style === 'pigtails') && (
        <>
          <path d="M47 12 Q66 10 64 34 Q62 46 56 50 Q58 34 49 22 Z" fill={hair} />
        </>
      )}
      {style === 'pigtails' && (
        <>
          <path d="M9 12 Q-10 10 -8 34 Q-6 46 0 50 Q-2 34 7 22 Z" fill={hair} />
        </>
      )}
      {style === 'braids' && (
        <>
          <g fill={hair}>
            <circle cx="4" cy="32" r="5" /><circle cx="3" cy="40" r="5" /><circle cx="3" cy="48" r="5" /><circle cx="3" cy="56" r="4.5" />
            <circle cx="52" cy="32" r="5" /><circle cx="53" cy="40" r="5" /><circle cx="53" cy="48" r="5" /><circle cx="53" cy="56" r="4.5" />
          </g>
          <rect x="0" y="60" width="6" height="3" rx="1.5" fill="#E8B44C" />
          <rect x="50" y="60" width="6" height="3" rx="1.5" fill="#E8B44C" />
        </>
      )}
      <circle cx="28" cy="28" r="26" fill={skin} />
      {style === 'curly' ? (
        <Curls curls={CURLY_FRINGE} color={hair} />
      ) : style === 'longcurly' ? (
        <>
          {/* middle parting: two soft sweeps framing the face, edged with curls */}
          <path d="M28 1 Q4 1 2 34 Q8 14 28 8 Z" fill={hair} />
          <path d="M28 1 Q52 1 54 34 Q48 14 28 8 Z" fill={hair} />
          <Curls curls={LONG_FRINGE} color={hair} />
        </>
      ) : (
        <path d="M1.5 33 Q-1.5 0.5 28 0.5 Q57.5 0.5 54.5 33 Q50 15 28 15 Q6 15 1.5 33Z" fill={hair} />
      )}
      {(style === 'pony' || style === 'pigtails') && <circle cx="53" cy="16" r="3.2" fill="#E07A5F" />}
      {style === 'pigtails' && <circle cx="3" cy="16" r="3.2" fill="#E07A5F" />}
      {eyes}
      {(mood === 'happy' || mood === 'excited' || mood === 'proud' || mood === 'shy') && (
        <g fill="#E07A5F" opacity="0.35">
          <circle cx="14" cy="37" r="3.5" />
          <circle cx="42" cy="37" r="3.5" />
        </g>
      )}
      <path d={mouth} stroke={ink} strokeWidth="2" fill="none" strokeLinecap="round" />
      {glasses && (
        <g fill="none" stroke={glassesColor} strokeWidth="1.6">
          <circle cx="20" cy="30" r="6.5" />
          <circle cx="36" cy="30" r="6.5" />
          <line x1="26.5" y1="30" x2="29.5" y2="30" />
        </g>
      )}
      {extras.includes('avatar-santa-hat') && (
        <g>
          <path d="M5 11 Q14 -12 42 -2 Q52 2 56 12 Z" fill="#B0482E" />
          <rect x="2" y="7" width="52" height="8" rx="4" fill="#F3F0E6" />
          <circle cx="57" cy="10" r="5" fill="#F3F0E6" />
        </g>
      )}
      {mood === 'sleepy' && <text x="52" y="6" fontSize="10" fill="#5C5A55" fontFamily="Fredoka, sans-serif">z</text>}
    </svg>
  );
}
