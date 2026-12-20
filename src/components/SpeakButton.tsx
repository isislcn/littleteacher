import { speak, type VoiceStyle } from '../audio/speech';
import { Icon } from './Icon';

interface Props {
  text: string;
  label?: string; // visible label, default "Hear it"
  onChalk?: boolean;
  small?: boolean;
  quiet?: boolean;
  voice?: VoiceStyle; // a student's voice; default is the teacher
  ariaLabel?: string;
  onWord?: (charIndex: number) => void;
  onEnd?: () => void;
}

export function SpeakButton({ text, label = 'Hear it', onChalk, small, quiet, voice, ariaLabel, onWord, onEnd }: Props) {
  return (
    <button
      type="button"
      className={`speak ${onChalk ? 'speak--chalk' : ''} ${small ? 'speak--small' : ''}`}
      aria-label={ariaLabel ?? `${label}: ${text}`}
      onClick={() => speak(text, { quiet, voice, onWord, onEnd })}
    >
      <Icon name="speaker" size={20} />
      {label && <span>{label}</span>}
    </button>
  );
}
