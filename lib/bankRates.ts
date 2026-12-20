// lib/bankRates.ts — home-loan bank comparison (blueprint §7).
//
// DATA RULE: figures are copied from the bank's OWN official page only, with the
// page URL and the date we read it. A field the page did not state is `null`
// and renders as "check with bank" — never guessed or filled from aggregators.
// Rates change; the UI always shows source + verifiedOn + terms. When a bank's
// current rate cannot be confirmed on its own page, use rateKind 'ask' with no
// number at all — never an old, estimated or third-party figure.
import type { Bi } from '@/lib/homeFinanceContent';

export type BankRate = {
  id: string;
  bank: string;
  /** Advertised rate range, % p.a. `null` = not stated on the official page. */
  rateMin: number | null;
  rateMax: number | null;
  /** Fee text as the bank states it. */
  fee: Bi | null;
  maxTenureYears: number | null;
  /** Terms / eligibility qualifiers stated by the bank. */
  terms: Bi;
  /**
   * 'range' = both ends stated; 'from' = only a starting ("onwards") rate. Never a personal offer.
   * 'ask' = current rate not confirmed on the official page: RATE_ASK is shown instead of a number.
   */
  rateKind: 'range' | 'from' | 'ask';
  /** Date/regime qualifier the bank attaches to the rate, if any. */
  rateNote?: Bi;
  /** Where the fee text was read, when it differs from sourceUrl. */
  feeSourceUrl?: string;
  sourceUrl: string;
  /** ISO date this entry was read from the source ('ask' entries: fees and terms only). */
  verifiedOn: string;
  /** 'ask' entries: ISO date we last tried, and failed, to confirm the rate. */
  rateCheckedOn?: string;
};

/** Shown in place of a number for 'ask' entries. */
export const RATE_ASK: Bi = { mr: 'दरासाठी बँकेशी संपर्क साधा', en: 'Check with bank' };

