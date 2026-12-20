import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { StudentFace } from '../../components/StudentFace';
import { TopBar } from '../../components/TopBar';
import { STUDENTS } from '../../content/loader';
import { LESSON_IDS, type LessonId } from '../../content/types';
import { chime } from '../../audio/chime';
import { isLessonOpen, lessonsDone, STORY_NEEDS } from '../../game/progress';
import { href } from '../../router';
import { LESSON_META, useToday } from '../../state/derived';
import { useStore } from '../../state/store';
import { usePhone } from '../../state/usePhone';
import { SayHello } from './SayHello';
import { WordGarden } from './WordGarden';
import { SoundShop } from './SoundShop';
import { StoryTime } from './StoryTime';
import { Spelling } from './Spelling';

export interface LessonProps {
  topic: import('../../content/types').Topic;
  onDone: () => void;
  setStep: (n: number) => void;
}

export const STEPS: Record<LessonId, string[]> = {
  sayHello: ['Say hello', 'Listen to a friend', 'Keep chatting', 'Say goodbye kindly'],
  wordGarden: ['Hear the word', 'Say it together', 'Find the picture', 'Answer questions'],
  soundShop: ['Listen to the sound', 'Say it with the class', 'Sort the words', 'Help a friend'],
  spelling: ['Hear the word', 'Build it with letters', 'Spell it together', 'Check a friend’s spelling'],
  storyTime: ['Look at the picture', 'Read together', 'Turn the page', 'The end'],
};

export function Lesson({ topicId, lesson }: { topicId: string; lesson: string }) {
  const { state, dispatch, topics } = useStore();
  const { playable } = useToday();
  const topic = topics.find((t) => t.id === topicId);
  const [step, setStep] = useState(0);
  const [finished, setFinished] = useState(false);
  const phone = usePhone();

  if (!topic || !LESSON_IDS.includes(lesson as LessonId) || !playable(topic)) {
    return (
      <main className="screen">
        <TopBar title="Lesson" />
        <p className="panel">This lesson isn’t ready yet. Let’s go back to the classroom.</p>
      </main>
    );
  }
  const id = lesson as LessonId;
  const meta = LESSON_META[id];
  if (!isLessonOpen(state.save, topic.id, id)) {
    return (
      <main className="screen">
        <TopBar title={meta.name} />
        <p className="panel">Story Time opens after you teach {STORY_NEEDS} other lessons this week. Have fun with those first!</p>
      </main>
    );
  }

  const onDone = () => {
    dispatch({ type: 'finishLesson', topic, lesson: id });
    chime();
    setFinished(true);
  };
  const steps = STEPS[id];
  const Body = { sayHello: SayHello, wordGarden: WordGarden, soundShop: SoundShop, spelling: Spelling, storyTime: StoryTime }[id];
  const done = lessonsDone(state.save, topic.id);
  const nextLesson = LESSON_IDS.find((l) => !done.includes(l) && isLessonOpen(state.save, topic.id, l));

  return (
    <main className="screen lesson">
      <TopBar
        title={<>{meta.name} · {topic.title}</>}
        right={
          <div className="dots" role="img" aria-label={`Step ${Math.min(step + 1, 4)} of 4`}>
            {steps.map((_, i) => (
              <span key={i} className={`dot ${finished || i < step ? 'is-done' : i === step ? 'is-now' : ''}`} />
            ))}
          </div>
        }
      />
      {finished ? (
        <section className="panel finished" aria-live="polite">
          <h2 className="h-xl board-green">Lovely teaching!</h2>
          <p>Your class learned so much today. Thank you, Teacher.</p>
          <ul className="finished__kids" aria-hidden="true">
            {STUDENTS.map((s) => <li key={s.id}><StudentFace student={s} mood="proud" size={phone ? 44 : 64} /></li>)}
          </ul>
          <div className="row">
            <a className="btn btn--primary btn--big" href={href()}>Back to class</a>
            {nextLesson && (
              <a className="btn btn--outline btn--big" href={href('lesson', topic.id, nextLesson)} onClick={() => { setFinished(false); setStep(0); }}>
                Next: {LESSON_META[nextLesson].name} <Icon name="next" size={20} />
              </a>
            )}
          </div>
        </section>
      ) : (
        <div className="lesson__body">
          <Body key={`${topic.id}-${id}`} topic={topic} onDone={onDone} setStep={setStep} />
          {!phone && <aside className="lesson__aside">
            <section className="steps">
              <h2 className="h-sm">Lesson steps</h2>
              <ol>
                {steps.map((s, i) => (
                  <li key={s} className={i < step ? 'is-done' : i === step ? 'is-now' : ''}>
                    <span className="steps__n">{i < step ? <Icon name="check" size={16} /> : i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </section>
            <section className="tip">
              <b>Teacher tip</b>
              <p>{TIPS[id]}</p>
            </section>
          </aside>}
        </div>
      )}
    </main>
  );
}

const TIPS: Record<LessonId, string> = {
  sayHello: 'Good teachers say please and thank you too. A kind word helps everyone feel brave.',
  wordGarden: 'Say each word slowly. It’s fine to hear it again and again.',
  soundShop: 'When someone makes a mistake, thank them for trying. Mistakes help the whole class learn.',
  spelling: 'Say each letter as you tap it. If a letter isn’t right yet, just try another. There’s no rush.',
  storyTime: 'Tap any word to hear it. Point to the words as you read together.',
};
