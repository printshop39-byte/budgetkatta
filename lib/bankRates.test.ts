import { describe, it, expect } from 'vitest';
import { BANK_RATES, RATE_ASK, formatRateRange } from './bankRates';

describe('BANK_RATES integrity', () => {
  it('every entry has an https official source and ISO verification date', () => {
    for (const b of BANK_RATES) {
      expect(b.sourceUrl).toMatch(/^https:\/\//);
      expect(b.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(b.terms.mr.length).toBeGreaterThan(0);
    }
  });
  it('rate ranges are sane', () => {
    for (const b of BANK_RATES) {
      if (b.rateMin !== null && b.rateMax !== null) expect(b.rateMin).toBeLessThanOrEqual(b.rateMax);
    }
  });
});

describe('formatRateRange', () => {
  it('formats closed, open-ended and unknown ranges', () => {
    expect(formatRateRange(7.75, 13.2)).toBe('7.75% – 13.20%');
    expect(formatRateRange(8.5, null)).toBe('8.50% +');
    expect(formatRateRange(null, null)).toBe('—');
  });
});

describe('ICICI headline rate is qualified', () => {
  it('the 8.50% starting rate carries a note pointing to the standard 9.25% rate', () => {
    const icici = BANK_RATES.find((b) => b.id === 'icici');
    expect(icici?.rateMin).toBe(8.5);
    expect(icici?.rateNote?.en).toMatch(/pre-approved/i);
    expect(icici?.rateNote?.en).toMatch(/9\.25%/);
    expect(icici?.rateNote?.mr).toMatch(/9\.25%/);
  });
});

describe('banks whose current rate is not confirmed', () => {
  const ask = BANK_RATES.filter((b) => b.rateKind === 'ask');
  it('HDFC and Bank of Baroda ask the visitor to check with the bank', () => {
    expect(ask.map((b) => b.id).sort()).toEqual(['bob', 'hdfc']);
    expect(RATE_ASK).toEqual({ mr: 'दरासाठी बँकेशी संपर्क साधा', en: 'Check with bank' });
  });
  it('carry no rate figure anywhere, and say when the rate was checked', () => {
    for (const b of ask) {
      expect([b.rateMin, b.rateMax]).toEqual([null, null]);
      expect(b.rateCheckedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const s of [b.rateNote?.mr, b.rateNote?.en, b.terms.mr, b.terms.en]) expect(s).not.toMatch(/\d\.\d+ ?%/);
    }
  });
  it('every other bank shows a figure', () => {
    for (const b of BANK_RATES) if (b.rateKind !== 'ask') expect(b.rateMin).not.toBeNull();
  });
});

describe('figures read on the official pages on 20 December 2026', () => {
  const shown = (id: string) => {
    const b = BANK_RATES.find((x) => x.id === id)!;
    return [b.rateKind, formatRateRange(b.rateMin, b.rateMax), b.verifiedOn];
  };
  it('Bank of Maharashtra, SBI and ICICI show exactly those rates', () => {
    expect(shown('bom')).toEqual(['range', '7.75% – 10.40%', '2026-12-20']);
    expect(shown('sbi')).toEqual(['range', '8.00% – 9.30%', '2026-12-20']);
    expect(shown('icici')).toEqual(['from', '8.50% +', '2026-12-20']);
  });
  it('no pre-hike figure is left in any text', () => {
    expect(JSON.stringify(BANK_RATES)).not.toMatch(/RLLR 8\.05%|7\.00%|9\.65%|7\.25%|7\.55%|7\.20%|13\.2/);
  });
});
