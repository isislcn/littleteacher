import { describe, expect, it } from 'vitest';
import { defaultSave, type SaveV1 } from './save';
import { completeLesson, recordVisit } from './unlocks';
import { addKindMoment, addPin, isLessonOpen, kindMomentsFor, movePin, BOARD_MAX } from './progress';

const now = new Date('2026-12-21T10:00:00');
const regular = (id: string) => ({ id, kind: 'regular' as const, sticker: { id } });
const seasonal = { id: 'xmas', kind: 'seasonal' as const, sticker: { id: 'xmas' }, unlocks: ['avatar-santa-hat'] };

function finish(save: SaveV1, topic: Parameters<typeof completeLesson>[1]) {
  let s = save;
  const all = [];
  for (const l of ['sayHello', 'wordGarden', 'soundShop', 'spelling', 'storyTime'] as const) {
    const r = completeLesson(s, topic, l, now);
    s = r.save;
    all.push(...r.rewards);
  }
  return { s, rewards: all };
}

describe('lessons and unlocks', () => {
  it('opens Story Time after any 2 other lessons', () => {
    let s = defaultSave();
    expect(isLessonOpen(s, 'a', 'storyTime')).toBe(false);
    s = completeLesson(s, regular('a'), 'soundShop', now).save;
    expect(isLessonOpen(s, 'a', 'storyTime')).toBe(false);
    s = completeLesson(s, regular('a'), 'sayHello', now).save;
    expect(isLessonOpen(s, 'a', 'storyTime')).toBe(true);
  });
  it('gives the topic sticker once all 5 lessons are done, and only once', () => {
    const { s, rewards } = finish(defaultSave(), regular('a'));
    expect(s.stickers).toEqual(['a']);
    expect(rewards.filter((r) => r.type === 'sticker')).toHaveLength(1);
    expect(rewards.some((r) => r.type === 'story')).toBe(true);
    const again = completeLesson(s, regular('a'), 'sayHello', now);
    expect(again.rewards).toEqual([]);
  });
  it('gives seasonal extras', () => {
    const { s } = finish(defaultSave(), seasonal);
    expect(s.unlockedExtras).toContain('avatar-santa-hat');
  });
  it('gives a decoration every 3 topic stickers', () => {
    let s = defaultSave();
    for (const id of ['a', 'b']) s = finish(s, regular(id)).s;
    expect(s.decorations).toEqual([]);
    const r = finish(s, regular('c'));
    expect(r.s.decorations).toEqual(['plant']);
    expect(r.rewards).toContainEqual({ type: 'decoration', id: 'plant' });
  });
  it('brings the class pet on the 6th week played', () => {
    let s = defaultSave();
    let arrived = false;
    for (let i = 1; i <= 6; i++) {
      const r = recordVisit(s, `2027-01-0${i}`);
      s = r.save;
      arrived = r.petArrived;
      if (i < 6) expect(arrived).toBe(false);
    }
    expect(arrived).toBe(true);
    expect(recordVisit(s, '2027-01-01').petArrived).toBe(false);
  });
});

describe('class-wide counters and board', () => {
  it('counts kind moments per week', () => {
    let s = addKindMoment(defaultSave(), 'w1');
    s = addKindMoment(s, 'w1', 2);
    s = addKindMoment(s, 'w2');
    expect(kindMomentsFor(s, 'w1')).toBe(3);
    expect(kindMomentsFor(s, 'w2')).toBe(1);
  });
  it('rolls the oldest pins into the archive past 12', () => {
    let s = defaultSave();
    for (let i = 0; i < BOARD_MAX + 2; i++) s = addPin(s, { id: `p${i}`, kind: 'homework', text: 't', by: 'b', tint: '#fff', createdAt: '' });
    expect(s.pins.filter((p) => !p.archived)).toHaveLength(BOARD_MAX);
    expect(s.pins.filter((p) => p.archived).map((p) => p.id)).toEqual(['p0', 'p1']);
  });
  it('moves pins', () => {
    let s = defaultSave();
    for (const id of ['a', 'b', 'c']) s = addPin(s, { id, kind: 'homework', text: '', by: '', tint: '', createdAt: '' });
    s = movePin(s, 'c', -1);
    expect(s.pins.map((p) => p.id)).toEqual(['a', 'c', 'b']);
  });
});
