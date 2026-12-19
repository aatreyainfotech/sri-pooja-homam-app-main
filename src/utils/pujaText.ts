import type { PujaLang } from './indicScript';

export type LangMap = Partial<Record<PujaLang, string>>;
export type LangStatus = Partial<Record<PujaLang, 'published' | 'draft'>>;

export const isPublished = (languages: LangStatus | undefined, lang: PujaLang) =>
  lang === 'te' || languages?.[lang] === 'published';

/**
 * Text for the reader in `lang`. Unpublished or missing translations fall back
 * to English (when published) and then Telugu. Returns the language actually used.
 */
export function pickText(map: LangMap | undefined, lang: PujaLang, languages?: LangStatus): { text: string; lang: PujaLang } {
  const m = map || {};
  if (m[lang] && isPublished(languages, lang)) return { text: m[lang]!, lang };
  if (lang !== 'te' && m.en && isPublished(languages, 'en')) return { text: m.en, lang: 'en' };
  if (m.te) return { text: m.te, lang: 'te' };
  const any = (Object.keys(m) as PujaLang[]).find((k) => m[k]);
  return { text: any ? m[any]! : '', lang: any || 'te' };
}
