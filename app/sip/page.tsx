'use client';
import { useLanguageStore } from '@/store/languageStore';
import { getTranslation } from '@/lib/i18n';
import { useLeadFormStore } from '@/store/leadFormStore';
import SIPCalculator from '@/components/calculators/SIPCalculator';
import BrokerOffers from '@/components/BrokerOffers';
import CalculatorDisclaimer from '@/components/shared/CalculatorDisclaimer';
import DocumentChecklist from '@/components/shared/DocumentChecklist';
import { sipDocuments } from '@/lib/documentChecklists';
import { Icon } from '@/components/shared/Icon';

export default function SIPPage() {
  const { language } = useLanguageStore();
  const t = getTranslation(language);
  const openLead = useLeadFormStore((s) => s.open);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-6 text-center">
        <h1 className="font-display text-3xl font-extrabold text-slate-200 md:text-4xl">{t('sip.title')}</h1>
        <p className="mt-2 text-slate-400 font-deva">{t('sip.subtitle')}</p>
        <p className="mx-auto mt-3 flex max-w-2xl items-start justify-center gap-2 rounded-2xl border border-bk-gold/15 bg-bk-gold/5 px-4 py-2.5 text-sm text-slate-400 font-deva">
          <Icon name="tip" className="mt-0.5 h-4 w-4 shrink-0 text-bk-gold" /> {t('sip.intro')}
        </p>
      </header>

      {/* Risk type cards */}
      <div className="mb-8">
        <h2 className="mb-3 font-display text-lg font-bold text-slate-200 font-deva">{t('sip.risk_title')}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { key: 'sip.risk_equity', tone: 'border-rose-200 bg-rose-50 text-rose-700', icon: 'rocket' },
            { key: 'sip.risk_hybrid', tone: 'border-amber-200 bg-amber-50 text-amber-700', icon: 'balance' },
            { key: 'sip.risk_debt', tone: 'border-emerald-200 bg-emerald-50 text-emerald-700', icon: 'safety' },
          ].map((r) => (
            <div key={r.key} className={`rounded-2xl border p-4 text-center ${r.tone}`}>
              <span className="inline-flex h-10 w-10 items-center justify-center"><Icon name={r.icon} className="h-6 w-6" /></span>
              <p className="mt-1 text-sm font-semibold font-deva">{t(r.key)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-3xl space-y-6">
        {/* No fund list here: fund returns need a named source, a date and a benchmark. */}
        <p className="glass-card flex items-start gap-2.5 p-5 text-sm leading-relaxed text-slate-300 font-deva">
          <Icon name="info" className="mt-0.5 h-5 w-5 shrink-0 text-bk-gold" /> {t('sip.no_returns')}
        </p>

        <div>
          <SIPCalculator />
          <CalculatorDisclaimer />
        </div>
      </div>

      <section className="mt-12">
        <h2 className="mb-4 font-display text-xl font-bold text-slate-200 font-deva">{t('doc.section_title')}</h2>
        <DocumentChecklist documents={sipDocuments} />
      </section>

      <BrokerOffers className="!px-0" />

      <div className="mt-10 text-center">
        <button
          onClick={() => openLead({ module: 'SIP', sourcePage: 'SIP_PAGE' })}
          className="rounded-2xl bg-bk-gold px-8 py-3.5 font-bold text-bk-dark shadow-lg shadow-bk-gold/20 transition-colors hover:bg-bk-gold-light font-deva"
        >
          {t('sip.guidance_cta')}
        </button>
      </div>
    </div>
  );
}
