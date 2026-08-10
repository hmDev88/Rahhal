// ============================================================
// RAHHAL | رحّال — Localization Index + Hook
// ============================================================

import ar from './ar';
import en from './en';
import type { Language } from '../types';

export type TranslationKey = keyof typeof en;

const translations = { ar, en } as const;

export function useTranslation(lang: Language) {
  const strings = translations[lang];

  function t(key: TranslationKey | string, vars?: Record<string, string | number>): string {
    const activeStrings = strings as Record<string, string>;
    const fallbackStrings = en as Record<string, string>;
    let value: string = activeStrings[key] ?? fallbackStrings[key] ?? key;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        value = value.replace(`{${k}}`, String(v));
      });
    }
    return value;
  }

  return { t, dir: lang === 'ar' ? 'rtl' as const : 'ltr' as const };
}

export { ar, en };
