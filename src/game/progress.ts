import type { LessonId } from '../content/types';
import type { Pin, SaveV1 } from './save';

export const STORY_NEEDS = 2;
export const BOARD_MAX = 12;
export const STICKERS_PER_DECORATION = 3;
export const PET_WEEK = 6;
export const DECORATIONS = ['plant', 'fishtank', 'rug', 'globe', 'bookshelf', 'lamp', 'clock', 'easel'];
export const DECORATION_LABELS: Record<string, string> = {
  plant: 'Plant', fishtank: 'Fish tank', rug: 'Rug', globe: 'Globe', bookshelf: 'Bookshelf',
  lamp: 'Reading lamp', clock: 'Clock', easel: 'Art easel',
};
export const EXTRA_LABELS: Record<string, string> = { 'avatar-santa-hat': 'Santa hat' };

export function lessonsDone(save: SaveV1, topicId: string): LessonId[] {
  return save.progress[topicId]?.lessonsDone ?? [];
}

export function isLessonOpen(save: SaveV1, topicId: string, lesson: LessonId): boolean {
  if (lesson !== 'storyTime') return true;
  return lessonsDone(save, topicId).filter((l) => l !== 'storyTime').length >= STORY_NEEDS;
}

export function kindMomentsFor(save: SaveV1, weekOf: string): number {
  return save.kindMoments.find((k) => k.weekOf === weekOf)?.count ?? 0;
}

export function addKindMoment(save: SaveV1, weekOf: string, n = 1): SaveV1 {
  const found = save.kindMoments.some((k) => k.weekOf === weekOf);
  const kindMoments = found
    ? save.kindMoments.map((k) => (k.weekOf === weekOf ? { ...k, count: k.count + n } : k))
    : [...save.kindMoments, { weekOf, count: n }];
  return { ...save, kindMoments };
}

/** Adds a pin. Only BOARD_MAX pins show; the oldest visible ones roll into the archive album. */
export function addPin(save: SaveV1, pin: Pin): SaveV1 {
  if (save.pins.some((p) => p.id === pin.id)) return save;
  let pins = [...save.pins, pin];
  const visible = pins.filter((p) => !p.archived);
  if (visible.length > BOARD_MAX) {
    const roll = new Set(visible.slice(0, visible.length - BOARD_MAX).map((p) => p.id));
    pins = pins.map((p) => (roll.has(p.id) ? { ...p, archived: true } : p));
  }
  return { ...save, pins };
}

export function movePin(save: SaveV1, id: string, delta: -1 | 1): SaveV1 {
  const visible = save.pins.filter((p) => !p.archived);
  const i = visible.findIndex((p) => p.id === id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= visible.length) return save;
  [visible[i], visible[j]] = [visible[j], visible[i]];
  return { ...save, pins: [...save.pins.filter((p) => p.archived), ...visible] };
}

export function unpin(save: SaveV1, id: string): SaveV1 {
  return { ...save, pins: save.pins.filter((p) => p.id !== id) };
}
