import type { ReactNode } from 'react';

export function Blackboard({ children, className = '', ledge = true }: { children: ReactNode; className?: string; ledge?: boolean }) {
  return (
    <section className={`blackboard ${className}`}>
      <div className="blackboard__board">{children}</div>
      {ledge && (
        <div className="blackboard__ledge" aria-hidden="true">
          <span className="chalk" />
          <span className="chalk chalk--accent" />
        </div>
      )}
    </section>
  );
}
