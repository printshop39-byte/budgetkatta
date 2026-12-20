import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BANK_RATES, RATE_ASK } from './bankRates';
import { loanProducts } from './data';
import { checkedBank, loanRangeText, loanRateText } from './loanRates';
import { RATE_SOURCES, rateCondition, sourceOf } from './rateSources';

const row = (id: string) => loanProducts.find((l) => l.id === id)!;
const type = (t: string) => loanProducts.filter((l) => l.loanType === t);

describe('loan rows on /loans and /rates', () => {
  it('uses the same SBI and HDFC home-loan rates and fees as /loans/home-loan', () => {
    for (const l of type('home')) {
      const b = BANK_RATES.find((x) => x.bank === l.bankName)!;
      expect(checkedBank(l)).toBe(b);
      expect([l.roiMin, l.roiMax, l.processingFee]).toEqual([b.rateMin, b.rateMax, b.fee!.en]);
    }
    expect(loanRateText(row('sbi-home'), 'mr')).toBe('8.00% – 9.30%');
  });

  it('shows no figure where the bank page does not settle the current rate', () => {
    for (const id of ['hdfc-home', 'hdfc-gold', 'axis-vehicle', 'bob-education']) {
      expect([row(id).roiMin, row(id).roiMax]).toEqual([null, null]);
      expect(loanRateText(row(id), 'mr')).toBe(RATE_ASK.mr);
      expect(loanRateText(row(id), 'en')).toBe(RATE_ASK.en);
    }
  });

  // Read on each lender's own page on 20 December 2026.
  it('shows the ICICI and Muthoot rates and the fees on the lender pages', () => {
    expect(loanRateText(row('icici-personal'), 'en')).toBe('10.25% – 16.50%');
    expect(loanRateText(row('muthoot-gold'), 'en')).toBe('9.60% – 24.00%');
    expect(['icici-personal', 'axis-vehicle', 'bob-education', 'muthoot-gold', 'hdfc-gold'].map((id) => row(id).processingFee)).toEqual([
      'Up to 2% + taxes', 'Up to 2% + GST', 'Nil up to ₹7.5L', '—', 'Up to 1% + taxes',
    ]);
  });

  it('names the lender when only one has a rate', () => {
    expect(loanRangeText(type('home'), 'en')).toBe('State Bank of India: 8.00% – 9.30%');
    expect(loanRangeText(type('gold'), 'en')).toBe('Muthoot Finance: 9.60% – 24.00%');
    expect(loanRangeText(type('personal'), 'mr')).toBe('ICICI Bank: 10.25% – 16.50%');
    expect(['vehicle', 'education'].map((t) => loanRangeText(type(t), 'mr'))).toEqual([RATE_ASK.mr, RATE_ASK.mr]);
    expect(loanRangeText([row('icici-personal'), row('muthoot-gold')], 'en')).toBe('9.60% – 24.00%');
  });

  it("prints the condition of Muthoot's lowest rate right next to it, on both pages", () => {
    expect(rateCondition(type('gold'), 'en')).toBe('9.60% only in one balance-transfer scheme, if interest is paid within 3 months; 24% without the rebate');
    expect(rateCondition(type('gold'), 'mr')).toMatch(/^9\.60% फक्त .*3 महिन्यांत.*24%$/);
    expect(rateCondition(type('home'), 'en')).toBeUndefined();
    expect(readFileSync('app/rates/page.tsx', 'utf8')).toContain('{l.condition && <p');
    expect(readFileSync('app/loans/page.tsx', 'utf8')).toContain('{s.condition && <p');
  });

  it('gives every loan row a source, a check date and both languages', () => {
    const site: Record<string, string> = {
      'icici-personal': 'https://www.icici.bank.in/', 'axis-vehicle': 'https://www.axis.bank.in/', 'bob-education': 'https://bankofbaroda.bank.in/',
      'muthoot-gold': 'https://www.muthootfinance.com/', 'hdfc-gold': 'https://www.hdfc.bank.in/',
    };
    expect(Object.keys(RATE_SOURCES).filter((k) => k.includes('-')).sort()).toEqual(Object.keys(site).sort());
    for (const l of loanProducts) {
      const s = sourceOf(l.id)!;
      expect(s, l.id).toBeDefined();
      expect(s.checkedOn).toBe('2026-12-20');
      expect(s.note.mr && s.note.en, l.id).toBeTruthy();
      if (l.loanType === 'home') expect(s.url).toBe(checkedBank(l)!.sourceUrl);
      else expect(s.url.startsWith(site[l.id]), l.id).toBe(true);
      // No figure shown: the note must say so
      if (l.roiMin === null && l.loanType !== 'home') expect(s.note.en, l.id).toContain('so no figure is shown');
    }
    expect(sourceOf('66f0c0ffee0000000000abcd')).toBeUndefined();
  });

  it('prints every loan rate through these helpers', () => {
    for (const f of ['app/loans/page.tsx', 'app/rates/page.tsx']) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).toMatch(/loanRangeText\(/);
      expect(src, f).not.toMatch(/\.roiM(in|ax)/);
      expect(src, f).toMatch(/<RateSourceNote rows=\{(loans|rows\.filter)/);
    }
  });
});
