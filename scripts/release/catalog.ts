import { readFileSync } from 'node:fs';

export const languages = ['en', 'ru', 'uk', 'be', 'zh', 'pt', 'bg', 'he', 'cs', 'ro', 'fr', 'pl', 'lt', 'es'] as const;
export type Language = typeof languages[number];
export const screenshots = ['catalog', 'grid', 'standard', 'cardify', 'feed', 'settings'] as const;

const webKeys = [
  'name', 'language', 'brand', 'intro', 'theme', 'art', 'install', 'installTitle', 'open', 'paste', 'sources',
  'copy', 'copyStable', 'copyPreview', 'copied', 'manual', 'notes', 'changes', 'tryPreview', 'preview', 'report',
  'gallery', ...screenshots,
] as const;
const keys = [
  ...webKeys, 'migration', 'backup', 'controls', 'refresh', 'clear', 'trouble', 'missing', 'different',
  'duplicate', 'expiry', 'proxy', 'development', 'setup', 'commands', 'build', 'types', 'tests', 'checks',
  'metrics', 'docs', 'security', 'delivery', 'rules', 'architecture', 'cache', 'tv', 'license', 'notices',
  'imdb', 'kp', 'update', 'reset', 'hooks',
] as const;
export type Messages = Readonly<Record<typeof keys[number], string>>;

function isComplete(value: unknown): value is Messages {
  if (typeof value !== 'object' || value === null) return false;
  const fields: Record<string, unknown> = { ...value };
  return keys.every(key => typeof fields[key] === 'string' && fields[key].trim().length > 0) &&
    Object.keys(fields).length === keys.length;
}

export function readMessages(language: Language): Messages {
  const data: unknown = JSON.parse(readFileSync('site/i18n/' + language + '.json', 'utf8'));
  if (!isComplete(data)) throw Error('Invalid installation catalog: ' + language);
  return data;
}

export function webCatalog(): string {
  const rows = languages.map(code => {
    const messages = readMessages(code);
    return [code, Object.fromEntries(webKeys.map(key => [key, messages[key]]))];
  });
  // This is the text of an application/json element. Do not let translations end the element.
  return JSON.stringify(Object.fromEntries(rows)).replace(/</g, '\\u003c');
}
