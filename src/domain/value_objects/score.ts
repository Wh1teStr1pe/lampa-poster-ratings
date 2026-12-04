declare const normalizedScore: unique symbol;

// A rating from 1 through 10 with one decimal, for example "7.0".
export type Score = string & { readonly [normalizedScore]: true };

export function parseScore(raw: unknown): Score | null {
  if (typeof raw !== 'number' && typeof raw !== 'string') return null;
  const text = String(raw).trim().replace(',', '.');
  if (!/^\d+(?:\.\d+)?$/.test(text)) return null;
  const value = Number(text);
  return value >= 1 && value <= 10 ? value.toFixed(1) as Score : null;
}
