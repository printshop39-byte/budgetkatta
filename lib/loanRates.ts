// lib/loanRates.ts — rate text for the loan rows on /loans and /rates.
// A row without a confirmed rate (roiMin/roiMax null) shows RATE_ASK, never a number.
import type { LoanProduct } from '@/types';

import { BANK_RATES, RATE_ASK, formatRateRange, type BankRate } from './bankRates';

type Lang = 'mr' | 'en';

/** The checked lib/bankRates.ts entry behind a home-loan row of lib/data.ts. Database rows have other ids, so they match nothing. */
export const checkedBank = (l: LoanProduct): BankRate | undefined => BANK_RATES.find((b) => `${b.id}-home` === l.id);

const hasRate = (l: LoanProduct) => typeof l.roiMin === 'number' && typeof l.roiMax === 'number';

export function loanRateText(l: LoanProduct, lang: Lang): string {
  return hasRate(l) ? formatRateRange(l.roiMin, l.roiMax) : RATE_ASK[lang];
}

/** Range over the rows of one loan type. When only one lender has a rate it is named, so its rate does not read as every lender's. */
export function loanRangeText(rows: LoanProduct[], lang: Lang): string {
  const known = rows.filter(hasRate);
  if (!known.length) return RATE_ASK[lang];
  if (known.length === 1) return `${known[0].bankName}: ${loanRateText(known[0], lang)}`;
  return formatRateRange(Math.min(...known.map((r) => r.roiMin as number)), Math.max(...known.map((r) => r.roiMax as number)));
}
