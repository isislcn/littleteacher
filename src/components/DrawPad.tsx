import { useEffect, useRef, useState } from 'react';

const CRAYONS = [
  { c: '#2D3A6B', n: 'Blue' }, { c: '#B0482E', n: 'Red' }, { c: '#3E7A3B', n: 'Green' },
  { c: '#C98B3C', n: 'Orange' }, { c: '#7A5A9E', n: 'Purple' }, { c: '#2B2B2B', n: 'Black' },
];

export function DrawPad({ initial, onSave }: { initial?: Blob; onSave: (b: Blob) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [colour, setColour] = useState(CRAYONS[0].c);
  const [eraser, setEraser] = useState(false);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, cv.width, cv.height);
    if (initial) {
      const url = URL.createObjectURL(initial);
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
      };
      img.src = url;
    }
  }, [initial]);

  const pos = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * ref.current!.width, y: ((e.clientY - r.top) / r.height) * ref.current!.height };
  };
  const line = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const ctx = ref.current!.getContext('2d')!;
    ctx.strokeStyle = eraser ? '#FFFFFF' : colour;
    ctx.lineWidth = eraser ? 28 : 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  };

  return (
    <div className="drawpad">
      <div className="drawpad__tools" role="group" aria-label="Crayons">
        {CRAYONS.map((k) => (
          <button key={k.c} type="button" className={`swatch swatch--sm ${!eraser && colour === k.c ? 'is-on' : ''}`} style={{ background: k.c }} aria-label={`${k.n} crayon`} aria-pressed={!eraser && colour === k.c} onClick={() => { setColour(k.c); setEraser(false); }} />
        ))}
        <button type="button" className={`chip ${eraser ? 'is-on' : ''}`} aria-pressed={eraser} onClick={() => setEraser(!eraser)}>Rubber</button>
        <button
          type="button"
          className="chip"
          onClick={() => {
            const cv = ref.current!;
            const ctx = cv.getContext('2d')!;
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, cv.width, cv.height);
          }}
        >
          Clean page
        </button>
      </div>
      <canvas
        ref={ref}
        width={800}
        height={520}
        className="drawpad__canvas"
        aria-label="Drawing paper"
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          drawing.current = true;
          last.current = pos(e);
          line(last.current, last.current);
        }}
        onPointerMove={(e) => {
          if (!drawing.current || !last.current) return;
          const p = pos(e);
          line(last.current, p);
          last.current = p;
        }}
        onPointerUp={() => { drawing.current = false; last.current = null; }}
        onPointerCancel={() => { drawing.current = false; last.current = null; }}
      />
      <button type="button" className="btn btn--primary" onClick={() => ref.current!.toBlob((b) => b && onSave(b), 'image/png')}>
        Save my drawing
      </button>
    </div>
  );
}
