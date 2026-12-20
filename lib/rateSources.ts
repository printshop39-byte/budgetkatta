// lib/rateSources.ts — where the FD rates in lib/data.ts were read.
//
// DATA RULE (same as lib/bankRates.ts): a figure is shown only when the lender's own
// page states it. Entries are keyed by the row id in lib/data.ts. Database rows have
// other ids, so they get no note. Home-loan rows take theirs from lib/bankRates.ts.
import type { Bi } from '@/lib/homeFinanceContent';
import type { FDRate, FDRateRow } from '@/types';

import { BANK_RATES, RATE_ASK } from './bankRates';

type Lang = keyof Bi;

export type RateSource = {
  /** Effective date and conditions, or why no figure is shown. */
  note: Bi;
  /** A condition that must sit right next to the rate. */
  short?: Bi;
  /** ISO date the page was read. */
  checkedOn: string;
  url: string;
};

const CHECKED = '2026-12-20';

export const RATE_SOURCES: Record<string, RateSource> = {
  // Fixed deposits below ₹3 crore
  sbi: {
    note: {
      mr: '15 डिसेंबर 2026 पासून लागू. ₹3 कोटींपेक्षा कमी ठेव. “3 वर्षे” = 3 ते 5 वर्षांपेक्षा कमी; “5 वर्षे” = 5 ते 10 वर्षे, ज्येष्ठ दरात SBI We-care योजनेचे अतिरिक्त 0.50% धरून. 777 दिवस = Sapta Nidhi-777 योजना; तिच्या ज्येष्ठ दराचा आकडा पानावर नाही.',
      en: 'effective 15 December 2026. Deposits below ₹3 crore. "3 years" covers 3 to less than 5 years; "5 years" covers 5 to 10 years, and its senior rate includes the extra 0.50% of the SBI We-care scheme. 777 days is the Sapta Nidhi-777 scheme; the page gives no figure for its senior rate.',
    },
    checkedOn: CHECKED,
    url: 'https://sbi.bank.in/web/interest-rates/deposit-rates/retail-domestic-term-deposits',
  },
  hdfc: {
    note: {
      mr: '16 डिसेंबर 2026 पासून लागू. ₹3 कोटींपेक्षा कमी ठेव. “3 वर्षे” = 2 वर्षे 1 दिवस ते 3 वर्षे; “5 वर्षे” = 3 वर्षे 1 दिवस ते 5 वर्षे. ज्येष्ठ दर NRI ठेवींना लागू नाही.',
      en: 'effective 16 December 2026. Deposits below ₹3 crore. "3 years" covers 2 years 1 day to 3 years; "5 years" covers 3 years 1 day to 5 years. Senior rates do not apply to NRIs.',
    },
    checkedOn: CHECKED,
    url: 'https://www.hdfc.bank.in/interest-rates',
  },
  icici: {
    note: {
      mr: '19 डिसेंबर 2026 पासून लागू. ₹3 कोटींपेक्षा कमी ठेव, मुदतपूर्व पैसे काढण्याच्या सुविधेसह. “3 वर्षे” = 2 वर्षे 1 दिवस ते 3 वर्षे; “5 वर्षे” = 3 वर्षे 1 दिवस ते 5 वर्षे.',
      en: 'effective 19 December 2026. Deposits below ₹3 crore with premature withdrawal allowed. "3 years" covers 2 years 1 day to 3 years; "5 years" covers 3 years 1 day to 5 years.',
    },
    checkedOn: CHECKED,
    url: 'https://www.icici.bank.in/personal-banking/deposits/fixed-deposit/fd-interest-rates',
  },
  bob: {
    note: {
      mr: '14 डिसेंबर 2026 पासून लागू. ₹3 कोटींपेक्षा कमी देशांतर्गत ठेव. 555 दिवस = bob Golden Goal योजना. “3 वर्षे” = 2 वर्षांपेक्षा जास्त ते 3 वर्षे; “5 वर्षे” = 3 वर्षांपेक्षा जास्त ते 5 वर्षे. ज्येष्ठ दर फक्त निवासी ज्येष्ठ नागरिकांसाठी.',
      en: 'effective 14 December 2026. Domestic deposits below ₹3 crore. 555 days is the bob Golden Goal scheme. "3 years" covers above 2 and up to 3 years; "5 years" covers above 3 and up to 5 years. Senior rates are for resident senior citizens only.',
    },
    checkedOn: CHECKED,
    url: 'https://bankofbaroda.bank.in/interest-rate-and-service-charges/deposits-interest-rates/fixed-deposits-callable-and-non-callable-upto-ten-crores',
  },
  kotak: {
    note: {
      mr: '15 डिसेंबर 2026 पासून लागू. ₹3 कोटींपेक्षा कमी ठेव, मुदतपूर्व पैसे काढण्याच्या सुविधेसह. “2 वर्षे” = 2 ते 3 वर्षांपेक्षा कमी. ज्येष्ठ दर NRO/NRE ठेवींना लागू नाही.',
      en: 'effective 15 December 2026. Deposits below ₹3 crore with premature withdrawal allowed. "2 years" covers 2 to less than 3 years. Senior rates do not apply to NRO/NRE deposits.',
    },
    checkedOn: CHECKED,
    url: 'https://www.kotak.bank.in/en/personal-banking/deposits/fixed-deposit/fixed-deposit-interest-rate.html',
  },
};

/** Source of a row of lib/data.ts, or undefined for a database row. */
export function sourceOf(id: string): RateSource | undefined {
  const home = BANK_RATES.find((b) => `${b.id}-home` === id);
  if (home?.rateNote) return { note: home.rateNote, checkedOn: home.rateCheckedOn ?? home.verifiedOn, url: home.sourceUrl };
  return RATE_SOURCES[id];
}

/** Highest regular rate of a bank, or null when it has no rates. */
export const bestFdRow = (b: FDRate): FDRateRow | null =>
  b.rates.reduce<FDRateRow | null>((a, r) => (!a || r.regularRate > a.regularRate ? r : a), null);

export const fdRateText = (rate: number | null | undefined, lang: Lang): string =>
  typeof rate === 'number' ? `${rate.toFixed(2)}%` : RATE_ASK[lang];

/** "3 years" → "3 वर्षे" for the Marathi page. */
export const tenureText = (label: string, lang: Lang): string =>
  lang === 'mr' ? label.replace(/\byears$/, 'वर्षे').replace(/\byear$/, 'वर्ष').replace(/\bdays$/, 'दिवस') : label;

/**
 * Tenure for the compare drawer. The drawer marks the larger leading number as "Best",
 * so "555 days" would beat "3 years"; starting with a word leaves tenures unmarked.
 */
export const compareTenure = (label: string, lang: Lang): string =>
  `${lang === 'mr' ? 'मुदत' : 'For'} ${tenureText(label, lang)}`;
