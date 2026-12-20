import { Avatar } from '../components/Avatar';
import { Blackboard } from '../components/Blackboard';
import { Icon } from '../components/Icon';
import { LessonCard } from '../components/LessonCard';
import { Picture } from '../components/Picture';
import { PinnedNote } from '../components/PinnedNote';
import { SpeakButton } from '../components/SpeakButton';
import { StudentFace } from '../components/StudentFace';
import { STUDENTS } from '../content/loader';
import { LESSON_IDS } from '../content/types';
import { DECORATION_LABELS, isLessonOpen, kindMomentsFor, lessonsDone, STORY_NEEDS } from '../game/progress';
import { href } from '../router';
import { greeting, LESSON_META, teacherTitle, useToday } from '../state/derived';
import { useStore } from '../state/store';
import { usePhone } from '../state/usePhone';

export function Hub() {
  const { state } = useStore();
  const { save } = state;
  const { now, week, current, moods } = useToday();
  const phone = usePhone();
  const name = save.teacher.name;
  const kindCount = kindMomentsFor(save, week);
  const pins = save.pins.filter((p) => !p.archived).slice(-2).reverse();

  if (!current) {
    return <main className="screen"><p>No topics yet. A grown-up can add one in content/topics.</p></main>;
  }
  const done = lessonsDone(save, current.id);
  const soundWords = current.soundShop.cards.filter((c) => c.hasSound).slice(0, 3).map((c) => c.word);
  const waiting =
    current.homework.studentWork.filter((_, i) => !save.marks[`${current.id}:${i}`]).length +
    (save.ownHomework[current.id] ? 0 : 1);

  if (phone) {
    return (
      <main className="screen hub hub--phone">
        <header className="hub__header">
          <a className="hub__me" href={href('teacher')} aria-label="Change how your teacher looks">
            <Avatar look={save.teacher} size={48} />
            <span>
              <span className="h-md hub__class">{name ? `${teacherTitle(name)}’s Class` : 'Our Class'}</span>
              <span className="small muted"><Icon name="heart" size={16} color="#E07A5F" /> {kindCount} kind {kindCount === 1 ? 'moment' : 'moments'} this week</span>
            </span>
          </a>
          <a className="icon-btn" href={href('grown-ups')} aria-label="For grown-ups"><Icon name="grownup" size={22} /></a>
        </header>
        <Blackboard ledge={false} className="blackboard--slim">
          <div className="topic-board__kicker">{current.kind === 'seasonal' ? 'Seasonal topic' : 'This week’s topic'}</div>
          <h2 className="topic-board__title">{current.title}</h2>
          <p className="topic-board__line">
            Today’s sound: <b className="chalk-accent">{current.soundShop.sound}</b>{soundWords.length > 0 && <> — {soundWords.join(', ')}</>}
          </p>
          {current.blackboard?.phrase && (
            <p className="topic-board__line topic-board__phrase">
              <i>“{current.blackboard.phrase}”</i> <SpeakButton text={current.blackboard.phrase} onChalk small label="" ariaLabel={`Hear today’s phrase: ${current.blackboard.phrase}`} />
            </p>
          )}
        </Blackboard>
        <div className="lesson-grid lesson-grid--phone">
          {LESSON_IDS.map((id) => {
            const meta = LESSON_META[id];
            const open = isLessonOpen(save, current.id, id);
            const isDone = done.includes(id);
            return (
              <LessonCard key={id} href={open ? href('lesson', current.id, id) : undefined} mark={meta.mark(current)} tint={meta.tint} name={meta.name} what=""
                status={isDone ? 'Done — lovely!' : open ? 'Ready' : `After ${STORY_NEEDS} lessons`} done={isDone} locked={!open} />
            );
          })}
        </div>
        <section className="class-strip" aria-label="Your students">
          {STUDENTS.map((s) => (
            <div key={s.id} className="kid">
              <StudentFace student={s} mood={moods[s.id]} size={46} />
              <span className="kid__name">{s.name}</span>
            </div>
          ))}
          {save.pet && (
            <div className="kid"><Icon name="pet" size={40} color="#7A4B2A" /><span className="kid__name">{save.pet.name}</span></div>
          )}
          {save.decorations.map((d) => <div key={d} className="kid"><Icon name={d} size={40} color="#5E8C5B" label={DECORATION_LABELS[d]} /></div>)}
        </section>
      </main>
    );
  }

  return (
    <main className="screen hub">
      <header className="hub__header">
        <a className="hub__me" href={href('teacher')} aria-label="Change how your teacher looks">
          <Avatar look={save.teacher} size={64} />
          <span>
            <span className="h-lg hub__class">{name ? `${teacherTitle(name)}’s Class` : 'Our Class'}</span>
            <span className="muted hub__greet">{greeting(now)}, {teacherTitle(name)}!</span>
          </span>
        </a>
        <div className="hub__header-right">
          <div className="pill" aria-live="polite">
            <Icon name="heart" size={22} color="#E07A5F" />
            <span><b>{kindCount}</b> kind {kindCount === 1 ? 'moment' : 'moments'} this week</span>
          </div>
          <a className="btn btn--primary" href={href('board')}>Sticker book</a>
        </div>
      </header>

      <div className="hub__main">
        <div className="hub__left">
          <Blackboard>
            <div className="topic-board">
              <div>
                <div className="topic-board__kicker">{current.kind === 'seasonal' ? `Seasonal topic · ${current.title}` : 'This week’s topic'}</div>
                <h2 className="topic-board__title">{current.title}</h2>
                <p className="topic-board__line">
                  Today’s sound: <b className="chalk-accent">{current.soundShop.sound}</b>
                  {soundWords.length > 0 && <> — {soundWords.join(', ')}</>}
                </p>
                {current.blackboard?.phrase && (
                  <p className="topic-board__line">
                    Today’s phrase: <i>“{current.blackboard.phrase}”</i>{' '}
                    <SpeakButton text={current.blackboard.phrase} onChalk small />
                  </p>
                )}
              </div>
              {current.blackboard?.drawing && (
                <div className="topic-board__drawing"><Picture id={current.blackboard.drawing} size={130} color="#F3F0E6" /></div>
              )}
            </div>
          </Blackboard>

          <h2 className="h-md board-green">Today’s lessons — teach them in any order</h2>
          <div className="lesson-grid">
            {LESSON_IDS.map((id) => {
              const meta = LESSON_META[id];
              const open = isLessonOpen(save, current.id, id);
              const isDone = done.includes(id);
              return (
                <LessonCard
                  key={id}
                  href={open ? href('lesson', current.id, id) : undefined}
                  mark={meta.mark(current)}
                  tint={meta.tint}
                  name={meta.name}
                  what={meta.what(current)}
                  status={isDone ? 'Done — lovely!' : open ? 'Ready to teach' : `Opens after ${STORY_NEEDS} lessons`}
                  done={isDone}
                  locked={!open}
                />
              );
            })}
          </div>
        </div>

        <aside className="hub__aside">
          <section className="corkpanel">
            <h2 className="h-sm">Notice board</h2>
            {pins.length ? (
              <div className="corkpanel__pins">{pins.map((p) => <PinnedNote key={p.id} pin={p} small />)}</div>
            ) : (
              <p className="small">Pin homework and kind moments here.</p>
            )}
            <a className="link-strong" href={href('board')}>See the whole board</a>
          </section>
          <a className="tray-card" href={href('homework')}>
            <Icon name="tray" size={40} color="#8A5E12" />
            <span>
              <span className="h-sm">Homework tray</span>
              <span className="small muted">{waiting ? `${waiting} ${waiting === 1 ? 'piece is' : 'pieces are'} waiting for you` : 'All looked at — thank you!'}</span>
            </span>
          </a>
          <div className="hub__links">
            <a className="btn btn--outline" href={href('library')}><Icon name="book" size={20} /> Class library</a>
            <a className="btn btn--outline" href={href('weeks')}><Icon name="board" size={20} /> Other weeks</a>
          </div>
        </aside>
      </div>

      <section className="class-row" aria-label="Your students">
        <h2 className="h-sm class-row__title">Your class</h2>
        <ul className="class-row__kids">
          {STUDENTS.map((s) => (
            <li key={s.id} className="kid">
              <StudentFace student={s} mood={moods[s.id]} size={58} />
              <span className="kid__name">{s.name}</span>
              <span className="kid__mood">{moods[s.id]}</span>
            </li>
          ))}
          {save.pet && (
            <li className="kid">
              <Icon name="pet" size={48} color="#7A4B2A" />
              <span className="kid__name">{save.pet.name}</span>
              <span className="kid__mood">class pet</span>
            </li>
          )}
        </ul>
        {save.decorations.length > 0 && (
          <ul className="class-row__decor" aria-label="Classroom decorations">
            {save.decorations.map((d) => (
              <li key={d} title={DECORATION_LABELS[d]}><Icon name={d} size={36} color="#5E8C5B" label={DECORATION_LABELS[d]} /></li>
            ))}
          </ul>
        )}
      </section>

      <footer className="hub__footer">
        <a className="small muted" href={href('grown-ups')}>For grown-ups</a>
      </footer>
    </main>
  );
}
