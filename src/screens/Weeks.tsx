import { LessonCard } from '../components/LessonCard';
import { TopBar } from '../components/TopBar';
import { LESSON_IDS } from '../content/types';
import { isLessonOpen, lessonsDone, STORY_NEEDS } from '../game/progress';
import { href } from '../router';
import { LESSON_META, useToday } from '../state/derived';
import { useStore } from '../state/store';

const fmt = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });

export function Weeks() {
  const { state, topics } = useStore();
  const { current, playable } = useToday();
  return (
    <main className="screen">
      <TopBar title="All our weeks" />
      <p className="muted">Every week you’ve reached stays open. Come back to any of them, any time.</p>
      {[...topics].reverse().map((t) => {
        const canPlay = playable(t);
        const done = lessonsDone(state.save, t.id);
        return (
          <section key={t.id} className={`week ${canPlay ? '' : 'is-soon'}`}>
            <h2 className="h-md">
              {t.title} <span className="small muted">· week of {fmt(t.weekOf)}{t.id === current?.id ? ' · this week' : ''}{!canPlay ? ' · coming soon' : ''}</span>
            </h2>
            {canPlay && (
              <div className="lesson-grid">
                {LESSON_IDS.map((id) => {
                  const open = isLessonOpen(state.save, t.id, id);
                  return (
                    <LessonCard key={id} href={open ? href('lesson', t.id, id) : undefined} mark={LESSON_META[id].mark(t)} tint={LESSON_META[id].tint} name={LESSON_META[id].name} what={LESSON_META[id].what(t)}
                      status={done.includes(id) ? 'Done — lovely!' : open ? 'Ready to teach' : `Opens after ${STORY_NEEDS} lessons`} done={done.includes(id)} locked={!open} />
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </main>
  );
}