export const BANK_RATES: BankRate[] = [
  {
    id: 'bom',
    rateKind: 'range',
    rateNote: {
      mr: 'फ्लोटिंग, RLLR 8.80% शी जोडलेला. बँकेच्या पानावर लागू तारीख नमूद नाही.',
      en: 'Floating, linked to RLLR 8.80%. The bank page states no effective date.',
    },
    feeSourceUrl: 'https://bankofmaharashtra.bank.in/service-charges',
    bank: 'Bank of Maharashtra',
    rateMin: 7.75,
    rateMax: 10.4,
    fee: {
      mr: 'कर्जाच्या रकमेच्या 0.25% + लागू GST; कमाल ₹25,000. खाते हाताळणी शुल्क वेगळे: 0.10% (किमान ₹500, कमाल ₹11,000) + GST. पानावर सध्या माफी नमूद नाही.',
      en: '0.25% of the loan amount + applicable GST; maximum ₹25,000. Account-handling charge is separate: 0.10% (min ₹500, max ₹11,000) + GST. The page shows no current waiver.',
    },
    maxTenureYears: 30,
    terms: {
      mr: 'Maha Super Housing Loan, फ्लोटिंग (RLLR 8.80%). CIBIL 800+ पगारदार 7.75% ते CIBIL 600 खाली बिगर-पगारदार 10.40%. 0.05% व्याज सवलत फक्त CIBIL 725 खालील स्लॅबसाठी; 725 किंवा अधिक CIBIL ला सवलत नाही. 30 वर्षे किंवा वय 75 पर्यंत; प्रीपेमेंट/पार्ट-पेमेंट शुल्क नाही.',
      en: 'Maha Super Housing Loan, floating (RLLR 8.80%). 7.75% for CIBIL 800+ salaried up to 10.40% for CIBIL below 600 non-salaried. The 0.05% interest concession applies only below CIBIL 725; no concession for CIBIL 725 or above. Up to 30 years or age 75; no prepayment/part-payment charges.',
    },
    sourceUrl: 'https://bankofmaharashtra.bank.in/retail-interest-rates',
    verifiedOn: '2026-12-20',
  },
  {
    id: 'sbi',
    rateKind: 'range',
    rateNote: {
      mr: 'SBI च्या rate card नुसार 15 डिसेंबर 2026 पासून लागू. दर CIBIL score नुसार बदलतो; हा दर सर्व ग्राहकांना मिळेलच असे नाही.',
      en: "Per SBI's rate card, effective 15 December 2026. The rate varies with the CIBIL score; not every customer will get these rates.",
    },
    feeSourceUrl: 'https://homeloans.sbi.bank.in/downloads/Processing-Fee-Card-Rates.pdf',
    bank: 'State Bank of India',
    rateMin: 8.0,
    rateMax: 9.3,
    fee: {
      mr: 'कर्जाच्या 0.35% (पगारदार: किमान ₹5,000, कमाल ₹15,000; इतर: किमान ₹5,000, कमाल ₹18,000) + GST. बँकेच्या पानावर 31.12.2026 पर्यंत 50% सवलत (किमान ₹5,000 + GST) नमूद; Privilege व Shaurya कर्जांना प्रक्रिया शुल्क नाही (अटी लागू).',
      en: '0.35% of the loan (salaried: min ₹5,000, max ₹15,000; non-salaried: min ₹5,000, max ₹18,000) + GST. The bank page states a 50% waiver (minimum ₹5,000 + GST) valid up to 31.12.2026; Privilege and Shaurya loans carry no processing fee (T&C apply).',
    },
    maxTenureYears: null,
    terms: {
      mr: 'Home Loan (term loan) साठी; EBLR 8.65% शी जोडलेला. CIBIL 825 पेक्षा कमी असलेल्या बिगर-पगारदार ग्राहकांना 0.10% अधिक. Maxgain (overdraft) साठी दर वेगळे. अटी लागू.',
      en: 'For the Home Loan (term loan); linked to EBLR 8.65%. Non-salaried customers with a CIBIL score below 825 pay 0.10% more. Maxgain (overdraft) has separate rates. Terms apply.',
    },
    sourceUrl: 'https://homeloans.sbi.bank.in/downloads/HL_ROI.jpg',
    verifiedOn: '2026-12-20',
  },
  {
    id: 'hdfc',
    rateKind: 'ask',
    rateNote: {
      mr: 'सध्याचा दर बँकेच्या अधिकृत पानावरून निश्चित करता आला नाही, म्हणून आकडा दाखवलेला नाही.',
      en: 'We could not confirm the current rate on the bank\'s official page, so no figure is shown.',
    },
    bank: 'HDFC Bank',
    rateMin: null,
    rateMax: null,
    fee: {
      mr: 'पगारदार/व्यावसायिक: कर्जाच्या 0.50% पर्यंत किंवा ₹4,000 (जे जास्त) + कर. इतर स्वयंरोजगारित: 1.50% पर्यंत किंवा ₹5,000.',
      en: 'Salaried/professionals: up to 0.50% or ₹4,000 (higher) + taxes. Other self-employed: up to 1.50% or ₹5,000.',
    },
    maxTenureYears: 30,
    terms: {
      mr: 'दर Policy Repo Rate शी जोडलेला. कमाल कर्ज ₹10 कोटी; ₹30 लाखांपर्यंत 90%, ₹30–75 लाख 80%, त्यावर 75% मालमत्ता किंमत.',
      en: 'Linked to the Policy Repo Rate. Max loan ₹10 crore; 90% of cost up to ₹30L, 80% for ₹30–75L, 75% above.',
    },
    sourceUrl: 'https://homeloans.hdfc.bank.in/housing-loans/home-loans',
    verifiedOn: '2026-10-04',
    rateCheckedOn: '2026-12-20',
  },
  {
    id: 'icici',
    rateKind: 'from',
    rateNote: {
      mr: '8.50% फक्त pre-approved कर्जासाठी (digital platform, bureau score नुसार). सामान्य दर 9.25% – 10.55%, रक्कम व प्रोफाइलनुसार; repo rate (6.00%, 05.12.2026 पासून) शी जोडलेले. पानावर हे दर 31.12.2026 पर्यंत वैध असल्याचे नमूद — सध्याची स्थिती बँकेकडून तपासा.',
      en: '8.50% is only for pre-approved loans (digital platform, subject to bureau score). Standard rates are 9.25% – 10.55% by amount and profile, linked to the repo rate (6.00%, effective 05.12.2026). The page states these rates are valid till 31.12.2026 — confirm the current position with the bank.',
    },
    bank: 'ICICI Bank',
    rateMin: 8.5,
    rateMax: null,
    fee: {
      mr: 'बँकेच्या शुल्क तक्त्यानुसार कर्जाच्या 2% पर्यंत + कर. दरांच्या पानावर 0.5% + कर नमूद; तुम्हाला कोणते लागू ते बँकेकडून तपासा.',
      en: 'Up to 2% of the loan amount + taxes, per the bank fee schedule. The rates page states 0.5% + taxes; ask the bank which applies to you.',
    },
    feeSourceUrl: 'https://www.icici.bank.in/personal-banking/loans/home-loan/service-charges',
    maxTenureYears: 30,
    terms: {
      mr: 'Pre-approved कर्जाला digital platform द्वारे 8.50% पासून (अटी व bureau score लागू); हा दर सर्व अर्जदारांसाठी नाही. 30 वर्षांपर्यंत.',
      en: 'Pre-approved loans through the digital platform start at 8.50% (terms and bureau score apply); this is not a rate for all applicants. Up to 30 years.',
    },
    sourceUrl: 'https://www.icici.bank.in/personal-banking/loans/home-loan/interest-rates',
    verifiedOn: '2026-12-20',
  },
  {
    id: 'bob',
    // The page prints 7.40%–9.15% as "BRLLR − 0.75% to + 1.00%", which fits the old BRLLR of
    // 8.15%, not the 8.65% it states from 05.12.2026. No figure until the bank corrects it.
    rateKind: 'ask',
    rateNote: {
      mr: 'बँकेचा मूळ दर (BRLLR) 5 डिसेंबर 2026 पासून वाढला, पण पानावरील गृहकर्जाचे दर अजून जुन्या मूळ दरानुसार आहेत; म्हणून आकडा दाखवलेला नाही.',
      en: 'The bank raised its base rate (BRLLR) on 5 December 2026, but the home-loan rates on its page still follow the old one, so no figure is shown.',
    },
    bank: 'Bank of Baroda',
    rateMin: null,
    rateMax: null,
    fee: null,
    maxTenureYears: 30,
    terms: {
      mr: 'Baroda Home Loan, फ्लोटिंग. दर कर्ज रक्कम व CIBIL नुसार; क्रेडिट विमा न घेतल्यास दर थोडा अधिक. कमाल कर्ज ₹20 कोटी. शुल्क पानावर नमूद नाही.',
      en: 'Baroda Home Loan, floating. The rate depends on loan amount and CIBIL score; it is slightly higher if you do not take credit insurance. Max loan ₹20 crore. Fee not stated on the page.',
    },
    sourceUrl: 'https://bankofbaroda.bank.in/interest-rate-and-service-charges/retail-loans-interest-rates',
    verifiedOn: '2026-12-20',
    rateCheckedOn: '2026-12-20',
  },
];

