'use client';
// LangText — shows one of two texts by the chosen language, so a server page
// can stay a server page. The static HTML carries the Marathi text.
import { useLanguageStore } from '@/store/languageStore';

export default function LangText({ mr, en }: { mr: string; en: string }) {
  return useLanguageStore((s) => s.language) === 'mr' ? mr : en;
}
