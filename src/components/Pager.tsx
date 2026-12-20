import { Icon } from './Icon';

/** Back / Next row for phone step flows. */
export function Pager({ step, total, onBack, onNext, nextLabel = 'Next', nextDisabled, backLabel = 'Back' }: {
  step: number; total: number; onBack?: () => void; onNext?: () => void; nextLabel?: string; nextDisabled?: boolean; backLabel?: string;
}) {
  return (
    <div className="pager">
      <button type="button" className="btn btn--outline" onClick={onBack} disabled={!onBack} aria-label={backLabel}>
        <Icon name="back" size={20} /> <span className="pager__back-text">{backLabel}</span>
      </button>
      <span className="pager__dots" role="img" aria-label={`Step ${step + 1} of ${total}`}>
        {Array.from({ length: total }, (_, i) => <span key={i} className={`dot dot--sm ${i < step ? 'is-done' : i === step ? 'is-now' : ''}`} />)}
      </span>
      {onNext && (
        <button type="button" className="btn btn--primary" onClick={onNext} disabled={nextDisabled}>
          {nextLabel} <Icon name="next" size={20} />
        </button>
      )}
    </div>
  );
}
