import { Icon } from '../components/Icon';
import { PinnedNote } from '../components/PinnedNote';
import { SpeakButton } from '../components/SpeakButton';
import { Sticker } from '../components/Sticker';
import { TopBar } from '../components/TopBar';
import { DECORATIONS, DECORATION_LABELS, PET_WEEK, STICKERS_PER_DECORATION } from '../game/progress';
import { useToday } from '../state/derived';
import { useStore } from '../state/store';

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
  const toNext = STICKERS_PER_DECORATION - (save.stickers.length % STICKERS_PER_DECORATION);

  return (
    <main className="screen board-screen">
      <TopBar title="Our notice board" right={<span className="muted">Everyone’s work belongs here</span>} />
      <div className="board-screen__body">
        <section className="cork" aria-label="Notice board">
          {visible.length === 0 && <p className="cork__empty">Nothing pinned yet. Mark some homework or teach a lesson kindly, and it can go up here!</p>}
          <ul className="cork__grid">
            {visible.map((p, i) => (
              <li key={p.id}>
                <PinnedNote pin={p}>
                  <div className="note__tools">
                    <SpeakButton text={p.text} small label="" />
                    <button type="button" className="icon-btn" aria-label="Move earlier" disabled={i === 0} onClick={() => dispatch({ type: 'movePin', id: p.id, delta: -1 })}><Icon name="back" size={18} /></button>
                    <button type="button" className="icon-btn" aria-label="Move later" disabled={i === visible.length - 1} onClick={() => dispatch({ type: 'movePin', id: p.id, delta: 1 })}><Icon name="next" size={18} /></button>
                    <button type="button" className="icon-btn" aria-label="Take it down" onClick={() => dispatch({ type: 'unpin', id: p.id })}><Icon name="undo" size={18} /></button>
                  </div>
                </PinnedNote>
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
          <section className="panel" aria-labelledby="book">
            <div className="row row--between">
              <h2 id="book" className="h-md">My sticker book</h2>
              <span className="small muted">{got.length} of {Math.max(BOOK_SLOTS, topics.length)}</span>
            </div>
            <div className="sticker-grid">
              {got.map((t) => <Sticker key={t.id} label={t.sticker.label} tint={t.sticker.tint} ring={t.sticker.ring} />)}
              {notYet.map((t) => <Sticker key={t.id} label={playable(t) ? t.sticker.label : 'Soon'} locked />)}
              {Array.from({ length: empty }, (_, i) => <Sticker key={`e${i}`} label="Later" locked />)}
            </div>
            <p className="small muted">Stickers come from teaching all four lessons of a week. There’s nothing to lose and no one to beat.</p>
          </section>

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
        </aside>
      </div>
    </main>
  );
}
