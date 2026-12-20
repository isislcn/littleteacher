import { useEffect, useMemo, useState } from 'react';
import { Bubble } from '../../components/Bubble';
import { hasIcon } from '../../components/Icon';
import { Picture } from '../../components/Picture';
import { SpeakButton } from '../../components/SpeakButton';
import { StudentFace } from '../../components/StudentFace';
import { STUDENTS, studentById } from '../../content/loader';
import { shuffle } from '../../game/random';
import { speak } from '../../audio/speech';
import { spellingWords } from '../../state/derived';
import type { LessonProps } from './Lesson';

// Letter names are read most reliably as capitals ("A" not "a", which can sound like "uh").
const say = (letter: string) => letter.toUpperCase();
const spelledOut = (word: string) => `${word.split('').map(say).join(', ')}. ${word}!`;

interface Tile { id: number; letter: string }

function tilesFor(word: string): Tile[] {
  const pool = 'abcdefghijklmnopqrstuvwxyz'.split('').filter((l) => !word.includes(l));
  const extra = shuffle(pool, Math.random).slice(0, word.length <= 3 ? 2 : 3);
  return shuffle([...word.split(''), ...extra], Math.random).map((letter, id) => ({ id, letter }));
}

export function Spelling({ topic, onDone, setStep }: LessonProps) {
  const words = spellingWords(topic);
  const friendWork = topic.spelling?.friend;
  const [wi, setWi] = useState(0);
  const [phase, setPhase] = useState<'build' | 'together' | 'friend'>('build');
  const [used, setUsed] = useState<number[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [friendPick, setFriendPick] = useState<string | null>(null);
  const word = words[wi] ?? '';
  const tiles = useMemo(() => tilesFor(word), [word]);
  const placed = used.map((id) => tiles.find((t) => t.id === id)!.letter);
  const picture = topic.wordGarden.words.find((w) => w.word === word)?.picture ?? (hasIcon(word) ? word : undefined);
  const friend = (friendWork && studentById(friendWork.student)) || STUDENTS[0];

  useEffect(() => {
    setStep(phase === 'friend' ? 3 : phase === 'together' ? 2 : used.length ? 1 : 0);
  }, [phase, used.length, setStep]);

  const tap = (t: Tile) => {
    if (t.letter === word[placed.length]) {
      const next = [...used, t.id];
      setUsed(next);
      setHint(null);
      speak(say(t.letter));
      if (next.length === word.length) setPhase('together');
    } else {
      setHint(`Good try! Listen again: “${word}”. Which letter comes ${placed.length ? `after ${say(placed[placed.length - 1])}` : 'first'}?`);
      speak(word);
    }
  };

  const nextWord = () => {
    setUsed([]);
    setHint(null);
    if (wi + 1 < words.length) {
      setWi(wi + 1);
      setPhase('build');
    } else if (friendWork) setPhase('friend');
    else onDone();
  };

  if (phase === 'friend' && friendWork) {
    const options = sortedPair([friendWork.word, friendWork.wrote]);
    const right = friendPick === friendWork.word;
    return (
      <section className="panel spell">
        <Bubble who={`${friend.name} shows you`} face={<StudentFace student={friend} mood={right ? 'proud' : 'shy'} size={68} />} tint="#E6F0F6">
          “Teacher, I wrote <b>{friendWork.wrote}</b>. Is that how we spell {friendWork.word}?” <SpeakButton text={`Teacher, is that how we spell ${friendWork.word}?`} small label="" voice={friend.voice} />
        </Bubble>
        {!right ? (
          <>
            <p className="h-sm board-green">Thank you for showing me! Which one is the right spelling of “{friendWork.word}”? <SpeakButton text={friendWork.word} small label="" /></p>
            <div className="spell__options">
              {options.map((o) => (
                <button key={o} type="button" className={`word-btn spell__option ${friendPick === o ? 'is-hint' : ''}`} onClick={() => { setFriendPick(o); speak(spelledOut(o)); }}>
                  {o}
                </button>
              ))}
            </div>
            {friendPick && <p className="hint" role="status">Let’s look again together: {friendWork.word.split('').map(say).join('-')}. Which one matches?</p>}
          </>
        ) : (
          <>
            <p className="hint" role="status">Yes: <b>{friendWork.word}</b>. {friendWork.tip}</p>
            <Bubble who={friend.name} face={<StudentFace student={friend} mood="proud" size={68} />} tint="#E3EEDF">
              “Oh, I see! Thank you, Teacher.” <SpeakButton text="Oh, I see! Thank you, Teacher." small label="" voice={friend.voice} />
            </Bubble>
            <button type="button" className="btn btn--primary btn--big" onClick={onDone}>Finish the lesson</button>
          </>
        )}
      </section>
    );
  }

  return (
    <section className="panel spell">
      <p className="muted">Word {wi + 1} of {words.length}</p>
      <div className="spell__top">
        {picture && <Picture id={picture} size={96} color="#2E4A3D" label={`A picture of ${word}`} />}
        <SpeakButton text={word} label="Hear the word" />
      </div>
      <ol className="spell__slots" aria-label={`Spelling: ${placed.join(' ') || 'nothing yet'}`}>
        {word.split('').map((_, i) => (
          <li key={i} className={`spell__slot ${placed[i] ? 'is-filled' : ''} ${i === placed.length && phase === 'build' ? 'is-next' : ''}`}>{placed[i] ?? ''}</li>
        ))}
      </ol>
      {phase === 'build' ? (
        <>
          <p className="h-sm board-green">Tap the letters to spell the word.</p>
          <div className="spell__tiles">
            {tiles.map((t) => (
              <button key={t.id} type="button" className="spell__tile" disabled={used.includes(t.id)} aria-label={`Letter ${say(t.letter)}`} onClick={() => tap(t)}>
                {t.letter}
              </button>
            ))}
          </div>
          {hint && <p className="hint" role="status">{hint}</p>}
        </>
      ) : (
        <>
          <p className="h-sm board-green">You spelled “{word}”! Now spell it out loud with the class.</p>
          <SpeakButton text={spelledOut(word)} label="Spell it together" />
          <ul className="finished__kids" aria-hidden="true">
            {STUDENTS.slice(0, 4).map((s) => <li key={s.id}><StudentFace student={s} mood="excited" size={44} /></li>)}
          </ul>
          <button type="button" className="btn btn--primary btn--big" onClick={nextWord}>
            {wi + 1 < words.length ? 'Next word' : friendWork ? 'Next' : 'Finish the lesson'}
          </button>
        </>
      )}
    </section>
  );
}

// Order of the two spellings is fixed per word (alphabetical) so it doesn't jump between renders.
function sortedPair(list: string[]): string[] {
  return [...list].sort();
}
