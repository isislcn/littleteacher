import type { ReactNode } from 'react';

// Simple 2px-stroke line drawings on a 48×48 grid. Generic library: topic content refers
// to these by id ("picture": "bread"). Unknown ids fall back to a letter tile.
const P = (d: string) => <path d={d} />;
const C = (cx: number, cy: number, r: number) => <circle cx={cx} cy={cy} r={r} />;

export const ICONS: Record<string, ReactNode> = {
  // food + bakery
  bun: <>{P('M8 30 Q8 14 24 14 Q40 14 40 30 Z')}{P('M7 30 H41 V34 Q41 37 38 37 H10 Q7 37 7 34 Z')}{P('M18 21 l1 1 M24 19 l1 1 M30 21 l1 1')}</>,
  cake: <>{P('M10 24 H38 V40 H10 Z')}{P('M10 31 Q14 34 17 31 Q21 34 24 31 Q28 34 31 31 Q35 34 38 31')}{P('M24 24 V16')}{P('M24 8 Q27 11 24 14 Q21 11 24 8 Z')}</>,
  bread: <>{P('M8 22 Q8 11 24 11 Q40 11 40 22 Q40 25 37 26 V39 H11 V26 Q8 25 8 22 Z')}{P('M17 16 l4 4 M25 15 l4 4')}</>,
  flour: <>{P('M14 14 H34 L37 20 L34 40 H14 L11 20 Z')}{P('M14 14 Q24 18 34 14')}{P('M24 25 V36 M24 28 l-3 -3 M24 28 l3 -3 M24 32 l-3 -3 M24 32 l3 -3')}</>,
  oven: <>{P('M8 7 H40 V41 H8 Z')}{P('M8 16 H40')}{P('M13 21 H35 V36 H13 Z')}{C(14, 11.5, 1.5)}{C(20, 11.5, 1.5)}{P('M18 25 H30')}</>,
  snack: <>{P('M24 15 Q14 9 10 19 Q7 31 17 40 Q20 42 24 40 Q28 42 31 40 Q41 31 38 19 Q34 9 24 15 Z')}{P('M24 15 Q24 9 28 6')}{P('M28 9 Q33 8 34 12 Q29 13 28 9 Z')}</>,
  croissant: <>{P('M17 15 Q24 9 31 15 L29 31 Q24 34 19 31 Z')}{P('M17 15 Q9 17 9 25 L19 30 M31 15 Q39 17 39 25 L29 30')}{P('M9 25 Q4 30 6 37 Q11 36 14 28 M39 25 Q44 30 42 37 Q37 36 34 28')}</>,
  // swimming
  pool: <>{P('M30 6 V30 M38 6 V30 M30 13 H38 M30 21 H38')}{P('M4 32 Q9 28 14 32 Q19 36 24 32 Q29 28 34 32 Q39 36 44 32')}{P('M4 40 Q9 36 14 40 Q19 44 24 40 Q29 36 34 40 Q39 44 44 40')}</>,
  goggles: <>{P('M8 21 Q8 17 12 17 H19 Q23 17 23 21 Q23 28 16 28 Q8 28 8 21 Z')}{P('M40 21 Q40 17 36 17 H29 Q25 17 25 21 Q25 28 32 28 Q40 28 40 21 Z')}{P('M23 21 Q24 19 25 21')}{P('M8 22 Q3 23 3 31 M40 22 Q45 23 45 31')}</>,
  towel: <>{P('M6 9 H42')}{P('M12 9 V39 H36 V9')}{P('M12 30 H36 M12 34 H36')}</>,
  float: <>{C(24, 24, 17)}{C(24, 24, 7)}{P('M24 7 V17 M24 31 V41 M7 24 H17 M31 24 H41')}</>,
  swimsuit: <>{P('M16 6 L18 16 Q12 20 12 27 V40 Q19 36 24 42 Q29 36 36 40 V27 Q36 20 30 16 L32 6')}{P('M18 16 Q24 20 30 16')}</>,
  // music
  violin: <>{P('M24 17 Q31 16 31 22 Q31 26 28 27 Q33 29 33 36 Q33 44 24 44 Q15 44 15 36 Q15 29 20 27 Q17 26 17 22 Q17 16 24 17 Z')}{P('M22 17 V7 M26 17 V7')}{C(24, 5, 2.5)}{P('M20 31 Q19 34 20 37 M28 31 Q29 34 28 37 M21 39 H27')}</>,
  bow: <>{P('M7 41 L41 7')}{P('M11 43 L43 11')}{P('M41 7 L43 11')}{P('M5 39 L13 45 L15 42 L8 37 Z')}</>,
  note: <>{P('M18 36 V10 L37 6 V32')}{P('M18 16 L37 12')}{C(14, 36, 4.5)}{C(33, 32, 4.5)}</>,
  case: <>{P('M4 25 Q4 16 13 16 Q20 16 24 20 H38 Q44 20 44 25 Q44 30 38 30 H24 Q20 34 13 34 Q4 34 4 25 Z')}{P('M27 20 Q27 14 31 14 Q35 14 35 20')}{P('M8 25 H40')}</>,
  stand: <>{P('M9 7 H39 L37 22 H11 Z')}{P('M14 12 H34 M15 17 H33')}{P('M24 22 V40 M15 44 L24 40 L33 44')}</>,
  // a cold day at home
  blanket: <>{P('M6 12 H42 V36 Q36 32 30 36 Q24 40 18 36 Q12 32 6 36 Z')}{P('M6 21 H42 M6 29 H42 M18 12 V37 M30 12 V37')}</>,
  scarf: <>{P('M9 13 Q24 21 39 13 V20 Q24 28 9 20 Z')}{P('M27 24 L29 40 H21 L20 24')}{P('M22 40 V44 M25 40 V44 M28 40 V44')}</>,
  soup: <>{P('M5 24 H43 Q43 39 24 39 Q5 39 5 24 Z')}{P('M16 43 H32')}{P('M17 18 Q15 15 17 12 Q19 9 17 6 M24 18 Q22 15 24 12 Q26 9 24 6 M31 18 Q29 15 31 12 Q33 9 31 6')}</>,
  mittens: <>{P('M15 40 V22 Q15 12 23 12 Q31 12 31 22 V40 Z')}{P('M15 27 Q8 24 8 30 Q8 35 15 34')}{P('M15 35 H31')}</>,
  tea: <>{P('M8 18 H32 V34 Q32 41 25 41 H15 Q8 41 8 34 Z')}{P('M32 22 Q41 22 41 28 Q41 34 32 34')}{P('M16 13 Q14 10 16 7 M24 13 Q22 10 24 7')}</>,
  // winter + holidays
  tree: <>{P('M24 4 L14 17 H19 L11 29 H17 L9 40 H39 L31 29 H37 L29 17 H34 Z')}{P('M24 40 V45')}</>,
  gift: <>{P('M8 18 H40 V26 H8 Z')}{P('M11 26 H37 V42 H11 Z')}{P('M24 18 V42')}{P('M24 18 Q16 8 13 13 Q13 18 24 18 Q32 8 35 13 Q35 18 24 18')}</>,
  star: P('M24 5 L29.5 17.5 L43 18.5 L32.5 27.5 L36 41 L24 33.5 L12 41 L15.5 27.5 L5 18.5 L18.5 17.5 Z'),
  sock: <>{P('M17 6 H31 V25 L37 31 Q42 37 37 41 Q33 44 29 40 L19 31 Q17 29 17 26 Z')}{P('M17 12 H31')}</>,
  snow: <>{P('M24 5 V43 M8 14 L40 34 M40 14 L8 34')}{P('M19 9 L24 13 L29 9 M19 39 L24 35 L29 39')}</>,
  snowflake: <>{P('M24 5 V43 M8 14 L40 34 M40 14 L8 34')}{P('M19 9 L24 13 L29 9 M19 39 L24 35 L29 39')}</>,
  snowman: <>{C(24, 14, 7)}{C(24, 32, 11)}{P('M16 8 H32 M19 8 V2 H29 V8')}{P('M21 26 h0.1 M21 32 h0.1 M21 38 h0.1')}{P('M13 28 L5 22 M35 28 L43 22')}</>,
  sneeze: <>{C(20, 24, 13)}{P('M13 21 Q15.5 23 18 21 M22 21 Q24.5 23 27 21')}{C(20, 30, 2.5)}{P('M36 20 L44 16 M37 25 H45 M36 30 L44 34')}</>,
  sled: <>{P('M8 30 H36 Q42 30 42 24')}{P('M10 30 V24 H34 V30')}{P('M6 36 H38 Q44 36 44 30')}{P('M14 30 V36 M30 30 V36')}</>,
  hat: <>{P('M10 34 Q14 8 30 10 L40 30 Z')}{P('M6 32 H42 V38 H6 Z')}{C(32, 8, 3.5)}</>,
  // br words
  brick: <>{P('M6 12 H42 V36 H6 Z')}{P('M6 20 H42 M6 28 H42 M18 12 V20 M30 12 V20 M12 20 V28 M24 20 V28 M36 20 V28 M18 28 V36 M30 28 V36')}</>,
  bus: <>{P('M7 11 H37 Q41 11 41 15 V33 H7 Z')}{P('M7 21 H41 M15 11 V21 M23 11 V21 M31 11 V21')}{C(15, 35, 3.5)}{C(33, 35, 3.5)}</>,
  brush: <>{P('M8 40 L27 21')}{P('M27 21 L33 15 L37 19 L31 25 Z')}{P('M33 15 L38 8 Q42 6 42 10 L37 19')}</>,
  // classroom decorations + pet
  plant: <>{P('M16 42 H32 L34 30 H14 Z')}{P('M24 30 V16')}{P('M24 21 Q16 21 15 11 Q23 11 24 21 Z')}{P('M24 18 Q25 8 34 8 Q33 17 24 18 Z')}</>,
  fishtank: <>{P('M6 12 H42 V38 Q42 40 40 40 H8 Q6 40 6 38 Z')}{P('M15 26 Q20 19 27 26 Q20 33 15 26 Z')}{P('M27 26 L33 22 V30 Z')}{P('M36 18 h0.1 M34 14 h0.1')}</>,
  rug: <>{P('M10 14 H38 V34 H10 Z')}{P('M14 18 H34 V30 H14 Z')}{P('M6 16 H10 M6 22 H10 M6 28 H10 M6 32 H10 M38 16 H42 M38 22 H42 M38 28 H42 M38 32 H42')}</>,
  globe: <>{C(24, 20, 12)}{P('M12 20 H36 M24 8 Q16 20 24 32 Q32 20 24 8')}{P('M37 12 A15 15 0 0 1 24 35 V41 M16 42 H32')}</>,
  bookshelf: <>{P('M8 6 H40 V42 H8 Z M8 24 H40')}{P('M12 9 V21 M16 11 V21 M21 9 V21 M26 12 L30 21')}{P('M12 27 V39 M17 29 V39 M22 27 V39 M30 30 L35 39')}</>,
  lamp: <>{P('M15 20 L20 6 H28 L33 20 Z')}{P('M24 20 V38 M15 41 H33')}</>,
  clock: <>{C(24, 24, 17)}{P('M24 13 V24 L31 29')}</>,
  easel: <>{P('M10 7 H38 V31 H10 Z')}{P('M24 31 V44 M14 44 L19 31 M34 44 L29 31')}{P('M16 24 Q21 14 26 22 Q29 18 32 24')}</>,
  pet: <>{P('M11 20 L13 8 L21 14 H27 L35 8 L37 20 Q41 28 37 35 Q32 42 24 42 Q16 42 11 35 Q7 28 11 20 Z')}{C(18, 26, 1.8)}{C(30, 26, 1.8)}{P('M22 31 H26 L24 33 Z M24 33 V35 M24 35 Q21 37 19 35 M24 35 Q27 37 29 35')}</>,
  // ui
  speaker: <>{P('M8 18 V30 H16 L26 38 V10 L16 18 Z')}{P('M32 18 A8 8 0 0 1 32 30 M36 13 A14 14 0 0 1 36 35')}</>,
  heart: P('M24 41 S10 32 6 23 A9 9 0 0 1 24 13 A9 9 0 0 1 42 23 C38 32 24 41 24 41 Z'),
  tray: <>{P('M6 27 H16 L20 33 H28 L32 27 H42')}{P('M11 27 L15 11 H33 L37 27 V39 H11 Z')}</>,
  lock: <>{P('M11 22 H37 V42 H11 Z')}{P('M16 22 V16 A8 8 0 0 1 32 16 V22')}</>,
  check: P('M10 25 L20 35 L38 14'),
  back: P('M30 10 L16 24 L30 38'),
  next: P('M18 10 L32 24 L18 38'),
  book: <>{P('M24 12 Q16 7 6 9 V38 Q16 36 24 41 Q32 36 42 38 V9 Q32 7 24 12 Z')}{P('M24 12 V41')}</>,
  pin: <>{C(24, 16, 8)}{P('M24 24 V42')}</>,
  pencil: <>{P('M10 38 L12 30 L32 10 L38 16 L18 36 Z')}{P('M28 14 L34 20')}</>,
  board: <>{P('M6 8 H42 V34 H6 Z')}{P('M12 15 H28 M12 21 H34 M12 27 H22')}{P('M16 34 L12 44 M32 34 L36 44')}</>,
  sticker: <>{C(24, 24, 17)}{P('M24 13 L27 20 L35 21 L29 26 L31 34 L24 30 L17 34 L19 26 L13 21 L21 20 Z')}</>,
  grownup: <>{C(24, 15, 7)}{P('M10 42 Q10 26 24 26 Q38 26 38 42')}</>,
  mic: <>{P('M18 8 Q18 4 24 4 Q30 4 30 8 V24 Q30 28 24 28 Q18 28 18 24 Z')}{P('M12 22 Q12 34 24 34 Q36 34 36 22 M24 34 V42 M17 42 H31')}</>,
  undo: <>{P('M14 18 H30 A10 10 0 0 1 30 38 H18')}{P('M20 11 L13 18 L20 25')}</>,
};

export function hasIcon(id: string | undefined): boolean {
  return !!id && id in ICONS;
}

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
  label?: string;
}

export function Icon({ name, size = 24, color = 'currentColor', strokeWidth, label }: IconProps) {
  const sw = strokeWidth ?? (size <= 28 ? 3.4 : size <= 56 ? 2.6 : 2.2);
  const node = ICONS[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke={color}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {node ?? <text x="24" y="32" textAnchor="middle" fontSize="22" fill={color} stroke="none" fontFamily="Fredoka, sans-serif">{name.slice(0, 1).toUpperCase()}</text>}
    </svg>
  );
}
