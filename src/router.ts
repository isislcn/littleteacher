import { useEffect, useState } from 'react';

// Hash routing works on GitHub Pages without server rewrites.
export type Route =
  | { name: 'hub' }
  | { name: 'teacher' }
  | { name: 'lesson'; topicId: string; lesson: string }
  | { name: 'homework'; topicId?: string }
  | { name: 'board' }
  | { name: 'library'; topicId?: string }
  | { name: 'weeks' }
  | { name: 'grownups' };

export function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  switch (parts[0]) {
    case 'teacher': return { name: 'teacher' };
    case 'lesson': return parts[1] && parts[2] ? { name: 'lesson', topicId: parts[1], lesson: parts[2] } : { name: 'hub' };
    case 'homework': return { name: 'homework', topicId: parts[1] };
    case 'board': return { name: 'board' };
    case 'library': return { name: 'library', topicId: parts[1] };
    case 'weeks': return { name: 'weeks' };
    case 'grown-ups': return { name: 'grownups' };
    default: return { name: 'hub' };
  }
}

export function href(...parts: string[]): string {
  return '#/' + parts.map(encodeURIComponent).join('/');
}

export function go(...parts: string[]): void {
  window.location.hash = href(...parts);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(window.location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parse(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
