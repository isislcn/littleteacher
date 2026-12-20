import { useEffect, useMemo, useState } from 'react';
import { MarkTools } from '../components/MarkTools';
import { TopBar } from '../components/TopBar';
import { configureSpeech, englishVoices, speak, speechAvailable } from '../audio/speech';
import { setChimeVolume, chime } from '../audio/chime';
import { clearBlobs, getBlob } from '../storage/idb';
import { SAVE_KEY } from '../game/save';
import { useStore } from '../state/store';
import { go } from '../router';
import { usePhone } from '../state/usePhone';

const NUMS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
let unlockedThisVisit = false;

/** A grown-up gate: a sum written in words, which early readers can't easily solve. */
function Gate({ onOpen }: { onOpen: () => void }) {
  const q = useMemo(() => {
    const a = 12 + Math.floor(Math.random() * 8);
    const b = 3 + Math.floor(Math.random() * 6);
    return { text: `${NUMS[a]} times ${NUMS[b]}`, answer: a * b };
  }, []);
  const [val, setVal] = useState('');
  const [miss, setMiss] = useState(false);
  return (
    <main className="screen">
      <TopBar title="For grown-ups" />
      <form
        className="panel gate"
        onSubmit={(e) => {
          e.preventDefault();
          if (Number(val) === q.answer) {
            unlockedThisVisit = true;
            onOpen();
          } else {
            setMiss(true);
            setVal('');
          }
        }}
      >
        <p>This part is for grown-ups. Please answer to continue.</p>
        <label htmlFor="gate" className="h-md">What is {q.text}?</label>
        <input id="gate" className="input" inputMode="numeric" autoComplete="off" value={val} onChange={(e) => setVal(e.target.value.replace(/\D/g, ''))} />
        {miss && <p className="small muted">Not quite. Please try again.</p>}
        <div className="row">
          <button type="submit" className="btn btn--primary">Continue</button>
          <a className="btn btn--outline" href="#/">Back to class</a>
        </div>
      </form>
    </main>
  );
}

export function GrownUps() {
  const [open, setOpen] = useState(unlockedThisVisit);
  if (!open) return <Gate onOpen={() => setOpen(true)} />;
  return <GrownUpArea />;
}

