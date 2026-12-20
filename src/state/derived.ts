import { useMemo } from 'react';
import { MOODS, STUDENTS } from '../content/loader';
import type { LessonId, Mood, Topic } from '../content/types';
import { mondayOf, toISODate } from '../game/dates';
import { moodsForDay } from '../game/random';
import { currentTopicId, isPlayable } from '../game/schedule';
import { useStore } from './store';

export const LESSON_META: Record<LessonId, { name: string; mark: (t: Topic) => string; tint: string; what: (t: Topic) => string }> = {
  sayHello: { name: 'Say Hello', mark: () => 'Hi', tint: '#CFE3EE', what: (t) => `Talk with the class: ${t.sayHello.setting.toLowerCase()}` },
  wordGarden: { name: 'Word Garden', mark: () => 'Aa', tint: '#D8E8D3', what: (t) => `Teach ${t.wordGarden.words.length} new words: ${t.wordGarden.words.map((w) => w.word).join(', ')}` },
  soundShop: { name: 'Sound Shop', mark: (t) => t.soundShop.sound, tint: '#F6E1B3', what: (t) => `Help the class hear and say “${t.soundShop.sound}”` },
  spelling: { name: 'Spell It', mark: () => 'abc', tint: '#E4DCF0', what: (t) => `Spell ${spellingWords(t).join(', ')} with letter tiles` },
  storyTime: { name: 'Story Time', mark: () => 'Bk', tint: '#F4D3C9', what: (t) => `Read “${t.storyTime.title}” aloud together` },
};

/** Words for the Spell It lesson: from content, or up to 3 short Word Garden words. */
export function spellingWords(t: Topic): string[] {
  if (t.spelling?.words.length) return t.spelling.words;
  return t.wordGarden.words.map((w) => w.word).filter((w) => /^[a-z]{2,6}$/.test(w)).slice(0, 3);
}

export function useToday() {
  const { topics } = useStore();
  return useMemo(() => {
    const now = new Date();
    const day = toISODate(now);
    const week = mondayOf(now);
    const currentId = currentTopicId(topics, now);
    const current = topics.find((t) => t.id === currentId);
    const moods = moodsForDay<Mood>(STUDENTS.map((s) => s.id), MOODS, day);
    return { now, day, week, current, moods, playable: (t: Topic) => isPlayable(topics, t, now) };
  }, [topics]);
}

export function greeting(now: Date): string {
  const h = now.getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export function teacherTitle(name: string): string {
  return name ? `Teacher ${name}` : 'Teacher';
}
