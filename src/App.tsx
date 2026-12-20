import { useEffect, useState } from 'react';
import { configureSpeech, initSpeech } from './audio/speech';
import { setChimeVolume } from './audio/chime';
import { Icon } from './components/Icon';
import { Sticker } from './components/Sticker';
import { cleanName, isKindName, NAME_MAX } from './game/names';
import { DECORATION_LABELS, EXTRA_LABELS } from './game/progress';
import type { Reward } from './game/unlocks';
import { useRoute } from './router';
import { Board } from './screens/Board';
import { GrownUps } from './screens/GrownUps';
import { Homework } from './screens/Homework';
import { Hub } from './screens/Hub';
import { Lesson } from './screens/lesson/Lesson';
import { Library } from './screens/Library';
import { MakeTeacher } from './screens/MakeTeacher';
import { Weeks } from './screens/Weeks';
import { useStore } from './state/store';
import { usePhone } from './state/usePhone';
import { PhoneNav } from './components/PhoneNav';

export function App() {
  const route = useRoute();
  const { state } = useStore();
  const { settings, created } = state.save;
  const phone = usePhone();

  useEffect(() => {
    initSpeech();
  }, []);
  useEffect(() => {
    configureSpeech({ voiceURI: settings.voiceURI, volume: settings.volume });
    setChimeVolume(settings.volume);
  }, [settings.voiceURI, settings.volume]);
  useEffect(() => {
    document.documentElement.classList.toggle('calm', !!settings.reducedMotion);
  }, [settings.reducedMotion]);

  let screen;
  if (!created && route.name !== 'grownups') screen = <MakeTeacher />;
  else {
    switch (route.name) {
      case 'teacher': screen = <MakeTeacher />; break;
      case 'lesson': screen = <Lesson key={`${route.topicId}/${route.lesson}`} topicId={route.topicId} lesson={route.lesson} />; break;
      case 'homework': screen = <Homework topicId={route.topicId} />; break;
      case 'board': screen = <Board />; break;
      case 'library': screen = <Library topicId={route.topicId} />; break;
      case 'weeks': screen = <Weeks />; break;
      case 'grownups': screen = <GrownUps />; break;
      default: screen = <Hub />;
    }
  }

  return (
    <>
      <div className="fade" key={JSON.stringify(route)}>{screen}</div>
      {phone && created && ['hub', 'homework', 'board', 'library', 'weeks'].includes(route.name) && <PhoneNav current={route.name} />}
      <Rewards />
      {created && state.petArrived && <PetDialog />}
    </>
  );
}

function rewardText(r: Reward, stickerLabel: (id: string) => string): string {
  switch (r.type) {
    case 'sticker': return `A new sticker for your book: ${stickerLabel(r.id)}!`;
    case 'extra': return `Something new to wear: ${EXTRA_LABELS[r.id] ?? r.id}. Find it in “Make your teacher”.`;
    case 'decoration': return `Your classroom has a new ${DECORATION_LABELS[r.id]?.toLowerCase() ?? r.id}!`;
    case 'story': return 'This story is now in the class library.';
    case 'pet': return 'A class pet has arrived!';
  }
}

function Rewards() {
  const { state, dispatch, topics } = useStore();
  if (!state.rewards.length) return null;
  const label = (id: string) => topics.find((t) => t.sticker.id === id)?.sticker.label ?? id;
  const sticker = state.rewards.find((r) => r.type === 'sticker');
  const topic = sticker && topics.find((t) => t.sticker.id === sticker.id);
  return (
    <div className="toast" role="status">
      {topic && <Sticker label={topic.sticker.label} tint={topic.sticker.tint} ring={topic.sticker.ring} shape={topic.sticker.shape} size="sm" />}
      <ul>{state.rewards.map((r, i) => <li key={i}>{rewardText(r, label)}</li>)}</ul>
      <button type="button" className="btn btn--primary" onClick={() => dispatch({ type: 'clearRewards' })}>Lovely, thank you!</button>
    </div>
  );
}

function PetDialog() {
  const { dispatch } = useStore();
  const [name, setName] = useState('');
  const ok = name.trim() && isKindName(name.trim());
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="pet-title">
      <form className="panel modal__box" onSubmit={(e) => { e.preventDefault(); if (ok) dispatch({ type: 'namePet', name }); }}>
        <Icon name="pet" size={96} color="#7A4B2A" />
        <h2 id="pet-title" className="h-lg">A class pet has come to stay!</h2>
        <p>You have taught for six weeks. Thank you! What should the class call their new friend?</p>
        <label htmlFor="pet" className="sr-only">Pet name</label>
        <input id="pet" className="input" maxLength={NAME_MAX} value={name} autoComplete="off" onChange={(e) => setName(cleanName(e.target.value))} />
        <button type="submit" className="btn btn--primary btn--big" disabled={!ok}>Welcome to the class!</button>
      </form>
    </div>
  );
}