function GrownUpArea() {
  const { state, dispatch, topics } = useStore();
  const { save } = state;
  const [voices, setVoices] = useState(englishVoices());
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVoices(englishVoices()), 400);
    return () => clearTimeout(t);
  }, []);
  const own = topics.filter((t) => save.ownHomework[t.id]);
  const set = (s: Partial<typeof save.settings>) => {
    dispatch({ type: 'settings', settings: s });
    configureSpeech({ voiceURI: s.voiceURI ?? save.settings.voiceURI, volume: s.volume ?? save.settings.volume });
    if (s.volume !== undefined) setChimeVolume(s.volume);
  };

  const phone = usePhone();
  const [tab, setTab] = useState(0);
  const show = (n: number) => !phone || tab === n;
  return (
    <main className="screen grownups">
      <TopBar title="For grown-ups" />
      {phone && (
        <div className="tabs" role="tablist">
          {['Homework', 'Sound', 'Privacy', 'Reset'].map((t, n) => (
            <button key={t} type="button" role="tab" aria-selected={tab === n} className={`chip ${tab === n ? 'is-on' : ''}`} onClick={() => setTab(n)}>{t}</button>
          ))}
        </div>
      )}

      {show(0) && <section className="panel">
        <h2 className="h-md">Your child’s homework</h2>
        {own.length === 0 ? (
          <p className="muted">Nothing handed in yet. Homework is optional, one small task each week.</p>
        ) : (
          own.map((t) => <OwnMark key={t.id} topicId={t.id} title={t.title} prompt={t.homework.childPrompt.prompt} />)
        )}
      </section>}

      {show(1) && <section className="panel">
        <h2 className="h-md">Sound</h2>
        {speechAvailable() ? (
          <div className="field">
            <label htmlFor="voice">Reading voice</label>
            <select id="voice" className="input" value={save.settings.voiceURI ?? ''} onChange={(e) => set({ voiceURI: e.target.value || undefined })}>
              <option value="">Automatic (British English if available)</option>
              {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang}){v.localService ? '' : ' · online voice'}</option>)}
            </select>
            <p className="small muted">“Online voice” means the device’s browser may use its maker’s speech service. On-device voices are best for privacy.</p>
          </div>
        ) : (
          <p className="muted">This browser can’t read aloud. Try a recent Safari, Chrome or Edge.</p>
        )}
        <div className="field">
          <label htmlFor="vol">Volume</label>
          <input id="vol" type="range" min={0} max={1} step={0.1} value={save.settings.volume} onChange={(e) => set({ volume: Number(e.target.value) })} />
        </div>
        <div className="row">
          <button type="button" className="btn btn--outline" onClick={() => { speak('Hello, class! Thank you for listening so nicely.'); }}>Test the voice</button>
          <button type="button" className="btn btn--outline" onClick={() => chime()}>Test the chime</button>
        </div>
        <label className="check">
          <input type="checkbox" checked={!!save.settings.reducedMotion} onChange={(e) => set({ reducedMotion: e.target.checked })} />
          Turn off all movement
        </label>
      </section>}

      {show(2) && <section className="panel">
        <h2 className="h-md">Privacy</h2>
        <ul className="plain">
          <li>No accounts, ads, analytics or trackers. The game makes no requests to other websites.</li>
          <li>Progress, names and homework are saved only in this browser on this device.</li>
          <li>The game never uses the camera or microphone.</li>
          <li>Your child is asked for a first name or nickname only; numbers and symbols can’t be typed in.</li>
        </ul>
        <p className="small muted">Weeks played: {save.weeksPlayed.length} · Topic stickers: {save.stickers.length} · Pins: {save.pins.length}</p>
      </section>}

      {show(3) && <section className="panel panel--warn">
        <h2 className="h-md">Start again</h2>
        <p>This removes the teacher, stickers, pins and homework from this device.</p>
        {!confirmReset ? (
          <button type="button" className="btn btn--outline" onClick={() => setConfirmReset(true)}>Start again…</button>
        ) : (
          <div className="row">
            <button
              type="button"
              className="btn btn--danger"
              onClick={async () => {
                localStorage.removeItem(SAVE_KEY);
                await clearBlobs();
                dispatch({ type: 'reset' });
                go('teacher');
              }}
            >
              Yes, remove everything
            </button>
            <button type="button" className="btn btn--outline" onClick={() => setConfirmReset(false)}>Keep it</button>
          </div>
        )}
      </section>}
    </main>
  );
}

function OwnMark({ topicId, title, prompt }: { topicId: string; title: string; prompt: string }) {
  const { state, dispatch } = useStore();
  const work = state.save.ownHomework[topicId];
  const [img, setImg] = useState<string>();
  const [justMarked, setJustMarked] = useState(false);
  const phone = usePhone();
  useEffect(() => {
    let url: string | undefined;
    if (work.drawingKey) getBlob(work.drawingKey).then((b) => { if (b) { url = URL.createObjectURL(b); setImg(url); } }).catch(() => undefined);
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [work.drawingKey]);

  return (
    <article className="own">
      <h3 className="h-sm">{title}</h3>
      <p className="small muted">{prompt}</p>
      {work.text && <p className="handwriting own__text">{work.text}</p>}
      {img && <img className="own__img" src={img} alt="Your child’s drawing" />}
      {work.done && !work.text && !img && <p>Said aloud to a grown-up.</p>}
      {justMarked ? (
        <p className="saved">Marked. Your child will see it in their homework tray.</p>
      ) : (
        <MarkTools
          stepped={phone}
          initial={work.mark}
          starOptions={['You worked so hard on this.', 'I love your ideas!', 'Great spelling!', 'Beautiful neat work.', 'You used new words from this week.']}
          wishOptions={['Next time, add one more sentence.', 'Next time, try a capital letter at the start.', 'Next time, read it aloud to check.', 'Next time, add a colour or a label.']}
          giveLabel={work.mark ? 'Update the marking' : 'Give it back'}
          onGive={(m) => { dispatch({ type: 'markOwn', topicId, mark: m }); setJustMarked(true); }}
        />
      )}
    </article>
  );
}
