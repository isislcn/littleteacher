import { Icon } from '../components/Icon';
import { StoryReader } from '../components/StoryReader';
import { TopBar } from '../components/TopBar';
import { href } from '../router';
import { useStore } from '../state/store';

export function Library({ topicId }: { topicId?: string }) {
  const { state, topics } = useStore();
  const read = topics.filter((t) => state.save.progress[t.id]?.lessonsDone.includes('storyTime'));
  const open = read.find((t) => t.id === topicId);
  if (open) {
    return (
      <main className="screen">
        <TopBar title="Class library" backHref={href('library')} backLabel="All stories" />
        <StoryReader topic={open} />
      </main>
    );
  }
  return (
    <main className="screen">
      <TopBar title="Class library" />
      {read.length === 0 ? (
        <p className="panel">Every story you read in Story Time comes to live here, so you can read it again any time.</p>
      ) : (
        <ul className="shelf">
          {read.map((t) => (
            <li key={t.id}>
              <a className="book" href={href('library', t.id)} style={{ background: t.sticker.tint, borderColor: t.sticker.ring }}>
                <Icon name="book" size={40} />
                <span className="h-sm">{t.storyTime.title}</span>
                <span className="small">{t.title}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
