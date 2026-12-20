import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { BANK_RATES, RATE_ASK } from './bankRates';
import { loanProducts } from './data';
import { checkedBank, loanRangeText, loanRateText } from './loanRates';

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

  it('shows no figure for HDFC, whose page could not be read', () => {
    for (const id of ['hdfc-home', 'hdfc-gold']) {
      expect([row(id).roiMin, row(id).roiMax]).toEqual([null, null]);
      expect(loanRateText(row(id), 'mr')).toBe(RATE_ASK.mr);
      expect(loanRateText(row(id), 'en')).toBe(RATE_ASK.en);
    }
  });

  it('names the bank when only one of several has a rate', () => {
    expect(loanRangeText(type('home'), 'en')).toBe('State Bank of India: 8.00% – 9.30%');
    expect(loanRangeText(type('gold'), 'en')).toBe('Muthoot Finance: 9%–22%');
    expect(loanRangeText([row('hdfc-home')], 'mr')).toBe(RATE_ASK.mr);
  });

  it('leaves the other loan types as they were', () => {
    expect(['personal', 'vehicle', 'education'].map((t) => loanRangeText(type(t), 'en'))).toEqual(['10.5%–16%', '9.1%–12%', '8.15%–10.6%']);
  });

  it('prints every loan rate through these helpers', () => {
    for (const f of ['app/loans/page.tsx', 'app/rates/page.tsx']) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).toMatch(/loanRangeText\(/);
      expect(src, f).not.toMatch(/\.roiM(in|ax)/);
    }
  });
});
