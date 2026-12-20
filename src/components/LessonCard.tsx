interface Props {
  href?: string;
  mark: string;
  tint: string;
  name: string;
  what: string;
  status: string;
  done?: boolean;
  locked?: boolean;
}

export function LessonCard({ href, mark, tint, name, what, status, done, locked }: Props) {
  const body = (
    <>
      <span className="lesson-card__tile" style={{ background: tint }} aria-hidden="true">{mark}</span>
      <span className="lesson-card__name">{name}</span>
      {what && <span className="lesson-card__what">{what}</span>}
      <span className={`lesson-card__status ${done ? 'is-done' : ''}`}>{status}</span>
    </>
  );
  if (locked || !href) {
    return <div className="lesson-card is-locked" aria-disabled="true">{body}</div>;
  }
  return <a className={`lesson-card ${done ? 'is-done' : ''}`} href={href}>{body}</a>;
}
