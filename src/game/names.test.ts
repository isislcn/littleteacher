import { describe, expect, it } from 'vitest';
import { cleanName, isKindName } from './names';

describe('names', () => {
  it('keeps letters only and caps length', () => {
    expect(cleanName('Rosie 07700 900123').trim()).toBe('Rosie');
    expect(cleanName('me@mail.com')).toBe('memailcom');
    expect(cleanName('Anne-Marie O\'Neill')).toBe("Anne-Marie O");
    expect(cleanName('Zoë')).toBe('Zoë');
  });
  it('blocks unkind words', () => {
    expect(isKindName('Rosie')).toBe(true);
    expect(isKindName('Mr Poop')).toBe(false);
    expect(isKindName('Hannah')).toBe(true); // contains "ann", not blocked
    expect(isKindName('Assia')).toBe(true); // short blocked words only match whole words
  });
});
