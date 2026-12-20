import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LangText from '@/components/shared/LangText';

const store = vi.hoisted(() => ({ language: 'mr' }));
vi.mock('@/store/languageStore', () => ({ useLanguageStore: (pick: (s: typeof store) => unknown) => pick(store) }));
afterEach(() => { store.language = 'mr'; });

const MARATHI = /[\u0900-\u097F]/;
const page = readFileSync('app/loans/[type]/page.tsx', 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
const [content, markup] = page.split('export default function LoanTypePage');
const pairs = Array.from(content.matchAll(/\bmr: '([^']+)',\s*en: '([^']+)'/g), (m) => ({ mr: m[1], en: m[2] }));

describe('loan type pages in both languages', () => {
  it('LangText shows the text of the chosen language', () => {
    expect(LangText({ mr: 'कर्ज', en: 'Loans' })).toBe('कर्ज');
    store.language = 'en';
    expect(LangText({ mr: 'कर्ज', en: 'Loans' })).toBe('Loans');
  });

  it('every loan has a title, an intro and three points in both languages', () => {
    const loans = content.match(/^ {2}'[a-z]+-loan': \{$/gm) ?? [];
    expect(loans).toHaveLength(6);
    expect(pairs).toHaveLength(loans.length * 5);
    for (const { mr, en } of pairs) {
      expect(mr).toMatch(MARATHI);
      expect(en).not.toMatch(MARATHI);
    }
  });

  it('the page shows title, intro and points through LangText, never one language directly', () => {
    expect(markup).not.toMatch(/\.mr\b/);
    expect(markup.match(/<LangText \{\.\.\.loan\.title\} \/>/g)).toHaveLength(2);
    expect(markup).toContain('<LangText {...loan.intro} />');
    expect(markup).toContain('<LangText {...p} />');
  });

  it('Marathi text in the markup always has an English one beside it', () => {
    const own = Array.from(markup.matchAll(/<LangText\s+mr="([^"]+)"\s+en="([^"]+)"\s*\/>/g));
    expect(own).toHaveLength(4);
    for (const [, mr, en] of own) {
      expect(mr).toMatch(MARATHI);
      expect(en).not.toMatch(MARATHI);
    }
    expect(own.reduce((rest, [tag]) => rest.replace(tag, ''), markup)).not.toMatch(MARATHI);
  });

  it('the gold loan limit follows the three RBI slabs and promises no amount', () => {
    const gold = pairs.filter((p) => p.en.includes('gold value'));
    expect(gold).toHaveLength(1);
    expect(gold[0].en).toBe('RBI’s maximum (loans for personal use): 85% of the gold value up to ₹2.5 lakh, 80% up to ₹5 lakh, 75% above that — a lender may offer less');
    expect(gold[0].mr).toBe('RBI ची कमाल मर्यादा (वैयक्तिक वापराचे कर्ज): ₹2.5 लाखांपर्यंत सोन्याच्या मूल्याच्या 85%, ₹5 लाखांपर्यंत 80%, त्यावर 75% — संस्था यापेक्षा कमी देऊ शकते');
    expect(content).not.toContain('७५%');
  });

  it('the vehicle loan share means the same in both languages', () => {
    const share = pairs.filter((p) => p.mr.includes('८०–९०%'));
    expect(share).toEqual([{ mr: 'किंमतीच्या ८०–९०% पर्यंत कर्ज', en: 'Up to 80–90% of the vehicle’s price' }]);
    expect(content).not.toContain('on-road');
  });
});
