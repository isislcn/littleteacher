// Child privacy + kindness: names are a first name or nickname only.
// We strip digits and symbols so phone numbers, emails or addresses can't be typed in.
export const NAME_MAX = 12;

const BLOCKED = [
  'ass', 'arse', 'bitch', 'bum', 'butt', 'crap', 'damn', 'dick', 'fart', 'fuck', 'hell', 'idiot',
  'kill', 'loser', 'nazi', 'penis', 'pee', 'piss', 'poo', 'poop', 'sex', 'shit', 'slut', 'stupid',
  'suck', 'twat', 'ugly', 'vagina', 'wee', 'whore', 'cock', 'cunt', 'dumb', 'hate', 'fat',
];

export function cleanName(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/[^\p{L}\p{M} '\-]/gu, '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s'-]+/, '')
    .slice(0, NAME_MAX);
}

export function isKindName(name: string): boolean {
  const n = name.toLowerCase().replace(/[^\p{L}]/gu, ' ');
  const words = n.split(' ').filter(Boolean);
  const squashed = n.replace(/\s/g, '');
  return !BLOCKED.some((b) => words.includes(b) || (b.length >= 4 && squashed.includes(b)));
}

export function displayName(name: string): string {
  const n = name.trim();
  return n && isKindName(n) ? n : '';
}
