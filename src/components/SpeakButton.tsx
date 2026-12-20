import { speak } from '../audio/speech';
import { Icon } from './Icon';

interface Props {
  text: string;
  label?: string; // visible label, default "Hear it"
  onChalk?: boolean;
  small?: boolean;
  quiet?: boolean;
  ariaLabel?: string;
  onWord?: (charIndex: number) => void;
  onEnd?: () => void;
}

export function SpeakButton({ text, label = 'Hear it', onChalk, small, quiet, ariaLabel, onWord, onEnd }: Props) {
  return (
    <button
      type="button"
      className={`speak ${onChalk ? 'speak--chalk' : ''} ${small ? 'speak--small' : ''}`}
      aria-label={ariaLabel ?? `${label}: ${text}`}
      onClick={() => speak(text, { quiet, onWord, onEnd })}
    >
      <Icon name="speaker" size={20} />
      {label && <span>{label}</span>}
    </button>
  );
}
