'use client';
import { useState } from 'react';
import { Download, Check, Loader2, Building2, Info } from 'lucide-react';
import PageShell from '@/components/shared/PageShell';
import { useLanguageStore } from '@/store/languageStore';
import { getTranslation } from '@/lib/i18n';
import { useRemoteData } from '@/lib/useRemoteData';
import { fdRates, loanProducts } from '@/lib/data';
import { loanRangeText } from '@/lib/loanRates';
import { bestFdRow, fdRateText, rateCondition, sourceOf, tenureText } from '@/lib/rateSources';
import DataSourceBadge from '@/components/shared/DataSourceBadge';
import RateSourceNote from '@/components/shared/RateSourceNote';
import FDCalculator from '@/components/calculators/FDCalculator';
import EMICalculator from '@/components/calculators/EMICalculator';
import SIPCalculator from '@/components/calculators/SIPCalculator';
import type { FDRate, LoanProduct } from '@/types';

const loanKey: Record<string, string> = {
  home: 'loan.home',
  personal: 'loan.personal',
  business: 'loan.business',
  vehicle: 'loan.vehicle',
  education: 'loan.education',
  gold: 'loan.gold',
};

// City-wise real-estate & rent benchmarks (indicative market figures, ₹).
// plotPerSqft / officePerSqft / shopPerSqft are per sq.ft.; homeRent2bhk is
// a monthly figure for a typical 2 BHK flat.
type RealEstateRow = {
  city: { en: string; mr: string };
  plotPerSqft: number;
  homeRent2bhk: number;
  officePerSqft: number;
  shopPerSqft: number;
};

const realEstateRates: RealEstateRow[] = [
  { city: { en: 'Mumbai', mr: 'मुंबई' }, plotPerSqft: 32000, homeRent2bhk: 55000, officePerSqft: 130, shopPerSqft: 320 },
  { city: { en: 'Pune', mr: 'पुणे' }, plotPerSqft: 9500, homeRent2bhk: 28000, officePerSqft: 75, shopPerSqft: 180 },
  { city: { en: 'Nagpur', mr: 'नागपूर' }, plotPerSqft: 4200, homeRent2bhk: 16000, officePerSqft: 45, shopPerSqft: 110 },
  { city: { en: 'Nashik', mr: 'नाशिक' }, plotPerSqft: 3800, homeRent2bhk: 14000, officePerSqft: 40, shopPerSqft: 95 },
  { city: { en: 'Aurangabad', mr: 'छत्रपती संभाजीनगर' }, plotPerSqft: 3500, homeRent2bhk: 12500, officePerSqft: 38, shopPerSqft: 90 },
  { city: { en: 'Kolhapur', mr: 'कोल्हापूर' }, plotPerSqft: 3200, homeRent2bhk: 11500, officePerSqft: 35, shopPerSqft: 85 },
  { city: { en: 'Thane', mr: 'ठाणे' }, plotPerSqft: 18500, homeRent2bhk: 38000, officePerSqft: 95, shopPerSqft: 230 },
];

const toDevanagariDigits = (s: string) => s.replace(/[0-9]/g, (d) => '०१२३४५६७८९'[Number(d)]);

// Indian numbering system (lakh/crore grouping), with Devanagari numerals for mr.
const formatINR = (n: number, language: 'mr' | 'en') => {
  const grouped = Math.round(n).toLocaleString('en-IN');
  return `₹${language === 'mr' ? toDevanagariDigits(grouped) : grouped}`;
};

