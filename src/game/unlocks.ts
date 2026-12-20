import type { LessonId } from '../content/types';
import type { SaveV1 } from './save';
import { DECORATIONS, PET_WEEK, STICKERS_PER_DECORATION } from './progress';

export type Reward =
  | { type: 'sticker'; id: string }
  | { type: 'extra'; id: string }
  | { type: 'decoration'; id: string }
  | { type: 'story'; topicId: string }
  | { type: 'pet' };

interface TopicLike { id: string; kind: 'regular' | 'seasonal'; sticker: { id: string }; unlocks?: string[] }

const ALL: LessonId[] = ['sayHello', 'wordGarden', 'soundShop', 'storyTime'];

/** Records a finished lesson and grants any rewards that follow. Pure. */
export function completeLesson(save: SaveV1, topic: TopicLike, lesson: LessonId, now: Date): { save: SaveV1; rewards: Reward[] } {
  const rewards: Reward[] = [];
  const prev = save.progress[topic.id] ?? { lessonsDone: [], homeworkMarked: [] };
  const already = prev.lessonsDone.includes(lesson);
  const lessonsDoneNow = already ? prev.lessonsDone : [...prev.lessonsDone, lesson];
  let next: SaveV1 = {
    ...save,
    progress: { ...save.progress, [topic.id]: { ...prev, lessonsDone: lessonsDoneNow } },
  };
  if (lesson === 'storyTime' && !already) rewards.push({ type: 'story', topicId: topic.id });

  const allDone = ALL.every((l) => lessonsDoneNow.includes(l));
  if (allDone && !next.stickers.includes(topic.sticker.id)) {
    next = {
      ...next,
      stickers: [...next.stickers, topic.sticker.id],
      progress: { ...next.progress, [topic.id]: { ...next.progress[topic.id], completedAt: now.toISOString() } },
    };
    rewards.push({ type: 'sticker', id: topic.sticker.id });
    if (topic.kind === 'seasonal') {
      for (const x of topic.unlocks ?? []) {
        if (!next.unlockedExtras.includes(x)) {
          next = { ...next, unlockedExtras: [...next.unlockedExtras, x] };
          rewards.push({ type: 'extra', id: x });
        }
      }
    }
    const owed = Math.min(DECORATIONS.length, Math.floor(next.stickers.length / STICKERS_PER_DECORATION));
    while (next.decorations.length < owed) {
      const id = DECORATIONS[next.decorations.length];
      next = { ...next, decorations: [...next.decorations, id] };
      rewards.push({ type: 'decoration', id });
    }
  }
  return { save: next, rewards };
}

/** Notes that the class met this week. On the PET_WEEK-th distinct week, a class pet arrives. */
export function recordVisit(save: SaveV1, weekOf: string): { save: SaveV1; petArrived: boolean } {
  if (save.weeksPlayed.includes(weekOf)) return { save, petArrived: false };
  const weeksPlayed = [...save.weeksPlayed, weekOf];
  const petArrived = weeksPlayed.length >= PET_WEEK && !save.pet;
  return { save: { ...save, weeksPlayed }, petArrived };
}

export function petUnlocked(save: SaveV1): boolean {
  return save.weeksPlayed.length >= PET_WEEK;
}
