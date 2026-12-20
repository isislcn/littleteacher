import { LessonCard } from '../components/LessonCard';
import { TopBar } from '../components/TopBar';
import { LESSON_IDS } from '../content/types';
import { isLessonOpen, lessonsDone, STORY_NEEDS } from '../game/progress';
import { href } from '../router';
import { LESSON_META, useToday } from '../state/derived';
import { useStore } from '../state/store';
import { usePhone } from '../state/usePhone';
import { Icon } from '../components/Icon';
import { useState } from 'react';

const fmt = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });

export function Weeks() {
  const { state, topics } = useStore();
  const { current, playable } = useToday();
  const phone = usePhone();
  const ordered = [...topics].reverse();
  const [idx, setIdx] = useState(() => Math.max(0, ordered.findIndex((t) => t.id === current?.id)));
  return (
    <main className="screen">
      <TopBar title="All our weeks" />
      <p className="muted">Every week you’ve reached stays open. Come back to any of them, any time.</p>
      {phone && ordered.length > 1 && (
        <div className="week-switch">
          <button type="button" className="icon-btn" aria-label="Later week" disabled={idx === 0} onClick={() => setIdx(idx - 1)}><Icon name="back" size={20} /></button>
          <span className="small muted">{idx + 1} of {ordered.length}</span>
          <button type="button" className="icon-btn" aria-label="Earlier week" disabled={idx >= ordered.length - 1} onClick={() => setIdx(idx + 1)}><Icon name="next" size={20} /></button>
        </div>
      )}
      {(phone ? ordered.slice(idx, idx + 1) : ordered).map((t) => {
        const canPlay = playable(t);
        const done = lessonsDone(state.save, t.id);
        return (
          <section key={t.id} className={`week ${canPlay ? '' : 'is-soon'}`}>
            <h2 className="h-md">
              {t.title} <span className="small muted">· week of {fmt(t.weekOf)}{t.id === current?.id ? ' · this week' : ''}{!canPlay ? ' · coming soon' : ''}</span>
            </h2>
            {canPlay && (
              <div className={`lesson-grid ${phone ? 'lesson-grid--phone' : ''}`}>
                {LESSON_IDS.map((id) => {
                  const open = isLessonOpen(state.save, t.id, id);
                  return (
                    <LessonCard key={id} href={open ? href('lesson', t.id, id) : undefined} mark={LESSON_META[id].mark(t)} tint={LESSON_META[id].tint} name={LESSON_META[id].name} what={phone ? '' : LESSON_META[id].what(t)}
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
