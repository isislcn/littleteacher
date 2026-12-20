import { describe, expect, it } from 'vitest';
import { defaultSave, loadSave, migrate, writeSave, SAVE_KEY } from './save';

function memoryStorage() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
}

describe('migrate', () => {
  it('returns a fresh save for nothing or junk', () => {
    expect(migrate(null)).toEqual(defaultSave());
    expect(migrate('hello')).toEqual(defaultSave());
    expect(migrate([1, 2])).toEqual(defaultSave());
  });
  it('round-trips a valid save', () => {
    const s = { ...defaultSave(), created: true, teacher: { ...defaultSave().teacher, name: 'Rosie' }, stickers: ['bakery'] };
    expect(migrate(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('repairs bad fields without throwing', () => {
    const s = migrate({ teacher: { name: 'Rosie123!!', skin: 'blue', style: 'mohawk' }, stickers: [1, 'x'], settings: { volume: 9 }, progress: { a: { lessonsDone: ['sayHello', 'dance'] } } });
    expect(s.teacher.name).toBe('Rosie');
    expect(s.teacher.skin).toBe(defaultSave().teacher.skin);
    expect(s.teacher.style).toBe('pony');
    expect(s.stickers).toEqual(['x']);
    expect(s.settings.volume).toBe(0.9);
    expect(migrate({ settings: { volume: 0.6 } }).settings.volume).toBe(0.9);
    expect(migrate({ settings: { volume: 0.3 } }).settings.volume).toBe(0.3);
    expect(s.progress.a.lessonsDone).toEqual(['sayHello']);
  });
  it('drops unkind names', () => {
    expect(migrate({ teacher: { name: 'poop' } }).teacher.name).toBe('');
  });
});

describe('persistence', () => {
  it('writes and reads under lt:v1', () => {
    const st = memoryStorage();
    const s = { ...defaultSave(), stickers: ['christmas'] };
    writeSave(s, st);
    expect(st.m.has(SAVE_KEY)).toBe(true);
    expect(loadSave(st).stickers).toEqual(['christmas']);
  });
  it('survives corrupt JSON', () => {
    const st = memoryStorage();
    st.setItem(SAVE_KEY, '{oops');
    expect(loadSave(st)).toEqual(defaultSave());
  });
});
