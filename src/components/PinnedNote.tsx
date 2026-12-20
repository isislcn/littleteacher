import type { ReactNode } from 'react';
import type { Pin } from '../game/save';
import { hashString } from '../game/random';

const KIND_LABEL: Record<Pin['kind'], string> = {
  homework: 'Homework', drawing: 'Drawing', wordHunt: 'Word hunt', kindness: 'Kindness', mine: 'My work',
};
const PIN_COLOURS = ['#E07A5F', '#E8B44C', '#6FA8C9', '#8DB38B', '#9A86B8'];

export function PinnedNote({ pin, small, children }: { pin: Pin; small?: boolean; children?: ReactNode }) {
  const h = hashString(pin.id);
  const tilt = ((h % 45) / 10 - 2.5).toFixed(1); // −2.5° … 2°
  return (
    <article className={`note ${small ? 'note--small' : ''}`} style={{ background: pin.tint, ['--tilt' as string]: `${tilt}deg` }}>
      <span className="note__pin" style={{ background: PIN_COLOURS[h % PIN_COLOURS.length] }} aria-hidden="true" />
      <div className="note__kind">{KIND_LABEL[pin.kind]}</div>
      <p className="note__text">{pin.text}</p>
      <div className="note__by">{pin.by}</div>
      {children}
    </article>
  );
}
