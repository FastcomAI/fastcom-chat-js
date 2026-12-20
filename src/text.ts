import type { LocalText } from './types.js';

/** The text in `lang`, else English. Bangla is optional on every home screen and FAQ text. */
export function pickText(text: LocalText | null | undefined, lang: 'en' | 'bn'): string {
  if (!text) return '';
  return (lang === 'bn' && text.bn) || text.en;
}
