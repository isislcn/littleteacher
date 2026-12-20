import { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar } from '../../components/Avatar';
import { Bubble } from '../../components/Bubble';
import { Choices } from '../../components/Choices';
import { SpeakButton } from '../../components/SpeakButton';
import { StudentFace } from '../../components/StudentFace';
import { STUDENTS, studentById } from '../../content/loader';
import type { Fact } from '../../content/types';
import { teacherTitle, useToday } from '../../state/derived';
import { useStore } from '../../state/store';
import type { LessonProps } from './Lesson';
import { usePhone } from '../../state/usePhone';

interface Said { speaker: string; text: string }

export function SayHello({ topic, onDone, setStep }: LessonProps) {
  const { state, dispatch } = useStore();
  const { moods } = useToday();
  const teacher = state.save.teacher;
  const turns = topic.sayHello.turns;
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<Record<number, string>>({});
  const [firstKind, setFirstKind] = useState<string | null>(null);
  // About 1 in 5 chats, a student teaches the teacher something.
  const fact = useMemo<Fact | null>(() => (topic.facts?.length && Math.random() < 0.2 ? topic.facts[Math.floor(Math.random() * topic.facts.length)] : null), [topic]);
  const [factStage, setFactStage] = useState<'none' | 'ask' | 'thanked'>('none');
  const endRef = useRef<HTMLDivElement>(null);
  const phone = usePhone();

  const said: Said[] = turns.slice(0, i + 1).flatMap((t, k) =>
    t.speaker === 'teacher' ? (chosen[k] !== undefined ? [{ speaker: 'teacher', text: chosen[k] }] : []) : t.line ? [{ speaker: t.speaker, text: t.line }] : [],
  );
  const waitingNext = turns[i]?.speaker !== 'teacher' || chosen[i] !== undefined;
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }); }, [said.length, factStage]);
  useEffect(() => { setStep(Math.min(3, Math.floor((i / Math.max(1, turns.length)) * 4))); }, [i, turns.length, setStep]);

  const firstStudent = turns.find((t) => t.speaker !== 'teacher')?.speaker;
  const finish = () => {
    if (firstKind && firstStudent) {
      const s = studentById(firstStudent);
      dispatch({
        type: 'pin',
        pin: { id: `kind-${topic.id}-sayHello`, kind: 'kindness', text: `${teacherTitle(teacher.name)} said “${firstKind}” to ${s?.name ?? 'the class'}.`, by: 'Noticed by the class', tint: '#FBE3DC', createdAt: new Date().toISOString() },
      });
    }
    onDone();
  };

  const advance = () => {
    if (i + 1 < turns.length) setI(i + 1);
    else if (fact && factStage === 'none') setFactStage('ask');
    else finish();
  };

  const turn = turns[i];
  const isTeacherTurn = turn?.speaker === 'teacher';
  const student = !isTeacherTurn ? studentById(turn.speaker) : undefined;

  const factStudent = fact ? studentById(fact.student ?? '') ?? STUDENTS[0] : undefined;

  return (
    <section className="panel chat">
      <p className="chat__setting">
        <b>{topic.sayHello.setting}</b> <SpeakButton text={topic.sayHello.setting} small label="" ariaLabel={`Hear: ${topic.sayHello.setting}`} />
      </p>
      <div className="chat__log" aria-live="polite">
        {phone && said.length > 2 && <p className="small muted">…</p>}
        {(phone ? said.slice(-2) : said).map((s) => {
          if (s.speaker === 'teacher') {
            return (
              <Bubble key={`${s.speaker}-${s.text}`} side="right" who={teacherTitle(teacher.name)} face={<Avatar look={teacher} size={68} />} tint="#E3EEDF">
                “{s.text}” <SpeakButton text={s.text} small label="" />
              </Bubble>
            );
          }
          const st = studentById(s.speaker)!;
          const shy = moods[st.id] === 'shy';
          return (
            <Bubble key={`${s.speaker}-${s.text}`} who={`${st.name}${shy ? ' (quietly)' : ''}`} face={<StudentFace student={st} mood={moods[st.id]} size={68} />} tint="#E6F0F6">
              <span className={shy ? 'quiet' : ''}>“{s.text}”</span> <SpeakButton text={s.text} small label="" quiet={shy} voice={st.voice} />
            </Bubble>
          );
        })}
        {factStage !== 'none' && fact && factStudent && (
          <Bubble who={`${factStudent.name} teaches you`} face={<StudentFace student={factStudent} mood="excited" size={68} />} tint="#FFF1CC">
            “{fact.text}” <SpeakButton text={fact.text} small label="" voice={factStudent.voice} />
          </Bubble>
        )}
        <div ref={endRef} />
      </div>

      {factStage === 'ask' ? (
        <div className="row">
          <button
            type="button"
            className="btn btn--primary btn--big"
            onClick={() => {
              dispatch({ type: 'kind' });
              setFactStage('thanked');
              finish();
            }}
          >
            “Thank you for teaching me, {factStudent?.name}!”
          </button>
        </div>
      ) : isTeacherTurn && !waitingNext ? (
        <Choices
          key={i}
          prompt={i === 0 ? 'How will you start? Pick your line.' : 'What will you say?'}
          choices={turn.choices ?? []}
          onPick={(c) => {
            if (c.kind) {
              dispatch({ type: 'kind' });
              if (!firstKind) setFirstKind(c.text);
            }
            setChosen((m) => ({ ...m, [i]: c.text }));
          }}
        />
      ) : (
        <div className="row">
          <button type="button" className="btn btn--primary btn--big" onClick={advance}>
            {i + 1 < turns.length || (fact && factStage === 'none') ? 'Next' : 'Finish the chat'}
          </button>
          {student && <span className="muted small">Tap “Hear it” to hear {student.name}.</span>}
        </div>
      )}
    </section>
  );
}
