import type { ReactNode } from 'react';

export function Bubble({ face, who, children, side = 'left', tint }: { face: ReactNode; who: string; children: ReactNode; side?: 'left' | 'right'; tint?: string }) {
  return (
    <div className={`bubble-row bubble-row--${side}`}>
      <div className="bubble-row__face">{face}</div>
      <div className="bubble" style={tint ? { background: tint } : undefined}>
        <b className="bubble__who">{who}</b>
        <div>{children}</div>
      </div>
    </div>
  );
}
