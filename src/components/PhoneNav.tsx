import { href, type Route } from '../router';
import { Icon } from './Icon';

const ITEMS: { name: Route['name']; label: string; icon: string; to: string }[] = [
  { name: 'hub', label: 'Class', icon: 'board', to: href() },
  { name: 'homework', label: 'Homework', icon: 'tray', to: href('homework') },
  { name: 'board', label: 'Board', icon: 'pin', to: href('board') },
  { name: 'library', label: 'Library', icon: 'book', to: href('library') },
  { name: 'weeks', label: 'Weeks', icon: 'sticker', to: href('weeks') },
];

/** Bottom navigation on phones, so no screen needs a long sidebar. */
export function PhoneNav({ current }: { current: Route['name'] }) {
  return (
    <nav className="phone-nav" aria-label="Main">
      {ITEMS.map((it) => (
        <a key={it.name} href={it.to} className={`phone-nav__item ${current === it.name ? 'is-on' : ''}`} aria-current={current === it.name ? 'page' : undefined}>
          <Icon name={it.icon} size={26} />
          <span>{it.label}</span>
        </a>
      ))}
    </nav>
  );
}
