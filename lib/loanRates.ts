// lib/loanRates.ts — rate text for the loan rows on /loans and /rates.
// A row without a confirmed rate (roiMin/roiMax null) shows RATE_ASK, never a number.
import type { LoanProduct } from '@/types';

import { BANK_RATES, RATE_ASK, formatRateRange, type BankRate } from './bankRates';

type Lang = 'mr' | 'en';

/** The checked lib/bankRates.ts entry behind a home-loan row of lib/data.ts. Database rows have other ids, so they match nothing. */
export const checkedBank = (l: LoanProduct): BankRate | undefined => BANK_RATES.find((b) => `${b.id}-home` === l.id);

const hasRate = (l: LoanProduct) => typeof l.roiMin === 'number' && typeof l.roiMax === 'number';

export function loanRateText(l: LoanProduct, lang: Lang): string {
  if (!hasRate(l)) return RATE_ASK[lang];
  return checkedBank(l) ? formatRateRange(l.roiMin, l.roiMax) : `${l.roiMin}%–${l.roiMax}%`;
}

/** Range over the rows of one loan type. When only one of several banks has a rate it is named, so its rate does not read as every bank's. */
export function loanRangeText(rows: LoanProduct[], lang: Lang, dash = '–'): string {
  const known = rows.filter(hasRate);
  if (!known.length) return RATE_ASK[lang];
  if (known.length === 1 && rows.length > 1) return `${known[0].bankName}: ${loanRateText(known[0], lang)}`;
  return `${Math.min(...known.map((r) => r.roiMin as number))}%${dash}${Math.max(...known.map((r) => r.roiMax as number))}%`;
}
