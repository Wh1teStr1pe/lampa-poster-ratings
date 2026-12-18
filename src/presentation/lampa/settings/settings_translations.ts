// English labels are also the fallback when the host adds a language.
type Locale = 'ru' | 'uk' | 'be' | 'zh' | 'pt' | 'bg' | 'he' | 'cs' | 'ro' | 'fr' | 'pl' | 'lt' | 'es';

// Previous default extension names are migration data, not menu labels.
const previousNames = Object.freeze({
  ru: "Рейтинги",
  uk: "Рейтинги",
  be: "Рэйтынгі",
  zh: "评分",
  pt: "Avaliações",
  bg: "Оценки",
  he: "דירוגים",
  cs: "Hodnocení",
  ro: "Note",
  fr: "Notes",
  pl: "Oceny",
  lt: "Įvertinimai",
  es: "Puntuaciones",
}) satisfies Readonly<Record<Locale, string>>;

const translations = Object.freeze({
  'Show IMDb': Object.freeze({
    ru: "Показывать IMDb",
    uk: "Показувати IMDb",
    be: "Паказваць IMDb",
    zh: "显示 IMDb",
    pt: "Mostrar IMDb",
    bg: "Показвай IMDb",
    he: "הצגת IMDb",
    cs: "Zobrazit IMDb",
    ro: "Afișează IMDb",
    fr: "Afficher IMDb",
    pl: "Pokaż IMDb",
    lt: "Rodyti IMDb",
    es: "Mostrar IMDb",
  }),
  'Show Kinopoisk': Object.freeze({
    ru: "Показывать Кинопоиск",
    uk: "Показувати Кінопошук",
    be: "Паказваць Кінапошук",
    zh: "显示 Kinopoisk",
    pt: "Mostrar Kinopoisk",
    bg: "Показвай Кинопоиск",
    he: "הצגת Kinopoisk",
    cs: "Zobrazit Kinopoisk",
    ro: "Afișează Kinopoisk",
    fr: "Afficher Kinopoisk",
    pl: "Pokaż Kinopoisk",
    lt: "Rodyti Kinopoisk",
    es: "Mostrar Kinopoisk",
  }),
  'Update ratings via CUB': Object.freeze({
    ru: "Обновлять рейтинги через CUB",
    uk: "Оновлювати рейтинги через CUB",
    be: "Абнаўляць рэйтынгі праз CUB",
    zh: "通过 CUB 更新评分",
    pt: "Atualizar avaliações pelo CUB",
    bg: "Обновяване на оценките чрез CUB",
    he: "עדכון דירוגים דרך CUB",
    cs: "Aktualizovat hodnocení přes CUB",
    ro: "Actualizează notele prin CUB",
    fr: "Actualiser les notes via CUB",
    pl: "Aktualizuj oceny przez CUB",
    lt: "Atnaujinti įvertinimus per CUB",
    es: "Actualizar puntuaciones con CUB",
  }),
  'Clear cached ratings': Object.freeze({
    ru: "Очистить кеш рейтингов",
    uk: "Очистити кеш рейтингів",
    be: "Ачысціць кэш рэйтынгаў",
    zh: "清除评分缓存",
    pt: "Limpar o cache de avaliações",
    bg: "Изчистване на кеша с оценки",
    he: "ניקוי מטמון הדירוגים",
    cs: "Vymazat mezipaměť hodnocení",
    ro: "Golește memoria cache a notelor",
    fr: "Vider le cache des notes",
    pl: "Wyczyść pamięć podręczną ocen",
    lt: "Išvalyti įvertinimų podėlį",
    es: "Borrar la caché de puntuaciones",
  }),
  'Could not clear cached ratings.': Object.freeze({
    ru: "Не удалось очистить кеш рейтингов.",
    uk: "Не вдалося очистити кеш рейтингів.",
    be: "Не ўдалося ачысціць кэш рэйтынгаў.",
    zh: "无法清除评分缓存。",
    pt: "Não foi possível limpar o cache de avaliações.",
    bg: "Кешът с оценки не можа да бъде изчистен.",
    he: "לא ניתן לנקות את מטמון הדירוגים.",
    cs: "Mezipaměť hodnocení se nepodařilo vymazat.",
    ro: "Nu s-a putut goli memoria cache a notelor.",
    fr: "Impossible de vider le cache des notes.",
    pl: "Nie udało się wyczyścić pamięci podręcznej ocen.",
    lt: "Nepavyko išvalyti įvertinimų podėlio.",
    es: "No se pudo borrar la caché de puntuaciones.",
  }),
}) satisfies Readonly<Record<string, Readonly<Record<Locale, string>>>>;

export type SettingsMessage = keyof typeof translations;

export function translateSetting(message: SettingsMessage, language: unknown): string {
  if (typeof language !== 'string') return message;
  const code = language.trim().toLowerCase().split(/[-_]/)[0];
  const variants = translations[message];
  return code && Object.prototype.hasOwnProperty.call(variants, code) ? variants[code as Locale] : message;
}

export function isPreviousName(value: unknown) {
  return value === 'Lampa Poster Ratings' || value === 'Ratings' ||
    Object.values(previousNames).some(name => name === value);
}
