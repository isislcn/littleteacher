import { describe, expect, it } from 'vitest';
import { currentTopicId, isPlayable, topicStatus } from './schedule';
import { mondayOf } from './dates';

const topics = [
  { id: 'bakery', weekOf: '2026-12-14' },
  { id: 'christmas', weekOf: '2026-12-21' },
  { id: 'family', weekOf: '2027-01-04' },
];
const d = (s: string) => new Date(s + 'T10:00:00');

describe('mondayOf', () => {
  it('maps every day of a week to its Monday', () => {
    expect(mondayOf(d('2026-12-14'))).toBe('2026-12-14');
    expect(mondayOf(d('2026-12-20'))).toBe('2026-12-14'); // Sunday
    expect(mondayOf(d('2026-12-21'))).toBe('2026-12-21');
    expect(mondayOf(d('2027-01-01'))).toBe('2026-12-28');
  });
});

describe('schedule', () => {
  it('picks the topic of the current week', () => {
    expect(currentTopicId(topics, d('2026-12-16'))).toBe('bakery');
    expect(currentTopicId(topics, d('2026-12-23'))).toBe('christmas');
  });
  it('keeps the last topic current during a gap week', () => {
    expect(currentTopicId(topics, d('2026-12-30'))).toBe('christmas');
  });
  it('uses the first topic before the schedule starts', () => {
    expect(currentTopicId(topics, d('2026-11-01'))).toBe('bakery');
  });
  it('keeps past topics playable and future ones coming soon', () => {
    const today = d('2026-12-23');
    expect(topicStatus(topics, topics[0], today)).toBe('past');
    expect(isPlayable(topics, topics[0], today)).toBe(true);
    expect(topicStatus(topics, topics[2], today)).toBe('soon');
    expect(isPlayable(topics, topics[2], today)).toBe(false);
  });
  it('handles no topics', () => {
    expect(currentTopicId([], d('2026-12-23'))).toBeUndefined();
  });
});
