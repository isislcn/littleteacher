import { useEffect, useMemo, useState } from 'react';
import { Picture } from '../../components/Picture';
import { SpeakButton } from '../../components/SpeakButton';
import { StudentFace } from '../../components/StudentFace';
import { Bubble } from '../../components/Bubble';
import { STUDENTS } from '../../content/loader';
import type { Word } from '../../content/types';
import { shuffle } from '../../game/random';
import { speak } from '../../audio/speech';
import { useToday } from '../../state/derived';
import type { LessonProps } from './Lesson';
import { usePhone } from '../../state/usePhone';

type Phase = 'hear' | 'say' | 'match' | 'ask';

function optionsFor(target: Word, all: Word[], n = 3): Word[] {
  const others = shuffle(all.filter((w) => w.word !== target.word), Math.random).slice(0, n - 1);
  return shuffle([target, ...others], Math.random);
}

export function WordGarden({ topic, onDone, setStep }: LessonProps) {
  const words = topic.wordGarden.words;
  const { moods } = useToday();
  const [wi, setWi] = useState(0);
  const [phase, setPhase] = useState<Phase>('hear');
  const [wrong, setWrong] = useState<string | null>(null);
  const [qi, setQi] = useState(0);
  const [thanks, setThanks] = useState(false);
  const word = words[wi];
  const pic = usePhone() ? 110 : 150;
  const questions = useMemo(() => shuffle(words, Math.random).slice(0, Math.min(3, words.length)), [words]);
  const askers = useMemo(() => shuffle(STUDENTS, Math.random), []);
  const matchOpts = useMemo(() => optionsFor(word, words), [word, words]);
  const q = questions[qi];
  const askOpts = useMemo(() => (q ? optionsFor(q, words) : []), [q, words]);

  useEffect(() => { setStep({ hear: 0, say: 1, match: 2, ask: 3 }[phase]); }, [phase, setStep]);

  if (phase === 'ask' && q) {
    const asker = askers[qi % askers.length];
    return (
      <section className="panel garden">
        <p className="muted">Now your class asks you questions. Question {qi + 1} of {questions.length}.</p>
        <Bubble who={asker.name} face={<StudentFace student={asker} mood={thanks ? 'proud' : moods[asker.id]} size={68} />} tint="#E6F0F6">
          {thanks ? '“Thank you, Teacher!”' : '“What is this?”'} <SpeakButton text={thanks ? 'Thank you, Teacher!' : 'What is this?'} small label="" voice={asker.voice} />
        </Bubble>
        <div className="garden__picture"><Picture id={q.picture} size={pic} color="#2E4A3D" label="A picture" /></div>
        {!thanks ? (
          <>
            <p className="h-sm board-green">Tap the word, then say it out loud.</p>
            <div className="garden__options">
              {askOpts.map((o) => (
                <button
                  key={o.word}
                  type="button"
                  className={`word-btn ${wrong === o.word ? 'is-hint' : ''}`}
                  onClick={() => {
                    speak(o.word);
                    if (o.word === q.word) {
                      setWrong(null);
                      setThanks(true);
                    } else setWrong(o.word);
                  }}
                >
                  {o.word}
                </button>
              ))}
            </div>
            {wrong && <p className="hint" role="status">Good try! That says “{wrong}”. Look at the picture again.</p>}
          </>
        ) : (
          <button
            type="button"
            className="btn btn--primary btn--big"
            onClick={() => {
              setThanks(false);
              if (qi + 1 < questions.length) setQi(qi + 1);
              else onDone();
            }}
          >
            {qi + 1 < questions.length ? 'Next question' : 'Finish the lesson'}
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="panel garden">
      <p className="muted">Word {wi + 1} of {words.length}</p>
      {phase !== 'match' && (
        <div className="garden__card">
          <Picture id={word.picture} size={pic} color="#2E4A3D" label={word.word} />
          <div className="garden__word">{word.word}</div>
          {word.sentence && <p className="garden__sentence">{word.sentence}</p>}
          <SpeakButton text={word.sentence ? `${word.word}. ${word.sentence}` : word.word} />
        </div>
      )}
      {phase === 'hear' && (
        <button type="button" className="btn btn--primary btn--big" onClick={() => setPhase('say')}>I heard it</button>
      )}
      {phase === 'say' && (
        <>
          <p className="h-sm board-green">Say “{word.word}” with the class. Nice and clear!</p>
          <button type="button" className="btn btn--primary btn--big" onClick={() => setPhase('match')}>We said it!</button>
        </>
      )}
      {phase === 'match' && (
        <>
          <p className="h-sm board-green">
            Which picture is <b>{word.word}</b>? <SpeakButton text={word.word} small label="" />
          </p>
          <div className="garden__options">
            {matchOpts.map((o) => (
              <button
                key={o.word}
                type="button"
                className={`picture-btn ${wrong === o.word ? 'is-hint' : ''}`}
                aria-label={wrong === o.word ? `${o.word}` : 'A picture'}
                onClick={() => {
                  if (o.word === word.word) {
                    setWrong(null);
                    if (wi + 1 < words.length) {
                      setWi(wi + 1);
                      setPhase('hear');
                    } else setPhase('ask');
                  } else {
                    setWrong(o.word);
                    speak(o.word);
                  }
                }}
              >
                <Picture id={o.picture} size={96} color="#2E4A3D" />
                {wrong === o.word && <span className="small">{o.word}</span>}
              </button>
            ))}
          </div>
          {wrong && <p className="hint" role="status">That one is “{wrong}”. Good looking! Try another picture.</p>}
        </>
      )}
    </section>
  );
}
