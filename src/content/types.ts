// Types matching content/schema/topic.schema.json. Keep the two in step.
export type LessonId = 'sayHello' | 'wordGarden' | 'soundShop' | 'spelling' | 'storyTime';
export const LESSON_IDS: LessonId[] = ['sayHello', 'wordGarden', 'soundShop', 'spelling', 'storyTime'];

export interface Choice { text: string; kind?: boolean; hint?: string }
export interface Turn { speaker: string; line?: string; choices?: Choice[] }
export interface Word { word: string; picture: string; sentence?: string }
export interface SoundCard { word: string; hasSound: boolean; picture?: string }
export interface Fix { wrong: string; right: string; tip: string }
export interface StudentWork { student: string; type: 'write' | 'draw' | 'wordHunt'; lines: string[]; fixes?: Fix[] }
export interface Fact { student?: string; text: string }

export interface Topic {
  id: string;
  title: string;
  kind: 'regular' | 'seasonal';
  weekOf: string;
  blackboard?: { sound?: string; phrase?: string; drawing?: string };
  sticker: { id: string; label: string; tint: string; ring: string; shape?: string };
  unlocks?: string[];
  sayHello: { setting: string; turns: Turn[] };
  wordGarden: { words: Word[] };
  soundShop: {
    sound: string;
    sayAs?: string;
    /** A recorded clip of the sound on its own, under public/sounds/ (e.g. "br.m4a"). */
    audio?: string;
    cards: SoundCard[];
    mistake: { student: string; says: string; replies: Choice[] };
  };
  /** Optional. Without it, short Word Garden words are used and the friend step is skipped. */
  spelling?: { words: string[]; friend?: { student: string; wrote: string; word: string; tip: string } };
  storyTime: { title: string; pages: { text: string; picture?: string }[] };
  homework: {
    childPrompt: { type: 'write' | 'draw' | 'record'; prompt: string };
    studentWork: StudentWork[];
  };
  facts?: Fact[];
}

export interface Student {
  id: string;
  name: string;
  skin: string;
  hair: string;
  style: string;
  personality: string;
  voice?: { pitch?: number; rate?: number };
}

export type Mood = 'happy' | 'sleepy' | 'shy' | 'excited' | 'wiggly' | 'curious';
