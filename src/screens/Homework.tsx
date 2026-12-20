import { useEffect, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { DrawPad } from '../components/DrawPad';
import { Icon } from '../components/Icon';
import { MarkTools } from '../components/MarkTools';
import { SpeakButton } from '../components/SpeakButton';
import { StudentFace } from '../components/StudentFace';
import { TopBar } from '../components/TopBar';
import { studentById } from '../content/loader';
import type { StudentWork, Topic } from '../content/types';
import type { Mark } from '../game/save';
import { chime } from '../audio/chime';
import { speak } from '../audio/speech';
import { getBlob, putBlob } from '../storage/idb';
import { useToday } from '../state/derived';
import { useStore } from '../state/store';
import { usePhone } from '../state/usePhone';

type Sel = { kind: 'student'; topic: Topic; index: number } | { kind: 'mine'; topic: Topic };
const TASK: Record<StudentWork['type'], string> = { write: 'Writing', draw: 'Drawing', wordHunt: 'Word hunt' };
const TINT: Record<StudentWork['type'], string> = { write: '#FFFDF6', draw: '#E6F0F6', wordHunt: '#E3EEDF' };

export function correctedLines(w: StudentWork): string[] {
  const fixes = w.fixes ?? [];
  if (w.type === 'wordHunt') return w.lines.filter((l) => !fixes.some((f) => f.wrong === l));
  return w.lines.map((l) => fixes.reduce((acc, f) => acc.split(f.wrong).join(f.right), l));
}

export function Homework({ topicId }: { topicId?: string }) {
  const { state, topics } = useStore();
  const { current, playable } = useToday();
  const list = topics.filter(playable).sort((a, b) => (a.id === current?.id ? -1 : b.id === current?.id ? 1 : b.weekOf.localeCompare(a.weekOf)));
  const focus = topics.find((t) => t.id === topicId) ?? current;
  const firstOpen = (t?: Topic): Sel | null => {
    if (!t) return null;
    const i = t.homework.studentWork.findIndex((_, k) => !state.save.marks[`${t.id}:${k}`]);
    return i >= 0 ? { kind: 'student', topic: t, index: i } : { kind: 'mine', topic: t };
  };
  const [sel, setSel] = useState<Sel | null>(() => firstOpen(focus));
  const items: Sel[] = list.flatMap((t) => [...t.homework.studentWork.map((_, i) => ({ kind: 'student' as const, topic: t, index: i })), { kind: 'mine' as const, topic: t }]);
  const waiting = items.filter((it) => (it.kind === 'student' ? !state.save.marks[`${it.topic.id}:${it.index}`] : !state.save.ownHomework[it.topic.id])).length;
  const phone = usePhone();
  const [opened, setOpened] = useState(false);
  const [weekIdx, setWeekIdx] = useState(() => Math.max(0, list.findIndex((t) => t.id === focus?.id)));
  const same = (a: Sel | null, b: Sel) => !!a && a.kind === b.kind && a.topic.id === b.topic.id && (a.kind === 'mine' || a.index === (b as { index: number }).index);

  if (phone) {
    if (opened && sel) {
      return (
        <main className="screen homework homework--phone">
          <TopBar title={sel.kind === 'mine' ? 'My homework' : studentById(sel.topic.homework.studentWork[sel.index].student)?.name ?? 'Homework'} backLabel="All homework" onBack={() => setOpened(false)} />
          <div className="homework__phone-body">
            {sel.kind === 'student' ? <MarkStudent key={`${sel.topic.id}:${sel.index}`} topic={sel.topic} index={sel.index} phone onDone={() => setOpened(false)} /> : <MyHomework key={sel.topic.id} topic={sel.topic} />}
          </div>
        </main>
      );
    }
    const t = list[Math.min(weekIdx, list.length - 1)];
    return (
      <main className="screen homework homework--phone">
        <TopBar title="Homework tray" right={<span className="small muted">{waiting ? `${waiting} to look at` : 'All done!'}</span>} />
        {t && (
          <>
            <div className="week-switch">
              <button type="button" className="icon-btn" aria-label="Newer week" disabled={weekIdx === 0} onClick={() => setWeekIdx(weekIdx - 1)}><Icon name="back" size={20} /></button>
              <span className="h-sm">{t.title}</span>
              <button type="button" className="icon-btn" aria-label="Older week" disabled={weekIdx >= list.length - 1} onClick={() => setWeekIdx(weekIdx + 1)}><Icon name="next" size={20} /></button>
            </div>
            <div className="tray tray--phone">
              {[...t.homework.studentWork.map((_, i) => ({ kind: 'student' as const, topic: t, index: i })), { kind: 'mine' as const, topic: t }].map((it) => {
                const w = it.kind === 'student' ? t.homework.studentWork[it.index] : null;
                const s = w ? studentById(w.student) : undefined;
                const status = w
                  ? state.save.marks[`${t.id}:${(it as { index: number }).index}`] ? 'Marked — thank you!' : TASK[w.type]
                  : state.save.ownHomework[t.id] ? (state.save.ownHomework[t.id].mark ? 'Marked by a grown-up' : 'Handed in') : 'Optional';
                return (
                  <button key={w ? (it as { index: number }).index : 'mine'} type="button" className="tray__item" onClick={() => { setSel(it); setOpened(true); }}>
                    {s ? <StudentFace student={s} size={44} /> : <Avatar look={state.save.teacher} size={44} />}
                    <span><b>{s ? s.name : 'My homework'}</b><br /><span className="small muted">{status}</span></span>
                    <Icon name="next" size={20} />
                  </button>
                );
              })}
            </div>
          </>
        )}
      </main>
    );
  }

  return (
    <main className="screen homework">
      <TopBar title="Homework tray" right={<span className="muted">{waiting ? `${waiting} to look at · no rush` : 'All done · thank you!'}</span>} />
      <div className="homework__body">
        <nav className="tray" aria-label="Homework to mark">
          {list.map((t) => (
            <div key={t.id} className="tray__group">
              <div className="small muted tray__week">{t.title}</div>
              {t.homework.studentWork.map((w, i) => {
                const s = studentById(w.student);
                const it: Sel = { kind: 'student', topic: t, index: i };
                const marked = !!state.save.marks[`${t.id}:${i}`];
                return (
                  <button key={i} type="button" className={`tray__item ${same(sel, it) ? 'is-on' : ''}`} aria-current={same(sel, it)} onClick={() => setSel(it)}>
                    {s && <StudentFace student={s} size={40} />}
                    <span><b>{s?.name}</b><br /><span className="small muted">{marked ? 'Marked — thank you!' : TASK[w.type]}</span></span>
                    {marked && <Icon name="check" size={18} color="#3E7A3B" />}
                  </button>
                );
              })}
              <button type="button" className={`tray__item tray__item--mine ${same(sel, { kind: 'mine', topic: t }) ? 'is-on' : ''}`} onClick={() => setSel({ kind: 'mine', topic: t })}>
                <Avatar look={state.save.teacher} size={40} />
                <span><b>My homework</b><br /><span className="small muted">{state.save.ownHomework[t.id] ? (state.save.ownHomework[t.id].mark ? 'Marked by a grown-up' : 'Handed in') : 'Optional'}</span></span>
              </button>
            </div>
          ))}
        </nav>
        {sel?.kind === 'student' && <MarkStudent key={`${sel.topic.id}:${sel.index}`} topic={sel.topic} index={sel.index} />}
        {sel?.kind === 'mine' && <MyHomework key={sel.topic.id} topic={sel.topic} />}
      </div>
    </main>
  );
}

function MarkStudent({ topic, index, phone, onDone }: { topic: Topic; index: number; phone?: boolean; onDone?: () => void }) {
  const [marking, setMarking] = useState(false);
  const { state, dispatch } = useStore();
  const w = topic.homework.studentWork[index];
  const s = studentById(w.student);
  const key = `${topic.id}:${index}`;
  const mark = state.save.marks[key];
  const [open, setOpen] = useState<string[]>([]);
  const [given, setGiven] = useState(false);
  const pinId = `hw-${key}`;
  const pinned = state.save.pins.some((p) => p.id === pinId);
  const fixes = w.fixes ?? [];
  const name = s?.name ?? 'your student';

  const renderLine = (line: string) => {
    const fix = fixes.find((f) => line.split(/[^\p{L}]+/u).includes(f.wrong));
    if (!fix) return line;
    const [before, ...rest] = line.split(fix.wrong);
    return (
      <>
        {before}
        <button type="button" className="oops" aria-expanded={open.includes(fix.wrong)} onClick={() => { setOpen((o) => (o.includes(fix.wrong) ? o : [...o, fix.wrong])); speak(fix.right); }}>
          {fix.wrong}
        </button>
        {rest.join(fix.wrong)}
      </>
    );
  };

  const words = correctedLines(w).join(' ').match(/\p{L}{4,}/gu) ?? [];
  const favourite = words.sort((a, b) => b.length - a.length)[0];
  const starOptions = [
    ...(favourite ? [`I love the word “${favourite}”.`] : []),
    w.type === 'wordHunt' ? 'You found lots of words!' : w.type === 'draw' ? 'Your picture is so colourful!' : 'Your sentences make sense.',
    'You tried really hard.',
    'I enjoyed reading this!',
  ];
  const wishOptions = [...fixes.filter((f) => !f.right.startsWith('(')).map((f) => `Next time, try “${f.right}”.`), ...(w.type === 'wordHunt' ? ['Next time, say each word out loud.'] : ['Next time, add one more sentence.'])];

  const paper = (
      <article className={`paper ${w.type === 'write' ? 'paper--lined' : ''}`} style={{ background: TINT[w.type] }}>
        <div className="paper__head">
          {s && <StudentFace student={s} size={44} mood={mark ? 'proud' : 'happy'} />}
          <span>{name} · {topic.title} · {TASK[w.type]}</span>
          <SpeakButton text={w.lines.join(' ')} small label="Hear it" voice={s?.voice} />
        </div>
        {w.type === 'wordHunt' ? (
          <ul className="paper__hunt">{w.lines.map((l, i) => <li key={i}>{renderLine(l)}</li>)}</ul>
        ) : (
          <div className="paper__lines">{w.lines.map((l, i) => <div key={i}>{renderLine(l)}</div>)}</div>
        )}
        {fixes.length > 0 && <p className="small muted">Tap the underlined words to see a kind fix.</p>}
        <div className="paper__fixes" aria-live="polite">
          {fixes.filter((f) => open.includes(f.wrong)).map((f) => (
            <div key={f.wrong} className="fix">{f.wrong} → <b>{f.right}</b> · {f.tip}</div>
          ))}
        </div>
        {mark && (
          <div className="paper__stickers">
            {mark.stickers.map((st) => <span key={st} className="stamp">{st}!</span>)}
          </div>
        )}
      </article>
  );
  const pinBtn = (
    <button
            type="button"
            className="btn btn--outline btn--big"
            disabled={pinned}
            onClick={() =>
              dispatch({
                type: 'pin',
                pin: { id: pinId, kind: w.type === 'draw' ? 'drawing' : w.type === 'wordHunt' ? 'wordHunt' : 'homework', text: correctedLines(w).slice(0, 2).join(w.type === 'wordHunt' ? ', ' : ' '), by: name, tint: TINT[w.type], createdAt: new Date().toISOString() },
              })
            }
          >
            {pinned ? 'Pinned on the notice board' : 'Pin to the notice board'}
          </button>
  );
  const give = (m: Mark) => {
              dispatch({ type: 'mark', key, topicId: topic.id, mark: m });
              dispatch({ type: 'kind' });
              chime();
              setGiven(true);
  };

  if (phone) {
    if (marking && !mark && !given) {
      return (
        <section className="homework__step">
          <MarkTools stepped starOptions={starOptions} wishOptions={wishOptions} giveLabel={`Give back to ${name}`} onGive={give} onCancel={() => setMarking(false)} />
        </section>
      );
    }
    if (given && mark) {
      return (
        <section className="homework__step panel given">
          {s && <StudentFace student={s} size={110} mood="proud" />}
          <p className="h-md board-green" aria-live="polite">{name} is so happy!</p>
          <p>“Thank you, Teacher!” <SpeakButton text="Thank you, Teacher!" small label="" voice={s?.voice} /></p>
          <div className="paper__stickers">{mark.stickers.map((st) => <span key={st} className="stamp">{st}!</span>)}</div>
          <div className="row">{pinBtn}<button type="button" className="btn btn--outline" onClick={onDone}>All homework</button></div>
        </section>
      );
    }
    return (
      <section className="homework__step">
        {paper}
        {!mark ? (
          <button type="button" className="btn btn--primary btn--big" onClick={() => setMarking(true)}>Mark it kindly</button>
        ) : (
          <div className="row">{pinBtn}<button type="button" className="btn btn--outline" onClick={onDone}>All homework</button></div>
        )}
      </section>
    );
  }

  return (
    <section className="homework__main">
      {paper}

      <aside className="homework__tools">
        {mark && !given ? (
          <div className="panel">
            <h2 className="h-sm">You marked this. Thank you!</h2>
            {mark.stars.map((x) => <p key={x}>★ {x}</p>)}
            {mark.wish && <p className="muted">Wish: {mark.wish}</p>}
          </div>
        ) : given ? (
          <div className="panel" aria-live="polite">
            <h2 className="h-md board-green">{name} is so happy!</h2>
            <p>“Thank you, Teacher!”</p>
          </div>
        ) : (
          <MarkTools
            starOptions={starOptions}
            wishOptions={wishOptions}
            giveLabel={`Give back to ${name}`}
            onGive={give}
          />
        )}
        {mark && pinBtn}
      </aside>
    </section>
  );
}

function MyHomework({ topic }: { topic: Topic }) {
  const { state, dispatch } = useStore();
  const prompt = topic.homework.childPrompt;
  const mine = state.save.ownHomework[topic.id];
  const [text, setText] = useState(mine?.text ?? '');
  const [drawing, setDrawing] = useState<Blob | undefined>();
  const [saved, setSaved] = useState(false);
  const drawingKey = `draw-${topic.id}`;
  const pinId = `mine-${topic.id}`;
  const pinned = state.save.pins.some((p) => p.id === pinId);

  useEffect(() => {
    if (mine?.drawingKey) getBlob(mine.drawingKey).then(setDrawing).catch(() => undefined);
  }, [mine?.drawingKey]);

  const hand = (patch: Partial<NonNullable<typeof mine>>) => {
    dispatch({ type: 'ownHomework', topicId: topic.id, work: { type: prompt.type, submittedAt: new Date().toISOString(), ...(mine?.mark ? { mark: mine.mark } : {}), ...patch } });
    chime();
    setSaved(true);
  };

  return (
    <section className="homework__main homework__main--mine">
      <div className="panel">
        <h2 className="h-md">My homework · {topic.title}</h2>
        <p className="prompt">{prompt.prompt} <SpeakButton text={prompt.prompt} small /></p>
        <p className="small muted">This is just for you. It stays on this device. Please don’t write your last name, address or school.</p>

        {prompt.type === 'write' && (
          <>
            <label htmlFor="mine" className="sr-only">My writing</label>
            <textarea id="mine" className="input paper--lined handwriting" rows={6} maxLength={600} value={text} onChange={(e) => { setText(e.target.value); setSaved(false); }} />
            <div className="row">
              <button type="button" className="btn btn--primary" disabled={!text.trim()} onClick={() => hand({ text: text.trim() })}>Hand it in</button>
              {text.trim() && <SpeakButton text={text} label="Read it to me" />}
            </div>
          </>
        )}
        {prompt.type === 'draw' && (
          <DrawPad
            initial={drawing}
            onSave={(b) => {
              putBlob(drawingKey, b).then(() => hand({ drawingKey })).catch(() => hand({ done: true }));
            }}
          />
        )}
        {prompt.type === 'record' && (
          <div className="row">
            <p>Say your answer out loud to a grown-up. Then tap the button.</p>
            <button type="button" className="btn btn--primary" onClick={() => hand({ done: true })}>I said it to a grown-up</button>
          </div>
        )}
        {(saved || mine) && <p className="saved" role="status"><Icon name="check" size={18} /> Handed in. A grown-up can mark it in the grown-up area.</p>}
        {mine && (
          <button
            type="button"
            className="btn btn--outline"
            disabled={pinned}
            onClick={() => dispatch({ type: 'pin', pin: { id: pinId, kind: 'mine', text: mine.text ? mine.text.slice(0, 120) : `My ${prompt.type === 'draw' ? 'drawing' : 'homework'} for “${topic.title}”`, by: 'Me', tint: '#FFF1CC', createdAt: new Date().toISOString() } })}
          >
            {pinned ? 'Pinned on the notice board' : 'Pin to the notice board'}
          </button>
        )}
      </div>
      {mine?.mark && (
        <aside className="panel">
          <h2 className="h-sm">A grown-up marked it!</h2>
          <div className="paper__stickers">{mine.mark.stickers.map((s) => <span key={s} className="stamp">{s}!</span>)}</div>
          {mine.mark.stars.map((x) => <p key={x}>★ {x}</p>)}
          {mine.mark.wish && <p className="muted">Wish: {mine.mark.wish}</p>}
          <SpeakButton text={[...mine.mark.stickers, ...mine.mark.stars, mine.mark.wish].join('. ')} />
        </aside>
      )}
    </section>
  );
}
