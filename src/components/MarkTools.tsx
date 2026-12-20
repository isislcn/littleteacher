import { useState } from 'react';
import type { Mark } from '../game/save';
import { speak } from '../audio/speech';
import { Icon } from './Icon';

export const MARK_STICKERS = [
  { label: 'Great try', ring: '#6FA8C9', tint: '#E6F0F6' },
  { label: 'Lovely sentence', ring: '#8DB38B', tint: '#E3EEDF' },
  { label: 'Neat writing', ring: '#E8B44C', tint: '#FFF1CC' },
  { label: 'So creative', ring: '#E07A5F', tint: '#FBE3DC' },
  { label: 'Kind helper', ring: '#9A86B8', tint: '#E6DDF0' },
];

interface Props {
  starOptions: string[];
  wishOptions: string[];
  giveLabel: string;
  initial?: Mark;
  onGive: (m: Mark) => void;
}

/** Stickers (1–2) + two stars and a wish. Shared by student marking and the grown-up area. */
export function MarkTools({ starOptions, wishOptions, giveLabel, initial, onGive }: Props) {
  const [stickers, setStickers] = useState<string[]>(initial?.stickers ?? []);
  const [stars, setStars] = useState<string[]>(initial?.stars ?? []);
  const [wish, setWish] = useState<string>(initial?.wish ?? '');
  const toggle = (list: string[], v: string, max: number) =>
    list.includes(v) ? list.filter((x) => x !== v) : list.length >= max ? [...list.slice(1), v] : [...list, v];

  return (
    <div className="mark-tools">
      <fieldset>
        <legend className="h-sm">Add a sticker <span className="small muted">(one or two)</span></legend>
        <div className="mark-tools__stickers">
          {MARK_STICKERS.map((s) => {
            const on = stickers.includes(s.label);
            return (
              <button key={s.label} type="button" className={`sticker-btn ${on ? 'is-on' : ''}`} style={{ borderColor: s.ring, background: on ? s.tint : '#FFFFFF' }} aria-pressed={on} onClick={() => { setStickers(toggle(stickers, s.label, 2)); speak(s.label); }}>
                {on && <Icon name="check" size={16} />} {s.label}
              </button>
            );
          })}
        </div>
      </fieldset>
      <fieldset className="stars-wish">
        <legend className="h-sm">Two stars and a wish</legend>
        {starOptions.map((s) => {
          const on = stars.includes(s);
          return (
            <button key={s} type="button" className={`line-opt ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => { setStars(toggle(stars, s, 2)); speak(s); }}>
              <span aria-hidden="true" className="star">{on ? '★' : '☆'}</span> {s}
            </button>
          );
        })}
        <div className="small muted">Wish (one thing to try next time):</div>
        {wishOptions.map((w) => (
          <button key={w} type="button" className={`line-opt ${wish === w ? 'is-on' : ''}`} aria-pressed={wish === w} onClick={() => { setWish(w); speak(w); }}>
            <span aria-hidden="true" className="star">{wish === w ? '♥' : '♡'}</span> {w}
          </button>
        ))}
      </fieldset>
      <button type="button" className="btn btn--primary btn--big" disabled={!stickers.length} onClick={() => onGive({ stickers, stars, wish, markedAt: new Date().toISOString() })}>
        {giveLabel}
      </button>
      {!stickers.length && <p className="small muted">Pick a sticker first.</p>}
    </div>
  );
}
