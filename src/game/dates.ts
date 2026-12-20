// Local-calendar date helpers. A "week" is identified by its Monday as YYYY-MM-DD.
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function mondayOf(d: Date): string {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = copy.getDay(); // 0 = Sunday
  const back = dow === 0 ? 6 : dow - 1;
  copy.setDate(copy.getDate() - back);
  return toISODate(copy);
}
