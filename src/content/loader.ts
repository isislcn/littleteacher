import type { Student, Topic, Mood } from './types';
import studentsJson from '../../content/students.json';
import indexJson from '../../content/topics/index.json';

// Every topic file is bundled; index.json decides which ones are scheduled.
const files = import.meta.glob('../../content/topics/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;

function looksLikeTopic(t: unknown): t is Topic {
  const o = t as Topic;
  return !!o && typeof o.id === 'string' && typeof o.weekOf === 'string' && !!o.sayHello && !!o.wordGarden && !!o.soundShop && !!o.storyTime && !!o.homework;
}

export function loadTopics(): Topic[] {
  const out: Topic[] = [];
  for (const entry of (indexJson as { topics: { weekOf: string; file: string }[] }).topics) {
    const data = files[`../../content/topics/${entry.file}`];
    if (looksLikeTopic(data)) out.push({ ...data, weekOf: entry.weekOf });
    else console.warn(`Skipping topic file ${entry.file}: missing or malformed`);
  }
  return out.sort((a, b) => a.weekOf.localeCompare(b.weekOf));
}

export const TOPICS: Topic[] = loadTopics();
export const STUDENTS: Student[] = (studentsJson as { students: Student[] }).students;
export const MOODS: Mood[] = (studentsJson as { moods: Mood[] }).moods;

export function studentById(id: string): Student | undefined {
  return STUDENTS.find((s) => s.id === id);
}
