import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { RATE_ASK } from './bankRates';
import { EDU_LENDERS_UPDATED, eduLenders } from './eduLenders';
import { PL_LENDERS_UPDATED, personalLoanLenders } from './personalLoanLenders';
import { LENDER_SOURCES, RATE_SOURCES, sourceOf } from './rateSources';
import { womenHomeLoanPerks } from './schemes';
import { WOMEN_LENDERS_UPDATED, womenLenders } from './womenLenders';

const all = [...eduLenders, ...personalLoanLenders, ...womenLenders];
const row = (id: string) => all.find((l) => l.id === id)!;

// Read on each lender's own page on 20 December 2026: rate mr/en, maximum amount mr/en.
const READ: Record<string, [string, string, string, string]> = {
  credila: [RATE_ASK.mr, RATE_ASK.en, 'गरजेनुसार (no cap)*', 'Need-based (no cap)*'],
  avanse: ['10% पासून*', 'From 10%*', '₹2 कोटींपर्यंत*', 'Up to ₹2 crore*'],
  incred: ['10.50% पासून*', 'From 10.50%*', 'विनातारण ₹1.5 कोटींपर्यंत*', 'Collateral-free up to ₹1.5 crore*'],
  'sbi-edu': [RATE_ASK.mr, RATE_ASK.en, 'बँकेशी संपर्क साधा', 'Check with bank'],
  'bajaj-pl': ['10% पासून*', 'From 10%*', '₹75 लाखांपर्यंत*', 'Up to ₹75 lakh*'],
  'tatacap-pl': ['10.99% – 33%*', '10.99% – 33%*', '₹35 लाखांपर्यंत*', 'Up to ₹35 lakh*'],
  'moneyview-pl': ['14% पासून*', 'From 14%*', '₹10 लाखांपर्यंत*', 'Up to ₹10 lakh*'],
  bajaj: ['12% – 23.50%*', '12% – 23.50%*', '₹2 कोटींपर्यंत*', 'Up to ₹2 crore*'],
  tatacap: ['12% पासून*', 'From 12%*', 'संस्थेकडे तपासा', 'Check with lender'],
  lendingkart: ['13.5% – 35%*', '13.5% – 35%*', '₹50 लाखांपर्यंत*', 'Up to ₹50 lakh*'],
};

// The lender's own site, and the figures its note must give in both languages.
const SOURCE: Record<string, [string, string[]]> = {
  credila: ['https://www.credila.com/', ['9.5%', '9.95%']],
  avanse: ['https://www.avanse.com/', ['10%', '10.25%', '11%']],
  incred: ['https://incred.com/', ['10.5%', '18%']],
  'sbi-edu': ['https://sbi.bank.in/', []],
  'bajaj-pl': ['https://www.bajajfinserv.in/', ['31%', '30.5%']],
  'tatacap-pl': ['https://www.tatacapital.com/personal-loan/', []],
  'moneyview-pl': ['https://moneyview.in/', ['1.16%']],
  bajaj: ['https://www.bajajfinserv.in/business-loan', []],
  tatacap: ['https://www.tatacapital.com/business-loan/', []],
  lendingkart: ['https://www.lendingkart.com/', []],
};

describe('lender tables on the education-loan and women-loan pages', () => {
  it('shows the rates and amounts on the lender pages', () => {
    expect(Object.fromEntries(all.map((l) => [l.id, [l.rate.mr, l.rate.en, l.maxAmount.mr, l.maxAmount.en]]))).toEqual(READ);
    expect([EDU_LENDERS_UPDATED, PL_LENDERS_UPDATED, WOMEN_LENDERS_UPDATED]).toEqual(Array(3).fill('20 December 2026'));
  });

  it('claims nothing the lender page does not support', () => {
    expect(row('credila').name).toBe('Credila');
    expect(row('sbi-edu').collateral).toEqual({ mr: 'बँकेशी संपर्क साधा', en: 'Check with bank' });
    expect(row('sbi-edu').highlight).toEqual({ mr: 'सरकारी बँक', en: 'PSU bank' });
    expect(row('moneyview-pl').highlight).toEqual({ mr: 'किमान CIBIL 650', en: 'Minimum CIBIL 650' });
  });

  it('gives every lender a source, a check date and both languages', () => {
    expect(Object.keys(LENDER_SOURCES).sort()).toEqual(all.map((l) => l.id).sort());
    // One id must never pick up the source of another table
    expect(Object.keys(LENDER_SOURCES).filter((k) => k in RATE_SOURCES)).toEqual([]);
    for (const l of all) {
      const s = sourceOf(l.id)!;
      const [site, figures] = SOURCE[l.id];
      expect(s.checkedOn, l.id).toBe('2026-12-20');
      expect(s.url.startsWith(site), l.id).toBe(true);
      for (const note of [s.note.mr, s.note.en]) expect(note.match(/\d+(\.\d+)?%/g) ?? [], l.id).toEqual(figures);
      // No figure shown: the note must say so, and only then
      expect(s.note.en.includes('so no figure is shown'), l.id).toBe(l.rate === RATE_ASK);
      expect(/दाखवलेल(ा|े) नाही/.test(s.note.mr), l.id).toBe(l.rate === RATE_ASK);
    }
  });

  it('sends SBI education-loan visitors to the main page and says where the rates are', () => {
    const { url, note } = LENDER_SOURCES['sbi-edu'];
    expect(url).toBe('https://sbi.bank.in/');
    for (const text of [note.mr, note.en]) expect(text).toContain('Interest Rates → Loan Schemes → Education Loan Scheme');
  });

  it('prints the sources below the table and keeps the ad label and sponsored links', () => {
    const src = readFileSync('components/schemes/LenderComparison.tsx', 'utf8');
    expect(src).toContain('<RateSourceNote rows={lenders.map((l) => ({ id: l.id, bankName: l.name }))}');
    expect(src.match(/rel="sponsored noopener noreferrer"/g)).toHaveLength(2);
    expect(src).toContain("{mr ? 'जाहिरात' : 'Ad'}");
  });

  it('gives no unconfirmed concession for women at SBI or HDFC', () => {
    const perk = womenHomeLoanPerks.find((p) => p.title.en === 'Lower interest rate')!;
    expect(perk.detail.mr).toMatch(/SBI व HDFC Bank .* बँकेशी संपर्क साधा\.$/);
    expect(perk.detail.en).toMatch(/at SBI and HDFC Bank, check with the bank\.$/);
    expect(perk.detail.mr + perk.detail.en).not.toMatch(/[\d०-९]/);
  });
});
