import { Icon } from '../components/Icon';
import { PinnedNote } from '../components/PinnedNote';
import { SpeakButton } from '../components/SpeakButton';
import { Sticker } from '../components/Sticker';
import { TopBar } from '../components/TopBar';
import { DECORATIONS, DECORATION_LABELS, PET_WEEK, STICKERS_PER_DECORATION } from '../game/progress';
import { useToday } from '../state/derived';
import { useStore } from '../state/store';
import { usePhone } from '../state/usePhone';
import { Pager } from '../components/Pager';
import { useState } from 'react';

const BOOK_SLOTS = 12;

export function Board() {
  const { state, dispatch, topics } = useStore();
  const { save } = state;
  const { playable } = useToday();
  const visible = save.pins.filter((p) => !p.archived);
  const archived = save.pins.filter((p) => p.archived);
  const got = topics.filter((t) => save.stickers.includes(t.sticker.id));
  const notYet = topics.filter((t) => !save.stickers.includes(t.sticker.id));
  const empty = Math.max(0, BOOK_SLOTS - topics.length);
  const nextDecor = DECORATIONS[save.decorations.length];
  const phone = usePhone();
  const [tab, setTab] = useState<'board' | 'stickers' | 'room'>('board');
  const [page, setPage] = useState(0);
  const [openPin, setOpenPin] = useState<string | null>(null);
  const toNext = STICKERS_PER_DECORATION - (save.stickers.length % STICKERS_PER_DECORATION);

  const book = (
          <section className="panel" aria-labelledby="book">
              <div className="row row--between">
                <h2 id="book" className="h-md">My sticker book</h2>
                <span className="small muted">{got.length} of {Math.max(BOOK_SLOTS, topics.length)}</span>
              </div>
              <div className="sticker-grid">
                {got.map((t) => <Sticker key={t.id} label={t.sticker.label} tint={t.sticker.tint} ring={t.sticker.ring} shape={t.sticker.shape} />)}
                {notYet.map((t) => <Sticker key={t.id} label={playable(t) ? t.sticker.label : 'Soon'} shape={t.sticker.shape} locked />)}
                {Array.from({ length: empty }, (_, i) => <Sticker key={`e${i}`} label="Later" locked />)}
              </div>
              <p className="small muted">Stickers come from teaching all five lessons of a week. There’s nothing to lose and no one to beat.</p>
            </section>
  );
  const room = (
          <section className="panel panel--soft">
              <h2 className="h-sm">New for the classroom</h2>
              <ul className="decor">
                {save.decorations.map((d) => (
                  <li key={d} className="decor__item"><Icon name={d} size={40} color="#3E7A3B" /><span>{DECORATION_LABELS[d]}</span></li>
                ))}
                {nextDecor && (
                  <li className="decor__item is-locked"><Icon name="lock" size={40} color="#6B665C" /><span>{toNext} more {toNext === 1 ? 'sticker' : 'stickers'}</span></li>
                )}
                <li className={`decor__item ${save.pet ? '' : 'is-locked'}`}>
                  <Icon name={save.pet ? 'pet' : 'lock'} size={40} color={save.pet ? '#7A4B2A' : '#6B665C'} />
                  <span>{save.pet ? save.pet.name : `Class pet · week ${Math.min(save.weeksPlayed.length, PET_WEEK)} of ${PET_WEEK}`}</span>
                </li>
              </ul>
            </section>
  );
  const tools = (p: (typeof visible)[number], i: number, after?: () => void) => (
    <div className="note__tools">
      <SpeakButton text={p.text} small label="" />
      <button type="button" className="icon-btn" aria-label="Move earlier" disabled={i === 0} onClick={() => dispatch({ type: 'movePin', id: p.id, delta: -1 })}><Icon name="back" size={18} /></button>
      <button type="button" className="icon-btn" aria-label="Move later" disabled={i === visible.length - 1} onClick={() => dispatch({ type: 'movePin', id: p.id, delta: 1 })}><Icon name="next" size={18} /></button>
      <button type="button" className="icon-btn" aria-label="Take it down" onClick={() => { dispatch({ type: 'unpin', id: p.id }); after?.(); }}><Icon name="undo" size={18} /></button>
    </div>
  );

  if (phone) {
    const PER = 4;
    const pages = Math.max(1, Math.ceil(visible.length / PER));
    const pg = Math.min(page, pages - 1);
    const openIdx = visible.findIndex((p) => p.id === openPin);
    return (
      <main className="screen board-screen board-screen--phone">
        <TopBar title="Notice board" />
        <div className="tabs" role="tablist">
          {(['board', 'stickers', 'room'] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={`chip ${tab === t ? 'is-on' : ''}`} onClick={() => { setTab(t); setOpenPin(null); }}>
              {t === 'board' ? 'Board' : t === 'stickers' ? 'Stickers' : 'Classroom'}
            </button>
          ))}
        </div>
        {tab === 'board' && openIdx >= 0 && (
          <section className="cork cork--phone">
            <PinnedNote pin={visible[openIdx]}>{tools(visible[openIdx], openIdx, () => setOpenPin(null))}</PinnedNote>
            <button type="button" className="btn btn--outline" onClick={() => setOpenPin(null)}>Back to the board</button>
          </section>
        )}
        {tab === 'board' && openIdx < 0 && (
          <section className="cork cork--phone" aria-label="Notice board">
            {visible.length === 0 && <p className="cork__empty">Nothing pinned yet. Mark some homework or teach kindly, and it can go up here!</p>}
            <ul className="cork__grid">
              {visible.slice(pg * PER, pg * PER + PER).map((p) => (
                <li key={p.id}>
                  <button type="button" className="note-btn" onClick={() => setOpenPin(p.id)} aria-label={`Open: ${p.text}`}><PinnedNote pin={p} small /></button>
                </li>
              ))}
            </ul>
            {pages > 1 && <Pager step={pg} total={pages} onBack={pg > 0 ? () => setPage(pg - 1) : undefined} onNext={pg < pages - 1 ? () => setPage(pg + 1) : undefined} nextLabel="More" />}
          </section>
        )}
        {tab === 'stickers' && book}
        {tab === 'room' && room}
      </main>
    );
  }

  return (
    <main className="screen board-screen">
      <TopBar title="Our notice board" right={<span className="muted">Everyone’s work belongs here</span>} />
      <div className="board-screen__body">
        <section className="cork" aria-label="Notice board">
          {visible.length === 0 && <p className="cork__empty">Nothing pinned yet. Mark some homework or teach a lesson kindly, and it can go up here!</p>}
          <ul className="cork__grid">
            {visible.map((p, i) => (
              <li key={p.id}>
                <PinnedNote pin={p}>{tools(p, i)}</PinnedNote>
              </li>
            ))}
          </ul>
          {archived.length > 0 && (
            <details className="archive">
              <summary>Archive album ({archived.length})</summary>
              <ul className="archive__list">
                {archived.map((p) => <li key={p.id}><PinnedNote pin={p} small /></li>)}
              </ul>
            </details>
          )}
        </section>

        <aside className="board-screen__aside">
          {book}

          {room}
        </aside>
      </div>
    </main>
  );
}
