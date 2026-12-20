import type { ReactNode } from 'react';
import { Icon } from './Icon';

export function TopBar({ title, backHref = '#/', backLabel = 'Back to class', right }: { title: ReactNode; backHref?: string; backLabel?: string; right?: ReactNode }) {
  return (
    <header className="topbar">
      <a className="topbar__back" href={backHref}>
        <Icon name="back" size={20} />
        <span>{backLabel}</span>
      </a>
      <h1 className="topbar__title">{title}</h1>
      <div className="topbar__right">{right}</div>
    </header>
  );
}
