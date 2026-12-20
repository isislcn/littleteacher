import { useEffect, useMemo, useState } from 'react';
import { Blackboard } from '../../components/Blackboard';
import { Bubble } from '../../components/Bubble';
import { Choices } from '../../components/Choices';
import { Picture } from '../../components/Picture';
import { hasIcon } from '../../components/Icon';
import { SpeakButton } from '../../components/SpeakButton';
import { StudentFace } from '../../components/StudentFace';
import { STUDENTS, studentById } from '../../content/loader';
import { shuffle } from '../../game/random';
import { speak } from '../../audio/speech';
import { playClip } from '../../audio/clip';
import { Icon } from '../../components/Icon';
import { teacherTitle } from '../../state/derived';
import { useStore } from '../../state/store';
import type { LessonProps } from './Lesson';
import { usePhone } from '../../state/usePhone';

type Sorted = Record<string, 'yes' | 'no'>;

export function SoundShop({ topic, onDone, setStep }: LessonProps) {
  const { state, dispatch } = useStore();
  const shop = topic.soundShop;
  const sound = shop.sound;
  const example = shop.cards.find((c) => c.hasSound)?.word ?? '';
  // Speech voices read "sn" as letter names, so the sound is heard inside real words.
  const examples = shop.cards.filter((c) => c.hasSound).slice(0, 3).map((c) => c.word);
  const soundSpeech = `${shop.sayAs ? `${shop.sayAs}… ` : ''}${examples.join('… ')}.`;
  const [phase, setPhase] = useState(0); // 0 listen, 1 say, 2 sort, 3 help
  const [sorted, setSorted] = useState<Sorted>({});
  const [hint, setHint] = useState<string | null>(null);
  const [helped, setHelped] = useState(false);
  const phone = usePhone();
  const cards = useMemo(() => shuffle(shop.cards, Math.random), [shop.cards]);
  const friend = studentById(shop.mistake.student) ?? STUDENTS[0];
  const helper = useMemo(() => shuffle(STUDENTS.filter((s) => s.id !== friend.id), Math.random)[0], [friend.id]);

  useEffect(() => { setStep(phase); }, [phase, setStep]);
  const allSorted = cards.every((c) => sorted[c.word]);

  const sortCard = (word: string, hasSound: boolean, saysYes: boolean) => {
    if (hasSound === saysYes) {
      setSorted((s) => ({ ...s, [word]: saysYes ? 'yes' : 'no' }));
      setHint(null);
    } else {
      setHint(`Good try! Let’s listen again: “${word}”. Does it start with ${sound}?`);
      speak(word);
    }
  };

  return (
    <div className="shop">
      {!(phone && phase === 3) && <Blackboard ledge={false}>
        <div className="shop__board">
          <div className="shop__sound">
            <div className="shop__big" aria-hidden="true">{sound}</div>
            {shop.audio && (
              <button type="button" className="speak speak--chalk" aria-label={`Hear the ${sound} sound`} onClick={() => playClip(shop.audio!)}>
                <Icon name="speaker" size={20} /><span>The sound</span>
              </button>
            )}
            <SpeakButton text={soundSpeech} onChalk label={shop.audio ? 'In words' : 'Hear it'} ariaLabel={`Hear the ${sound} sound in words`} />
          </div>
          <div className="shop__main">
            {phase === 0 && (
              <>
                <p>Listen to the start of each word: <b className="chalk-accent">{examples.join(', ')}</b>. They all begin with <b className="chalk-accent">{sound}</b>. Tap “Hear it” as many times as you like.</p>
                <button type="button" className="btn btn--chalk btn--big" onClick={() => setPhase(1)}>I heard it</button>
              </>
            )}
            {phase === 1 && (
              <>
                <p>Now say it with the class: <b className="chalk-accent">{sound}… {sound}… {example}!</b></p>
                <button type="button" className="btn btn--chalk btn--big" onClick={() => setPhase(2)}>We said it!</button>
              </>
            )}
            {phase >= 2 && (
              <>
                <p>Help your class: which words start with <b className="chalk-accent">{sound}</b>? Tap to sort.</p>
                <ul className="shop__cards">
                  {(phone ? cards.filter((c) => !sorted[c.word]).slice(0, 1) : cards).map((c) => {
                    const s = sorted[c.word];
                    return (
                      <li key={c.word} className={`sound-card ${s ? `is-${s}` : ''}`}>
                        {(c.picture ?? (hasIcon(c.word) ? c.word : undefined)) && <Picture id={c.picture ?? c.word} size={phone ? 72 : 56} color="#F3F0E6" />}
                        <button type="button" className="sound-card__word" onClick={() => speak(c.word)} aria-label={`Hear ${c.word}`}>{c.word}</button>
                        {s ? (
                          <span className="sound-card__tag">{s === 'yes' ? `${sound} — yes!` : `not ${sound}`}</span>
                        ) : (
                          <span className="sound-card__sort">
                            <button type="button" className="mini" onClick={() => sortCard(c.word, c.hasSound, true)} aria-label={`${c.word} has ${sound}`}>{sound}</button>
                            <button type="button" className="mini" onClick={() => sortCard(c.word, c.hasSound, false)} aria-label={`${c.word} has no ${sound}`}>not {sound}</button>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {phone && phase === 2 && (
                  <p className="small chalk-soft">{Object.keys(sorted).length} of {cards.length} sorted{Object.keys(sorted).length ? `: ${cards.filter((c) => sorted[c.word]).map((c) => c.word).join(', ')}` : ''}</p>
                )}
                {hint && <p className="chalk-hint" role="status">{hint}</p>}
                {phase === 2 && allSorted && (
                  <button type="button" className="btn btn--chalk btn--big" onClick={() => setPhase(3)}>All sorted!</button>
                )}
              </>
            )}
          </div>
        </div>
      </Blackboard>}

      {phase === 3 && (
        <section className="panel">
          <Bubble who={`${friend.name} raises a hand`} face={<StudentFace student={friend} mood={helped ? 'proud' : 'shy'} size={68} />} tint="#E6F0F6">
            “{shop.mistake.says}” <SpeakButton text={shop.mistake.says} small label="" quiet voice={friend.voice} />
          </Bubble>
          {!helped ? (
            <Choices
              prompt={`How will you answer ${friend.name}?`}
              choices={shop.mistake.replies}
              onPick={(c) => {
                if (c.kind) dispatch({ type: 'kind' });
                const helpText = /who can help/i.test(c.text)
                  ? `${helper.name} helped ${friend.name} find the ${sound} words.`
                  : `${teacherTitle(state.save.teacher.name)} helped ${friend.name} hear the ${sound} sound.`;
                dispatch({
                  type: 'pin',
                  pin: { id: `kind-${topic.id}-soundShop`, kind: 'kindness', text: helpText, by: 'Noticed by Teacher', tint: '#FBE3DC', createdAt: new Date().toISOString() },
                });
                setHelped(true);
              }}
            />
          ) : (
            <>
              <Bubble who={friend.name} face={<StudentFace student={friend} mood="proud" size={68} />} tint="#E3EEDF">
                “Oh, I see! Thank you, Teacher.” <SpeakButton text="Oh, I see! Thank you, Teacher." small label="" voice={friend.voice} />
              </Bubble>
              <button type="button" className="btn btn--primary btn--big" onClick={onDone}>Finish the lesson</button>
            </>
          )}
        </section>
      )}
    </div>
  );
}
