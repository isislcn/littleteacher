import { useState } from 'react';
import { Avatar } from '../components/Avatar';
import { Blackboard } from '../components/Blackboard';
import { SpeakButton } from '../components/SpeakButton';
import { Icon } from '../components/Icon';
import { HAIRS, HAIR_STYLES, SKINS, type Teacher } from '../game/save';
import { cleanName, isKindName, NAME_MAX } from '../game/names';
import { EXTRA_LABELS } from '../game/progress';
import { useStore } from '../state/store';
import { teacherTitle } from '../state/derived';
import { go } from '../router';
import { usePhone } from '../state/usePhone';
import { Pager } from '../components/Pager';
import { chime } from '../audio/chime';

const SKIN_NAMES = ['Light', 'Light warm', 'Medium', 'Tan', 'Brown', 'Dark brown'];
const HAIR_NAMES = ['Black', 'Dark brown', 'Brown', 'Golden', 'Red', 'Grey'];

export function MakeTeacher() {
  const { state, dispatch } = useStore();
  const [t, setT] = useState<Teacher>(state.save.teacher);
  const first = !state.save.created;
  const phone = usePhone();
  const [step, setStep] = useState(0);
  const trimmed = t.name.trim();
  const kind = isKindName(trimmed);
  const shownName = kind ? trimmed : '';
  const set = (patch: Partial<Teacher>) => setT({ ...t, ...patch });
  const toggleExtra = (x: string) => set({ extras: t.extras.includes(x) ? t.extras.filter((e) => e !== x) : [...t.extras, x] });

  const nameField = (
        <div className="field">
          <label htmlFor="tname" className="h-md">What should your class call you?</label>
          <input
            id="tname"
            className="input"
            value={t.name}
            maxLength={NAME_MAX}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="A first name or nickname"
            onChange={(e) => set({ name: cleanName(e.target.value) })}
          />
          <div className="small muted">
            {kind ? 'A first name or a fun nickname is perfect. No last names needed.' : 'Hmm, let’s pick a different name for the classroom.'}
          </div>
        </div>
  );
  const skinField = (
        <fieldset className="field">
          <legend className="h-md">Skin</legend>
          <div className="swatches">
            {SKINS.map((c, i) => (
              <button key={c} type="button" className={`swatch ${t.skin === c ? 'is-on' : ''}`} style={{ background: c }} aria-label={`${SKIN_NAMES[i]} skin`} aria-pressed={t.skin === c} onClick={() => set({ skin: c })} />
            ))}
          </div>
        </fieldset>
  );
  const styleField = (
        <fieldset className="field">
          <legend className="h-md">Hair style</legend>
          <div className="chips">
            {HAIR_STYLES.map((h) => (
              <button key={h.id} type="button" className={`chip ${t.style === h.id ? 'is-on' : ''}`} aria-pressed={t.style === h.id} onClick={() => set({ style: h.id })}>{h.label}</button>
            ))}
          </div>
        </fieldset>
  );
  const hairField = (
        <fieldset className="field">
          <legend className="h-md">Hair colour</legend>
          <div className="swatches">
            {HAIRS.map((c, i) => (
              <button key={c} type="button" className={`swatch ${t.hair === c ? 'is-on' : ''}`} style={{ background: c }} aria-label={`${HAIR_NAMES[i]} hair`} aria-pressed={t.hair === c} onClick={() => set({ hair: c })} />
            ))}
          </div>
        </fieldset>
  );
  const extrasField = (
        <fieldset className="field">
          <legend className="h-md">Extras</legend>
          <div className="chips">
            <button type="button" className={`chip ${t.glasses ? 'is-on' : ''}`} aria-pressed={t.glasses} onClick={() => set({ glasses: !t.glasses })}>Glasses</button>
            {Object.entries(EXTRA_LABELS).map(([id, label]) =>
              state.save.unlockedExtras.includes(id) ? (
                <button key={id} type="button" className={`chip ${t.extras.includes(id) ? 'is-on' : ''}`} aria-pressed={t.extras.includes(id)} onClick={() => toggleExtra(id)}>{label}</button>
              ) : (
                <span key={id} className="chip is-locked"><Icon name="lock" size={18} /> {label} — finish a holiday week</span>
              ),
            )}
          </div>
        </fieldset>
  );

  const save = () => {
    if (!kind) return;
    dispatch({ type: 'setTeacher', teacher: { ...t, name: shownName } });
    chime();
    go();
  };

  if (phone) {
    const steps = [nameField, skinField, styleField, hairField, extrasField];
    const last = step === steps.length - 1;
    return (
      <main className="screen make-teacher make-teacher--phone">
        <h1 className="h-lg board-green">Make your teacher</h1>
        <Blackboard ledge={false} className="blackboard--slim">
          <div className="make-teacher__stage">
            <Avatar look={t} size={130} glassesColor="#F3F0E6" mood="happy" label="Your teacher" />
            <div className="nameplate nameplate--sm">{teacherTitle(shownName)}</div>
          </div>
        </Blackboard>
        <div className="make-teacher__step">{steps[step]}</div>
        <Pager
          step={step}
          total={steps.length}
          onBack={step > 0 ? () => setStep(step - 1) : undefined}
          onNext={last ? save : () => setStep(step + 1)}
          nextDisabled={!kind}
          nextLabel={last ? (first ? 'Let’s go!' : 'Save') : 'Next'}
        />
      </main>
    );
  }

  return (
    <main className="screen make-teacher">
      <section className="make-teacher__preview">
        <h1 className="h-xl">Make your teacher</h1>
        <p className="muted">This is you! Your class will see this face every day.</p>
        <Blackboard ledge={false}>
          <div className="make-teacher__stage">
            <Avatar look={t} size={280} glassesColor="#F3F0E6" mood="happy" label="Your teacher" />
            <div className="nameplate">{teacherTitle(shownName)}</div>
          </div>
        </Blackboard>
      </section>

      <section className="make-teacher__controls">
        {nameField}
        {skinField}
        {styleField}
        {hairField}
        {extrasField}

        <div className="make-teacher__go">
          <button type="button" className="btn btn--primary btn--big" onClick={save} disabled={!kind}>
            {first ? 'Go to my classroom' : 'Save and go back'}
          </button>
          <SpeakButton text={`Hello! I am ${teacherTitle(shownName)}.`} label="Hear my name" />
          <span className="small muted">You can change this any time.</span>
        </div>
      </section>
    </main>
  );
}