export default function RatesPage() {
  const { language } = useLanguageStore();
  const t = getTranslation(language);

  // Real-estate report download state: idle → downloading → done.
  const [reportState, setReportState] = useState<'idle' | 'downloading' | 'done'>('idle');

  // Aggregate the real-estate matrix into a CSV file and trigger a download,
  // with a brief amber loading → success state on the button.
  const handleDownloadReport = () => {
    if (reportState === 'downloading') return;
    setReportState('downloading');

    const header = ['City', 'Open Plot (Per Sq.Ft.)', 'Home Rent (2 BHK)', 'Office Rent (Per Sq.Ft.)', 'Commercial Rent (Shop Front)'];
    const rows = realEstateRates.map((r) => [
      r.city.en,
      r.plotPerSqft,
      r.homeRent2bhk,
      r.officePerSqft,
      r.shopPerSqft,
    ]);
    const csv = [header, ...rows].map((line) => line.join(',')).join('\n');
    const content = `BudgetKatta — Real Estate & Rent Tracker (Maharashtra)\nAll figures in INR. Indicative benchmark rates.\n\n${csv}\n`;

    // Small delay so the loading state is perceptible, then download + success.
    setTimeout(() => {
      const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'budgetkatta-real-estate-rates.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setReportState('done');
      setTimeout(() => setReportState('idle'), 2500);
    }, 600);
  };

  const { data: fds, source, updatedAt } = useRemoteData<FDRate>('/api/fd', fdRates);
  const { data: loans } = useRemoteData<LoanProduct>('/api/loans', loanProducts);

  // Top FD rate per bank, highest first; a bank without a rate comes last.
  const fdTop = fds
    .map((b) => ({ bank: b.bankName, best: bestFdRow(b) }))
    .sort((a, b) => (b.best?.regularRate ?? -1) - (a.best?.regularRate ?? -1))
    .slice(0, 6);

  // Loan ROI range per type.
  const loanRanges = Object.keys(loanKey)
    .map((type) => {
      const rows = loans.filter((l) => l.loanType === type);
      if (!rows.length) return null;
      return { type, text: loanRangeText(rows, language), condition: rateCondition(rows, language) };
    })
    .filter(Boolean) as { type: string; text: string; condition?: string }[];

  return (
    <PageShell titleKey="rates.title" subtitleKey="rates.subtitle">
      <div className="space-y-10">
        {/* FD highest */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-200">{t('rates.fd_title')}</h2>
            {/* Checked rows carry their own source and date below the table */}
            {!fds.every((b) => sourceOf(b.id)) && <DataSourceBadge source={source} updatedAt={updatedAt} />}
          </div>
          <div className="overflow-x-auto glass-card p-0">
            <table className="w-full min-w-[360px] text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-left text-slate-400">
                  <th className="p-3 font-medium">{t('fd.col_bank')}</th>
                  <th className="p-3 font-medium">{t('fd.col_tenure')}</th>
                  <th className="p-3 font-medium">{t('fd.col_regular')}</th>
                </tr>
              </thead>
              <tbody>
                {fdTop.map((r) => (
                  <tr key={r.bank} className="border-b border-slate-800">
                    <td className="p-3 text-slate-200 font-deva">{r.bank}</td>
                    <td className="p-3 text-slate-400 font-deva">{r.best ? tenureText(r.best.tenureLabel, language) : '—'}</td>
                    <td className="p-3 font-bold text-bk-gold">{fdRateText(r.best?.regularRate, language)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <RateSourceNote rows={fds} className="mt-3" />
        </section>

        {/* Loan ranges */}
        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-slate-200">{t('rates.loan_title')}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {loanRanges.map((l) => (
              <div key={l.type} className="glass-card p-4 text-center">
                <p className="text-sm text-slate-400 font-deva">{t(loanKey[l.type])}</p>
                <p className="mt-1 font-display text-lg font-bold text-bk-gold">
                  {l.text}
                </p>
                {l.condition && <p className="mt-1 text-xs text-slate-400 font-deva">{l.condition}</p>}
              </div>
            ))}
          </div>
          <RateSourceNote rows={loans} className="mt-3" />
        </section>

        {/* Market information */}
        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-slate-200">{t('rates.market_title')}</h2>

          {/* Official RBI Repo Rate */}
          <div className="mt-4 glass-card relative overflow-hidden p-6">
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-400/10 blur-2xl" />
            <div className="relative flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-amber-400 font-deva">
                  {language === 'mr' ? 'चालू रेपो दर' : 'Official RBI Repo Rate'}
                </p>
                <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-400 font-deva">
                  {language === 'mr'
                    ? 'हा दर थेट गृहकर्ज आणि वैयक्तिक कर्जाच्या EMI वर परिणाम करतो.'
                    : 'This rate directly influences your Home and Personal Loan EMIs.'}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <span className="font-display text-4xl font-extrabold text-bk-gold">6.00%</span>
                <p className="mt-1 text-[11px] text-slate-500 font-deva">
                  {language === 'mr'
                    ? '४ डिसेंबर २०२६ पासून लागू · तपासणी २० डिसेंबर २०२६ · '
                    : 'Effective 4 December 2026 · checked 20 December 2026 · '}
                  <a href="https://www.rbi.org.in/scripts/NotificationUser.aspx?Id=13776&Mode=0" target="_blank" rel="noopener noreferrer" className="text-slate-400 underline">
                    {language === 'mr' ? 'स्रोत: RBI' : 'Source: RBI'}
                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* No gold or silver price of ours: the old ones had no source */}
          <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-[0_8px_30px_rgba(0,0,0,0.3)]">
            <h3 className="mb-2 font-display text-lg font-bold text-slate-200 font-deva">
              {language === 'mr' ? 'सोने-चांदीचे दर' : 'Gold and silver prices'}
            </h3>
            <p className="text-sm leading-relaxed text-slate-400 font-deva">
              {language === 'mr'
                ? 'आम्ही सध्या सोने-चांदीचे दर दाखवत नाही. आजचा दर '
                : 'We do not show gold or silver prices at present. Check '}
              <a href="https://ibjarates.com/" target="_blank" rel="noopener noreferrer" className="underline">
                IBJA
              </a>
              {language === 'mr' ? ' वर पाहा किंवा सराफाला विचारा.' : " or ask your jeweller for today's rate."}
            </p>
          </div>
        </section>

        {/* Real Estate & Rent Tracker */}
        <section>
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-[0_8px_30px_rgba(0,0,0,0.3)]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Building2 className="h-6 w-6 text-bk-gold" />
                <h2 className="font-display text-xl font-bold text-slate-200 font-deva">
                  {language === 'mr' ? 'रिअल इस्टेट आणि भाडे कट्टा' : 'Real Estate & Rent Tracker'}
                </h2>
              </div>
              <button
                onClick={handleDownloadReport}
                disabled={reportState === 'downloading'}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all font-deva ${
                  reportState === 'done'
                    ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300'
                    : 'border-amber-400/40 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20 hover:shadow-[0_0_22px_rgba(251,191,36,0.25)]'
                } disabled:opacity-70`}
              >
                {reportState === 'downloading' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : reportState === 'done' ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {reportState === 'downloading'
                  ? language === 'mr'
                    ? 'तयार होत आहे…'
                    : 'Preparing…'
                  : reportState === 'done'
                    ? language === 'mr'
                      ? 'डाउनलोड झाले!'
                      : 'Downloaded!'
                    : language === 'mr'
                      ? 'रिपोर्ट डाउनलोड करा'
                      : 'Download Report'}
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-left text-slate-400">
                    <th className="p-3 font-medium font-deva">{language === 'mr' ? 'शहर' : 'City'}</th>
                    <th className="p-3 text-right font-medium font-deva">
                      {language === 'mr' ? 'ओपन प्लॉट (प्रति स्क्वे. फूट)' : 'Open Plot (Per Sq. Ft.)'}
                    </th>
                    <th className="p-3 text-right font-medium font-deva">
                      {language === 'mr' ? 'निवासी घर भाडे (२ BHK)' : 'Home Rent (2 BHK Flat)'}
                    </th>
                    <th className="p-3 text-right font-medium font-deva">
                      {language === 'mr' ? 'ऑफिस भाडे (प्रति स्क्वे. फूट)' : 'Office Rent (Per Sq. Ft.)'}
                    </th>
                    <th className="p-3 text-right font-medium font-deva">
                      {language === 'mr' ? 'कमर्शियल दुकान भाडे (प्रति स्क्वे. फूट)' : 'Commercial Rent (Shop Front)'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {realEstateRates.map((r) => (
                    <tr key={r.city.en} className="border-b border-slate-800 last:border-0 transition-colors hover:bg-amber-400/5">
                      <td className="p-3 font-semibold text-slate-200 font-deva">{r.city[language]}</td>
                      <td className="p-3 text-right font-bold text-bk-gold font-deva">{formatINR(r.plotPerSqft, language)}</td>
                      <td className="p-3 text-right font-bold text-slate-200 font-deva">{formatINR(r.homeRent2bhk, language)}</td>
                      <td className="p-3 text-right font-bold text-slate-200 font-deva">{formatINR(r.officePerSqft, language)}</td>
                      <td className="p-3 text-right font-bold text-amber-300/90 font-deva">{formatINR(r.shopPerSqft, language)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-3 flex items-center gap-2 text-xs leading-relaxed text-slate-400 font-deva">
              <Info className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                {language === 'mr'
                  ? 'टीप: हे प्रमाणित सरासरी दर (Standard Benchmark Rates) आहेत. वेगवेगळ्या परिसरांनुसार (Area) आणि ठिकाणांनुसार (Location) प्रत्यक्ष बाजारभावात लक्षणीय बदल होऊ शकतो.'
                  : 'Note: These are standard benchmark rates. Actual property prices and rents may vary significantly based on specific areas, micro-markets, and exact locations.'}
              </span>
            </p>
          </div>
        </section>

        {/* Quick calculators */}
        <section>
          <h2 className="mb-3 font-display text-xl font-bold text-slate-200">{t('rates.tools_title')}</h2>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <FDCalculator />
            <EMICalculator />
            <SIPCalculator />
          </div>
        </section>
      </div>
    </PageShell>
  );
}
