import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { LessonId, Topic } from '../content/types';
import { TOPICS } from '../content/loader';
import { defaultSave, loadSave, writeSave, type Mark, type OwnHomework, type Pin, type SaveV1, type Teacher } from '../game/save';
import { addKindMoment, addPin, movePin, unpin } from '../game/progress';
import { completeLesson, recordVisit, type Reward } from '../game/unlocks';
import { mondayOf } from '../game/dates';
import { cleanName } from '../game/names';

interface State {
  save: SaveV1;
  rewards: Reward[]; // waiting to be shown gently
  petArrived: boolean;
}

type Action =
  | { type: 'setTeacher'; teacher: Teacher }
  | { type: 'finishLesson'; topic: Topic; lesson: LessonId }
  | { type: 'kind'; n?: number }
  | { type: 'pin'; pin: Pin }
  | { type: 'unpin'; id: string }
  | { type: 'movePin'; id: string; delta: -1 | 1 }
  | { type: 'mark'; key: string; topicId: string; mark: Mark }
  | { type: 'ownHomework'; topicId: string; work: OwnHomework }
  | { type: 'markOwn'; topicId: string; mark: Mark }
  | { type: 'namePet'; name: string }
  | { type: 'settings'; settings: Partial<SaveV1['settings']> }
  | { type: 'clearRewards' }
  | { type: 'reset' };

const week = () => mondayOf(new Date());

function reducer(state: State, a: Action): State {
  const s = state.save;
  switch (a.type) {
    case 'setTeacher': {
      const next = { ...s, created: true, teacher: { ...a.teacher, name: cleanName(a.teacher.name).trim() } };
      return { ...state, save: recordVisit(next, week()).save };
    }
    case 'finishLesson': {
      const r = completeLesson(s, a.topic, a.lesson, new Date());
      return { ...state, save: r.save, rewards: [...state.rewards, ...r.rewards] };
    }
    case 'kind':
      return { ...state, save: addKindMoment(s, week(), a.n ?? 1) };
    case 'pin':
      return { ...state, save: addPin(s, a.pin) };
    case 'unpin':
      return { ...state, save: unpin(s, a.id) };
    case 'movePin':
      return { ...state, save: movePin(s, a.id, a.delta) };
    case 'mark': {
      const p = s.progress[a.topicId] ?? { lessonsDone: [], homeworkMarked: [] };
      const homeworkMarked = p.homeworkMarked.includes(a.key) ? p.homeworkMarked : [...p.homeworkMarked, a.key];
      return {
        ...state,
        save: { ...s, marks: { ...s.marks, [a.key]: a.mark }, progress: { ...s.progress, [a.topicId]: { ...p, homeworkMarked } } },
      };
    }
    case 'ownHomework':
      return { ...state, save: { ...s, ownHomework: { ...s.ownHomework, [a.topicId]: a.work } } };
    case 'markOwn': {
      const w = s.ownHomework[a.topicId];
      if (!w) return state;
      return { ...state, save: { ...s, ownHomework: { ...s.ownHomework, [a.topicId]: { ...w, mark: a.mark } } } };
    }
    case 'namePet':
      return { ...state, petArrived: false, save: { ...s, pet: { name: cleanName(a.name).trim() } } };
    case 'settings':
      return { ...state, save: { ...s, settings: { ...s.settings, ...a.settings } } };
    case 'clearRewards':
      return { ...state, rewards: [] };
    case 'reset':
      return { save: defaultSave(), rewards: [], petArrived: false };
  }
}

function init(): State {
  const loaded = loadSave();
  const r = loaded.created ? recordVisit(loaded, week()) : { save: loaded, petArrived: false };
  return { save: r.save, rewards: [], petArrived: r.petArrived || (r.save.weeksPlayed.length >= 6 && !r.save.pet) };
}

interface Ctx {
  state: State;
  dispatch: (a: Action) => void;
  topics: Topic[];
}
const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, init);
  useEffect(() => { writeSave(state.save); }, [state.save]);
  const value = useMemo(() => ({ state, dispatch, topics: TOPICS }), [state]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Ctx {
  const c = useContext(StoreContext);
  if (!c) throw new Error('useStore outside StoreProvider');
  return c;
}
