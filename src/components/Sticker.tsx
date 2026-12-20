export function Sticker({ label, tint, ring, locked, size = 'md' }: { label: string; tint?: string; ring?: string; locked?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <div
      className={`sticker sticker--${size} ${locked ? 'is-locked' : ''}`}
      style={locked ? undefined : { background: tint, borderColor: ring }}
      role="img"
      aria-label={locked ? `${label}, not yet` : `${label} sticker`}
    >
      <span aria-hidden="true">{label}</span>
    </div>
  );
}