/** Banks to add once their official page yields readable figures (none right now). */
export const BANKS_PENDING: { bank: string; sourceUrl: string }[] = [];

export const BANK_NOTE: Bi = {
  mr: 'भारतातील (महाराष्ट्रासाठी उपयुक्त) गृहकर्ज संस्थांची तुलना. दर बदलू शकतात. “पासून” दर म्हणजे सुरुवातीचा दर — तुमचा वैयक्तिक मंजूर दर नव्हे. वरील आकडे बँकेच्या अधिकृत पानावर दिसलेले आहेत; तुमचा प्रत्यक्ष दर कर्जाचा प्रकार, क्रेडिट प्रोफाइल (CIBIL), उत्पन्न, कर्ज रक्कम व इतर अटींनुसार बदलू शकतो. अर्जापूर्वी बँकेकडून खात्री करा.',
  en: 'Comparison of home-loan lenders in India (useful for Maharashtra). Rates change. A "from" rate is a starting rate, not your personal approved rate. Figures are as shown on each bank official page; your actual rate can vary by loan type, credit profile, income, loan size and other terms. Confirm with the bank before applying.',
};

/** Shown directly under the rate cards. */
export const BANK_DISCLAIMER: Bi = {
  mr: 'वरील दर बँकेच्या नियमांनुसार बदलत असतात. हे अंतिम किंवा बंधनकारक दर म्हणून ग्राह्य धरू नका. अर्ज करण्यापूर्वी बँकेकडून चालू दर व अटी तपासा.',
  en: 'The rates above change as per each bank rules. Do not treat them as final or binding rates. Check the current rate and terms with the bank before applying.',
};

export function formatRateRange(min: number | null, max: number | null): string {
  const f = (n: number) => n.toFixed(2);
  if (min === null && max === null) return '—';
  if (max === null) return `${f(min as number)}% +`;
  if (min === null) return `≤ ${f(max)}%`;
  return `${f(min)}% – ${f(max)}%`;
}
