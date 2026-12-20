// lib/rateSources.ts — where the FD and loan rates in lib/data.ts were read.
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

  // Loans
  'icici-personal': {
    note: {
      mr: 'दर उत्पन्न, क्रेडिट प्रोफाइल व नोकरीच्या प्रकारानुसार बदलतो. पानावर लागू तारीख नमूद नाही.',
      en: 'the rate depends on income, credit profile and employer. The page states no effective date.',
    },
    checkedOn: CHECKED,
    url: 'https://www.icici.bank.in/personal-banking/loans/personal-loan/personal-loan-interest-rates',
  },
  // The rate table says 8.85%–11.70%, the FAQ on the same page 8.90%–11.80%.
  'axis-vehicle': {
    note: {
      mr: 'बँकेच्या कार लोन पानावर दोन वेगळ्या दर-श्रेणी दिल्या आहेत, म्हणून आकडा दाखवलेला नाही. ₹700 + GST दस्तऐवज शुल्क वेगळे.',
      en: "the bank's car-loan page gives two different rate ranges, so no figure is shown. A documentation charge of ₹700 + GST is extra.",
    },
    checkedOn: CHECKED,
    url: 'https://www.axis.bank.in/loans/car-loan/interest-rates-charges',
  },
  // The printed rates still add up from the old BRLLR of 8.15%.
  'bob-education': {
    note: {
      mr: 'पानावरील शैक्षणिक कर्जाचे दर बँकेच्या 5 डिसेंबर 2026 पासूनच्या मूळ दराशी (BRLLR 8.65%) जुळत नाहीत, म्हणून आकडा दाखवलेला नाही. शुल्क Baroda Gyan योजनेसाठी.',
      en: "the education-loan rates on the page do not match the bank's base rate since 5 December 2026 (BRLLR 8.65%), so no figure is shown. The fee is for the Baroda Gyan scheme.",
    },
    checkedOn: CHECKED,
    url: 'https://bankofbaroda.bank.in/interest-rate-and-service-charges/retail-loans-interest-rates',
  },
  'muthoot-gold': {
    short: {
      mr: '9.60% फक्त एका balance-transfer योजनेत, व्याज 3 महिन्यांत भरल्यास; सवलत न मिळाल्यास 24%',
      en: '9.60% only in one balance-transfer scheme, if interest is paid within 3 months; 24% without the rebate',
    },
    note: {
      mr: 'दर योजना, रक्कम व शाखेच्या विभागानुसार बदलतो. पानावर लागू तारीख व प्रक्रिया शुल्क नमूद नाही.',
      en: 'The rate depends on the scheme, amount and branch region. The page states no effective date or processing fee.',
    },
    checkedOn: CHECKED,
    url: 'https://www.muthootfinance.com/gold-loan/schemes',
  },
  // The page gives only past figures (July–September 2026), not the rate on offer now.
  'hdfc-gold': {
    note: {
      mr: 'सध्याचा दर पानावर नमूद नाही; तिथे फक्त जुलै–सप्टेंबर 2026 मधील कर्जांची आकडेवारी आहे, म्हणून आकडा दाखवलेला नाही. मूल्यांकन शुल्क वेगळे.',
      en: 'the page does not state the current rate, only figures for loans given in July–September 2026, so no figure is shown. Valuation charges are extra.',
    },
    checkedOn: CHECKED,
    url: 'https://www.hdfc.bank.in/gold-loan/interest-rates-and-charges',
  },
};

/** Source of a row of lib/data.ts, or undefined for a database row. */
export function sourceOf(id: string): RateSource | undefined {
  const home = BANK_RATES.find((b) => `${b.id}-home` === id);
  if (home?.rateNote) return { note: home.rateNote, checkedOn: home.rateCheckedOn ?? home.verifiedOn, url: home.sourceUrl };
  return RATE_SOURCES[id];
}

/** The condition to print right next to the rate of these rows, if any. */
export const rateCondition = (rows: { id: string }[], lang: Lang): string | undefined =>
  rows.map((r) => sourceOf(r.id)?.short?.[lang]).find(Boolean);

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
