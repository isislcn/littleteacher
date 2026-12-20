import { useMemo, useState } from 'react';
import { speak, stopSpeaking } from '../audio/speech';
import { STUDENTS } from '../content/loader';
import type { Topic } from '../content/types';
import { hasIcon, Icon } from './Icon';
import { Picture } from './Picture';
import { StudentFace } from './StudentFace';

/** Builds a picture for a page from the words in it: icons for known nouns, faces for students. */
function Scene({ picture, text }: { picture?: string; text: string }) {
  if (picture && (hasIcon(picture) || /[./]/.test(picture))) return <Picture id={picture} size={180} color="#2E4A3D" />;
  const tokens: string[] = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  const icons: string[] = [];
  for (const tk of tokens) {
    const id = hasIcon(tk) ? tk : hasIcon(tk.replace(/(ing|s)$/, '')) ? tk.replace(/(ing|s)$/, '') : null;
    if (id && !icons.includes(id)) icons.push(id);
  }
  const kids = STUDENTS.filter((s) => tokens.includes(s.name.toLowerCase()));
  type Item = { k: (typeof STUDENTS)[number] } | { i: string };
  const items: Item[] = [...kids.map((k): Item => ({ k })), ...icons.map((i): Item => ({ i }))].slice(0, 4);
  if (!items.length) return <Icon name="book" size={120} color="#2E4A3D" />;
  return (
    <div className="scene" aria-hidden="true">
      {items.map((it, n) => ('k' in it ? <StudentFace key={n} student={it.k} mood="happy" size={100} /> : <Icon key={n} name={it.i} size={100} color="#2E4A3D" />))}
    </div>
  );
}

export function StoryReader({ topic, onEnd }: { topic: Topic; onEnd?: () => void }) {
  const pages = topic.storyTime.pages;
  const [p, setP] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const page = pages[p];
  const words = useMemo(() => {
    const out: { text: string; start: number }[] = [];
    const re = /\S+/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(page.text))) out.push({ text: m[0], start: m.index });
    return out;
  }, [page.text]);

  const read = () => {
    speak(page.text, {
      onWord: (ci) => {
        const idx = words.findIndex((w, k) => ci >= w.start && (k + 1 >= words.length || ci < words[k + 1].start));
        setActive(idx >= 0 ? idx : null);
      },
      onEnd: () => setActive(null),
    });
  };
  const turn = (d: number) => {
    stopSpeaking();
    setActive(null);
    setP(p + d);
  };
  const last = p === pages.length - 1;

  return (
    <section className="panel story">
      <h2 className="h-lg board-green story__title">{topic.storyTime.title}</h2>
      <div className="story__picture"><Scene picture={page.picture} text={page.text} /></div>
      <p className="story__text">
        {words.map((w, k) => (
          <span key={k}>
            <button type="button" className={`story__word ${active === k ? 'is-active' : ''}`} onClick={() => speak(w.text.replace(/[^\p{L}'’-]/gu, ''))}>
              {w.text}
            </button>{' '}
          </span>
        ))}
      </p>
      <div className="story__controls">
        <button type="button" className="btn btn--outline" onClick={() => turn(-1)} disabled={p === 0}>Back a page</button>
        <button type="button" className="btn btn--primary" onClick={read}>
          <Icon name="speaker" size={20} /> Read to me
        </button>
        <span className="muted small">Page {p + 1} of {pages.length}</span>
        {last ? (
          onEnd && <button type="button" className="btn btn--primary" onClick={() => { stopSpeaking(); onEnd(); }}>The end!</button>
        ) : (
          <button type="button" className="btn btn--primary" onClick={() => turn(1)}>Next page</button>
        )}
      </div>
    </section>
  );
}
