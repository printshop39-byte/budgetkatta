// lib/rateSources.ts — where the FD and loan rates in lib/data.ts were read.
//
// DATA RULE (same as lib/bankRates.ts): a figure is shown only when the lender's own
// page states it. Entries are keyed by the row id in lib/data.ts. Database rows have
// other ids, so they get no note. Home-loan rows take theirs from lib/bankRates.ts, and
// the lender comparison tables have their own list, LENDER_SOURCES.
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

/** Lenders in the comparison tables (lib/eduLenders.ts, personalLoanLenders.ts, womenLenders.ts). */
export const LENDER_SOURCES: Record<string, RateSource> = {
  credila: {
    note: {
      mr: 'कंपनीच्या दोन पानांवर सुरुवातीचा दर वेगवेगळा आहे (9.5% व 9.95%), म्हणून आकडा दाखवलेला नाही.',
      en: "two of the lender's own pages give different starting rates (9.5% and 9.95%), so no figure is shown.",
    },
    checkedOn: CHECKED,
    url: 'https://www.credila.com/education-loan-interest-rates-charges',
  },
  avanse: {
    note: {
      mr: 'भारतातील शिक्षणासाठी 10%, परदेशासाठी 10.25%, विनातारण कर्जासाठी 11% पासून. रक्कम कंपनीच्या Education Loan पानावरून. कमाल दर व लागू तारीख नमूद नाही.',
      en: "from 10% for study in India, 10.25% for study abroad and 11% for unsecured loans. The amount is from the lender's Education Loan page. No upper rate or effective date is stated.",
    },
    checkedOn: CHECKED,
    url: 'https://www.avanse.com/education-loan/interest-rate',
  },
  incred: {
    note: {
      mr: 'फक्त सुरुवातीचा दर; रक्कम परदेशी शिक्षणाच्या कर्जासाठी. कंपनीच्या Rate of Interest पानावर 10.5% – 18% आहे (1 डिसेंबर 2024 पासूनच्या नवीन मंजुरीसाठी).',
      en: "starting rate only; the amount is for study-abroad loans. The lender's Rate of Interest page gives 10.5% – 18% (for new sanctions since 1 December 2024).",
    },
    checkedOn: CHECKED,
    url: 'https://incred.com/education-loan/',
  },
  'sbi-edu': {
    note: {
      mr: 'बँकेचे दर-पान सर्वांना उघडत नाही, म्हणून दर, रक्कम व तारण दाखवलेले नाही. बँकेच्या site वर Interest Rates → Loan Schemes → Education Loan Scheme येथे पाहा.',
      en: "the bank's rate page does not open for everyone, so no figure is shown. On the bank's site, see Interest Rates → Loan Schemes → Education Loan Scheme.",
    },
    checkedOn: CHECKED,
    // The bank's main page: its education-loan rate page did not open for the site owner on 20 December 2026.
    url: 'https://sbi.bank.in/',
  },
  'bajaj-pl': {
    note: {
      mr: 'डिसेंबर 2026 पासून लागू. पानावरील शुल्क-तक्त्यात कमाल दर 31% आहे, दुसऱ्या तक्त्यात 30.5%.',
      en: "effective December 2026. The highest rate is 31% in the page's fee table and 30.5% in another table.",
    },
    checkedOn: CHECKED,
    url: 'https://www.bajajfinserv.in/personal-loan-processing-fees-and-interest-rates',
  },
  'tatacap-pl': {
    note: {
      mr: 'दर तुमच्या पात्रतेनुसार ठरतो. पानावर लागू तारीख नमूद नाही.',
      en: 'the rate depends on your eligibility. The page states no effective date.',
    },
    checkedOn: CHECKED,
    url: 'https://www.tatacapital.com/personal-loan/rates-and-charges.html',
  },
  'moneyview-pl': {
    note: {
      mr: 'फक्त सुरुवातीचा दर (दरमहा 1.16%); कर्ज भागीदार संस्थांकडून मिळते. पानावर कमाल दर व लागू तारीख नमूद नाही.',
      en: 'starting rate only (1.16% a month); loans come from its lending partners. The page states no upper rate or effective date.',
    },
    checkedOn: CHECKED,
    url: 'https://moneyview.in/personal-loan',
  },
  bajaj: {
    note: {
      mr: 'सरकारी हमीच्या ECLGS कर्जाचे दर वेगळे आहेत. पानावर लागू तारीख नमूद नाही.',
      en: 'rates for government-guaranteed ECLGS loans are different. The page states no effective date.',
    },
    checkedOn: CHECKED,
    url: 'https://www.bajajfinserv.in/business-loan',
  },
  tatacap: {
    note: {
      mr: 'फक्त सुरुवातीचा दर; कमाल दर व कमाल रक्कम कंपनीच्या पानांवर वेगवेगळी आहे. लागू तारीख नमूद नाही.',
      en: "starting rate only; the lender's pages give different upper rates and maximum amounts. No effective date is stated.",
    },
    checkedOn: CHECKED,
    url: 'https://www.tatacapital.com/business-loan/rates-and-charges.html',
  },
  lendingkart: {
    note: {
      mr: 'विनातारण व्यवसाय कर्जाचा वार्षिक दर. रक्कम कंपनीच्या Business Loan पानावरून. लागू तारीख नमूद नाही.',
      en: "yearly rate for unsecured business loans. The amount is from the lender's Business Loan page. No effective date is stated.",
    },
    checkedOn: CHECKED,
    url: 'https://www.lendingkart.com/legal-compliance/schedule-of-charges',
  },
};

/** Source of a row of lib/data.ts or of a lender table, or undefined for a database row. */
export function sourceOf(id: string): RateSource | undefined {
  const home = BANK_RATES.find((b) => `${b.id}-home` === id);
  if (home?.rateNote) return { note: home.rateNote, checkedOn: home.rateCheckedOn ?? home.verifiedOn, url: home.sourceUrl };
  return RATE_SOURCES[id] ?? LENDER_SOURCES[id];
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
