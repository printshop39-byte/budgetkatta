import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { RATE_ASK } from './bankRates';
import { fdRates } from './data';
import { RATE_SOURCES, bestFdRow, compareTenure, fdRateText, sourceOf, tenureText } from './rateSources';

const bank = (id: string) => fdRates.find((b) => b.id === id)!;

describe('FD rates on /fds and /rates', () => {
  // Deposits below ₹3 crore, read on each bank's own page on 20 December 2026.
  it('match the bank pages', () => {
    const shown = Object.fromEntries(fdRates.map((b) => [b.id, b.rates.map((r) => [r.tenureLabel, r.tenureMonths, r.regularRate, r.seniorRate])]));
    expect(shown).toEqual({
      sbi: [['1 year', 12, 6.5, 7], ['777 days', 26, 6.75, null], ['3 years', 36, 6.3, 6.8], ['5 years', 60, 6.05, 7.05]],
      hdfc: [['1 year', 12, 6.6, 7.1], ['3 years', 36, 6.9, 7.5], ['5 years', 60, 6.75, 7.25]],
      icici: [['1 year', 12, 6.6, 7.1], ['3 years', 36, 6.9, 7.5], ['5 years', 60, 6.75, 7.25]],
      bob: [['1 year', 12, 6.25, 6.75], ['555 days', 18, 6.95, 7.45], ['3 years', 36, 6.25, 6.75], ['5 years', 60, 6.3, 6.9]],
      kotak: [['1 year', 12, 6.6, 7.35], ['2 years', 24, 7, 7.75], ['3 years', 36, 6.75, 7.25], ['5 years', 60, 6.75, 7.25]],
    });
  });

  it('give the best rate of each bank with its tenure', () => {
    expect(fdRates.map((b) => [b.id, bestFdRow(b)!.tenureLabel, bestFdRow(b)!.regularRate])).toEqual([
      ['sbi', '777 days', 6.75], ['hdfc', '3 years', 6.9], ['icici', '3 years', 6.9], ['bob', '555 days', 6.95], ['kotak', '2 years', 7],
    ]);
  });

  it('carry the source, effective date and check date of every bank', () => {
    const from: Record<string, [string, string]> = {
      sbi: ['15', 'https://sbi.bank.in/'], hdfc: ['16', 'https://www.hdfc.bank.in/'], icici: ['19', 'https://www.icici.bank.in/'],
      bob: ['14', 'https://bankofbaroda.bank.in/'], kotak: ['15', 'https://www.kotak.bank.in/'],
    };
    for (const b of fdRates) {
      const s = sourceOf(b.id)!;
      const [day, site] = from[b.id];
      expect(s.url.startsWith(site), b.id).toBe(true);
      expect(s.checkedOn).toBe('2026-12-20');
      expect(s.note.mr).toContain(`${day} डिसेंबर 2026 पासून लागू. ₹3 कोटींपेक्षा कमी`);
      expect(s.note.en).toContain(`effective ${day} December 2026.`);
    }
  });

  it('print "check with bank" where there is no figure', () => {
    expect(fdRateText(bestFdRow(bank('sbi'))!.seniorRate, 'mr')).toBe(RATE_ASK.mr);
    expect(fdRateText(undefined, 'en')).toBe(RATE_ASK.en);
    expect(fdRateText(6.5, 'en')).toBe('6.50%');
    expect(bestFdRow({ ...bank('sbi'), rates: [] })).toBeNull();
  });

  it('give database rows no source, so their data label stays', () => {
    expect(sourceOf('66f0c0ffee0000000000abcd')).toBeUndefined();
    for (const f of ['app/fds/page.tsx', 'app/rates/page.tsx']) {
      expect(readFileSync(f, 'utf8'), f).toMatch(/\{!\w+\.every\(\(b\) => sourceOf\(b\.id\)\) && <DataSourceBadge /);
    }
  });

  it('write the tenure in the language of the page', () => {
    expect(['1 year', '3 years', '777 days'].map((l) => tenureText(l, 'mr'))).toEqual(['1 वर्ष', '3 वर्षे', '777 दिवस']);
    expect(tenureText('3 years', 'en')).toBe('3 years');
  });

  it('never let the compare drawer rank a tenure in days above one in years', () => {
    expect(compareTenure('555 days', 'mr')).toBe('मुदत 555 दिवस');
    expect(compareTenure('3 years', 'en')).toBe('For 3 years');
    for (const r of fdRates.flatMap((b) => b.rates)) {
      for (const lang of ['mr', 'en'] as const) expect(parseFloat(compareTenure(r.tenureLabel, lang))).toBeNaN();
    }
    expect(readFileSync('app/fds/page.tsx', 'utf8')).toContain('data: [bank.bankName, row ? compareTenure(');
  });

  it('reach both pages only through these helpers, with the source note', () => {
    for (const f of ['app/fds/page.tsx', 'app/rates/page.tsx']) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).toMatch(/<RateSourceNote rows=\{(filtered|fds)\}/);
      expect(src, f).not.toMatch(/\{[^{}]*(regular|senior)Rate\}%|Math\.max/);
    }
    const fds = readFileSync('app/fds/page.tsx', 'utf8');
    expect(fds).not.toMatch(/६% ते ८%|6%–8%|6–8%|ताजे दर/);
  });

  it('have no leftover source entries', () => {
    const ids = fdRates.map((b) => b.id);
    expect(Object.keys(RATE_SOURCES).filter((k) => !k.includes('-')).sort()).toEqual([...ids].sort());
  });
});
