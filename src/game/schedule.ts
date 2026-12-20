import { mondayOf } from './dates';

export type TopicStatus = 'past' | 'current' | 'soon';
interface Dated { id: string; weekOf: string }

/**
 * The current topic is the latest one whose week has started. If the calendar is in a
 * gap between topics, the most recent one stays "current" (missing a week costs nothing).
 * Before the first scheduled week, the first topic is current so the game is never empty.
 */
export function currentTopicId<T extends Dated>(topics: T[], today: Date): string | undefined {
  if (!topics.length) return undefined;
  const week = mondayOf(today);
  const sorted = [...topics].sort((a, b) => a.weekOf.localeCompare(b.weekOf));
  const started = sorted.filter((t) => t.weekOf <= week);
  return (started.length ? started[started.length - 1] : sorted[0]).id;
}

export function topicStatus<T extends Dated>(topics: T[], topic: T, today: Date): TopicStatus {
  const cur = currentTopicId(topics, today);
  if (topic.id === cur) return 'current';
  const curTopic = topics.find((t) => t.id === cur)!;
  return topic.weekOf < curTopic.weekOf ? 'past' : 'soon';
}

export function isPlayable<T extends Dated>(topics: T[], topic: T, today: Date): boolean {
  return topicStatus(topics, topic, today) !== 'soon';
}
