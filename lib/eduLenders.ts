// lib/eduLenders.ts — education-loan lenders for the comparison widget on
// /loans/students (Credila vs Avanse vs InCred vs SBI).
//
// Each `href` DEFAULTS to the lender's OFFICIAL website — a real, working link
// (so "Apply" is always honest). When you obtain a referral / affiliate link
// (e.g. via Cuelinks, INRDeals or the lender's own DSA/partner programme), set
// the matching env var (NEXT_PUBLIC_AFF_LENDER_*) to override it and earn the
// commission.
//
// ⚠️ Interest-rate / amount figures are INDICATIVE and change frequently. They
// are shown with a trailing '*' and the "verify on official site" note. Show only
// what the lender's own page states; its source, conditions and check date are in
// LENDER_SOURCES (lib/rateSources.ts). Update both and EDU_LENDERS_UPDATED together.
import type { Bi } from '@/types';

import { RATE_ASK } from './bankRates';

export const EDU_LENDERS_UPDATED = '20 December 2026';

// Single aggregator affiliate link (e.g. Paisabazaar / BankBazaar) that covers
// SBI + many private lenders under ONE referral URL. When set, it powers the
// "compare all" CTA and acts as the fallback for any lender that doesn't yet
// have its own direct affiliate link. Recommended first step for a new site.
export const EDU_AGGREGATOR_LINK = process.env.NEXT_PUBLIC_AFF_EDU_AGGREGATOR || '';

// Which of these lenders' loans count for the education-loan interest deduction. Banks
// qualify under the Act; other lenders only if the government has notified them.
// Credila: Notification 79/2010, S.O. 2564(E), 13 October 2010, kept in force by section
// 536(2)(j). Avanse: its filing of 31 July 2024 says it is not notified. InCred: none found.
export const EDU_TAX_NOTE: Bi = {
  mr: 'कलम 129 (पूर्वीचे कलम 80E) अंतर्गत करसवलत: SBI ही बँक आहे आणि Credila ही केंद्र सरकारने अधिसूचित केलेली वित्तीय संस्था आहे (अधिसूचना क्र. 79/2010), त्यामुळे त्यांच्या शिक्षण कर्जाच्या व्याजावर ही सवलत मिळू शकते. Avanse आणि InCred यांच्यासाठी अशी अधिसूचना आम्हाला आढळली नाही. कर्ज घेण्यापूर्वी संबंधित कर्जदात्याकडून अधिसूचना क्रमांक व पात्रतेची लेखी पुष्टी घ्यावी. सवलत तुमच्या वैयक्तिक पात्रतेवर आणि जुनी करप्रणाली निवडण्यावरही अवलंबून आहे; ही नोंद सवलतीची हमी नाही. तपासणी दिनांक: 20 डिसेंबर 2026.',
  en: 'Section 129 (formerly section 80E) tax benefit: SBI is a bank and Credila is a financial institution notified by the Central Government (Notification No. 79/2010), so interest on their education loans may qualify. We found no such notification for Avanse or InCred. Before you borrow, get the notification number and written confirmation of eligibility from the lender. The benefit also depends on your own eligibility and on choosing the old tax regime; this note is not a guarantee. Checked: 20 December 2026.',
};

export interface EduLender {
  id: string;
  name: string;
  href: string;
  rate: Bi; // व्याजदर श्रेणी
  maxAmount: Bi; // कमाल रक्कम
  collateral: Bi; // तारण
  highlight: Bi; // ठळक वैशिष्ट्य
}

export const eduLenders: EduLender[] = [
  {
    id: 'credila',
    name: 'Credila',
    href: process.env.NEXT_PUBLIC_AFF_LENDER_CREDILA || EDU_AGGREGATOR_LINK || 'https://www.credila.com',
    rate: RATE_ASK,
    maxAmount: { mr: 'गरजेनुसार (no cap)*', en: 'Need-based (no cap)*' },
    collateral: { mr: 'मोठ्या रकमेसाठी आवश्यक', en: 'For larger amounts' },
    highlight: { mr: 'परदेशी शिक्षणासाठी विशेषज्ञ', en: 'Specialist for abroad study' },
  },
  {
    id: 'avanse',
    name: 'Avanse',
    href: process.env.NEXT_PUBLIC_AFF_LENDER_AVANSE || EDU_AGGREGATOR_LINK || 'https://www.avanse.com',
    rate: { mr: '10% पासून*', en: 'From 10%*' },
    maxAmount: { mr: '₹2 कोटींपर्यंत*', en: 'Up to ₹2 crore*' },
    collateral: { mr: 'रकमेनुसार', en: 'Amount-dependent' },
    highlight: { mr: 'जलद प्रोसेसिंग', en: 'Fast processing' },
  },
  {
    id: 'incred',
    name: 'InCred',
    href: process.env.NEXT_PUBLIC_AFF_LENDER_INCRED || EDU_AGGREGATOR_LINK || 'https://www.incred.com',
    rate: { mr: '10.50% पासून*', en: 'From 10.50%*' },
    maxAmount: { mr: 'विनातारण ₹1.5 कोटींपर्यंत*', en: 'Collateral-free up to ₹1.5 crore*' },
    collateral: { mr: 'विनातारण पर्याय', en: 'Collateral-free option' },
    highlight: { mr: 'लवचिक परतफेड', en: 'Flexible repayment' },
  },
  {
    id: 'sbi-edu',
    name: 'SBI Global Ed-Vantage',
    href:
      process.env.NEXT_PUBLIC_AFF_LENDER_SBI_EDU ||
      EDU_AGGREGATOR_LINK ||
      'https://sbi.co.in/web/personal-banking/loans/education-loans',
    rate: RATE_ASK,
    maxAmount: { mr: 'बँकेशी संपर्क साधा', en: 'Check with bank' },
    collateral: { mr: 'बँकेशी संपर्क साधा', en: 'Check with bank' },
    highlight: { mr: 'सरकारी बँक', en: 'PSU bank' },
  },
];
