import { useState } from 'react';
import type { Choice } from '../content/types';
import { speak } from '../audio/speech';
import { Icon } from './Icon';

interface Props {
  choices: Choice[];
  onPick: (c: Choice) => void; // called once the child settles on a line
  prompt?: string;
}

/**
 * Teacher reply options. The kind option is highlighted only after choosing, never before.
 * A less kind option gets a gentle hint and a second try (or the child can keep going).
 */
export function Choices({ choices, onPick, prompt }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const c = picked !== null ? choices[picked] : null;

  return (
    <div className="choices">
      {prompt && <p className="h-sm board-green">{prompt}</p>}
      {choices.map((ch, i) => {
        const state = picked === i ? (ch.kind ? 'is-kind' : 'is-hint') : '';
        return (
          <div key={i} className="choice-row">
            <button
              type="button"
              className={`choice ${state}`}
              disabled={picked !== null && picked !== i}
              aria-pressed={picked === i}
              onClick={() => {
                if (picked !== null) return;
                setPicked(i);
                speak(ch.text);
                if (ch.kind) onPick(ch);
              }}
            >
              “{ch.text}”
            </button>
            <button type="button" className="icon-btn" aria-label={`Hear: ${ch.text}`} onClick={() => speak(ch.text)}>
              <Icon name="speaker" size={22} />
            </button>
          </div>
        );
      })}
      {c && !c.kind && (
        <div className="hint" role="status">
          <p><b>Hmm, let’s think.</b> {c.hint ?? 'Is there a kinder way to say it?'}</p>
          <div className="row">
            <button type="button" className="btn btn--primary" onClick={() => setPicked(null)}>Try another line</button>
            <button type="button" className="btn btn--outline" onClick={() => onPick(c)}>Keep going</button>
          </div>
        </div>
      )}
    </div>
  );
}
