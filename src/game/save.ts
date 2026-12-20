import type { LessonId } from '../content/types';
import { cleanName, isKindName } from './names';

export type HairStyle = 'short' | 'long' | 'pony' | 'pigtails' | 'braids' | 'curly' | 'longcurly';
export const HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'short', label: 'Short' },
  { id: 'long', label: 'Long' },
  { id: 'pony', label: 'Ponytail' },
  { id: 'pigtails', label: 'Two ponytails' },
  { id: 'braids', label: 'Braids' },
  { id: 'curly', label: 'Curly' },
  { id: 'longcurly', label: 'Long curls' },
];
export const SKINS = ['#F7E0CC', '#F2D5B8', '#D9A877', '#C68B5E', '#8D5A3B', '#5E3B26'];
export const HAIRS = ['#1F1F2E', '#3B2A20', '#7A4B2A', '#C98B3C', '#B0482E', '#8C8C8C'];

export type PinKind = 'homework' | 'drawing' | 'wordHunt' | 'kindness' | 'mine';
export interface Pin {
  id: string;
  kind: PinKind;
  text: string;
  by: string;
  tint: string;
  createdAt: string;
  archived?: boolean;
}

export interface Mark {
  stickers: string[];
  stars: string[];
  wish: string;
  markedAt: string;
}

export interface OwnHomework {
  type: 'write' | 'draw' | 'record';
  text?: string;
  drawingKey?: string; // IndexedDB key
  done?: boolean; // for 'record': said aloud to a grown-up
  submittedAt: string;
  mark?: Mark;
}

export interface TopicProgress {
  lessonsDone: LessonId[];
  homeworkMarked: string[];
  completedAt?: string;
}

export interface Teacher {
  name: string;
  skin: string;
  hair: string;
  style: HairStyle;
  glasses: boolean;
  extras: string[]; // extras being worn, e.g. 'avatar-santa-hat'
}

export interface SaveV1 {
  version: 1;
  teacher: Teacher;
  created: boolean; // has the child made their teacher yet?
  progress: Record<string, TopicProgress>;
  stickers: string[];
  decorations: string[];
  unlockedExtras: string[];
  pins: Pin[];
  kindMoments: { weekOf: string; count: number }[];
  weeksPlayed: string[];
  pet?: { name: string };
  marks: Record<string, Mark>; // key: `${topicId}:${index}`
  ownHomework: Record<string, OwnHomework>; // key: topicId
  settings: { voiceURI?: string; reducedMotion?: boolean; volume: number };
}

export const SAVE_KEY = 'lt:v1';

export function defaultSave(): SaveV1 {
  return {
    version: 1,
    teacher: { name: '', skin: SKINS[1], hair: HAIRS[2], style: 'pony', glasses: false, extras: [] },
    created: false,
    progress: {},
    stickers: [],
    decorations: [],
    unlockedExtras: [],
    pins: [],
    kindMoments: [],
    weeksPlayed: [],
    marks: {},
    ownHomework: {},
    settings: { volume: 0.9 },
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const LESSONS: LessonId[] = ['sayHello', 'wordGarden', 'soundShop', 'storyTime'];

/** Accepts anything (old saves, corrupt JSON, nothing) and always returns a valid SaveV1. */
export function migrate(raw: unknown): SaveV1 {
  const base = defaultSave();
  if (!isObj(raw)) return base;

  const t = isObj(raw.teacher) ? raw.teacher : {};
  const name = typeof t.name === 'string' ? cleanName(t.name) : '';
  const teacher: Teacher = {
    name: isKindName(name) ? name : '',
    skin: typeof t.skin === 'string' && SKINS.includes(t.skin) ? t.skin : base.teacher.skin,
    hair: typeof t.hair === 'string' && HAIRS.includes(t.hair) ? t.hair : base.teacher.hair,
    style: HAIR_STYLES.some((s) => s.id === t.style) ? (t.style as HairStyle) : base.teacher.style,
    glasses: t.glasses === true,
    extras: strArr(t.extras),
  };

  const progress: Record<string, TopicProgress> = {};
  if (isObj(raw.progress)) {
    for (const [id, p] of Object.entries(raw.progress)) {
      if (!isObj(p)) continue;
      progress[id] = {
        lessonsDone: strArr(p.lessonsDone).filter((l): l is LessonId => LESSONS.includes(l as LessonId)),
        homeworkMarked: strArr(p.homeworkMarked),
        ...(typeof p.completedAt === 'string' ? { completedAt: p.completedAt } : {}),
      };
    }
  }

  const pins: Pin[] = Array.isArray(raw.pins)
    ? raw.pins.filter(isObj).filter((p) => typeof p.id === 'string' && typeof p.text === 'string').map((p) => ({
        id: p.id as string,
        kind: (['homework', 'drawing', 'wordHunt', 'kindness', 'mine'].includes(p.kind as string) ? p.kind : 'homework') as PinKind,
        text: p.text as string,
        by: typeof p.by === 'string' ? p.by : '',
        tint: typeof p.tint === 'string' ? p.tint : '#FFFDF6',
        createdAt: typeof p.createdAt === 'string' ? p.createdAt : new Date(0).toISOString(),
        ...(p.archived === true ? { archived: true } : {}),
      }))
    : [];

  const kindMoments = Array.isArray(raw.kindMoments)
    ? raw.kindMoments.filter(isObj).filter((k) => typeof k.weekOf === 'string' && typeof k.count === 'number')
        .map((k) => ({ weekOf: k.weekOf as string, count: Math.max(0, Math.floor(k.count as number)) }))
    : [];

  const s = isObj(raw.settings) ? raw.settings : {};
  // 0.6 was the old default and too soft on phone speakers: lift it to the new default.
  const volume = typeof s.volume === 'number' && s.volume >= 0 && s.volume <= 1 && s.volume !== 0.6 ? s.volume : base.settings.volume;

  return {
    version: 1,
    teacher,
    created: raw.created === true || (raw.created === undefined && !!teacher.name),
    progress,
    stickers: strArr(raw.stickers),
    decorations: strArr(raw.decorations),
    unlockedExtras: strArr(raw.unlockedExtras),
    pins,
    kindMoments,
    weeksPlayed: strArr(raw.weeksPlayed),
    ...(isObj(raw.pet) && typeof raw.pet.name === 'string' ? { pet: { name: cleanName(raw.pet.name) } } : {}),
    marks: isObj(raw.marks) ? (raw.marks as Record<string, Mark>) : {},
    ownHomework: isObj(raw.ownHomework) ? (raw.ownHomework as Record<string, OwnHomework>) : {},
    settings: {
      volume,
      ...(typeof s.voiceURI === 'string' ? { voiceURI: s.voiceURI } : {}),
      ...(typeof s.reducedMotion === 'boolean' ? { reducedMotion: s.reducedMotion } : {}),
    },
  };
}

export function loadSave(storage: Pick<Storage, 'getItem'> = localStorage): SaveV1 {
  try {
    const raw = storage.getItem(SAVE_KEY);
    return migrate(raw ? JSON.parse(raw) : null);
  } catch {
    return defaultSave();
  }
}

export function writeSave(save: SaveV1, storage: Pick<Storage, 'setItem'> = localStorage): void {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    /* storage full or blocked: the game keeps working for this session */
  }
}
