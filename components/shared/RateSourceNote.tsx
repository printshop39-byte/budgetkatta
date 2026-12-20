'use client';
// RateSourceNote — effective date, conditions, check date and official page for the
// given FD or loan rows. Rows without an entry in lib/rateSources.ts (database rows)
// are skipped; with none left it renders nothing.
import { sourceOf } from '@/lib/rateSources';
import { getTranslation } from '@/lib/i18n';
import { useLanguageStore } from '@/store/languageStore';

type Row = { id: string; bankName: string; loanType?: string };

export default function RateSourceNote({ rows, className = '' }: { rows: Row[]; className?: string }) {
  const { language } = useLanguageStore();
  const t = getTranslation(language);
  const mr = language === 'mr';
  const items = rows.flatMap((row) => {
    const source = sourceOf(row.id);
    return source ? [{ row, source }] : [];
  });
  if (!items.length) return null;

  return (
    <div className={`space-y-1 text-xs leading-relaxed text-slate-400 font-deva ${className}`}>
      {items.map(({ row, source }) => (
        <p key={row.id}>
          {row.bankName}
          {row.loanType && ` (${t(`loan.${row.loanType}`)})`}: {source.short && `${source.short[language]}. `}
          {source.note[language]} {mr ? 'तपासणी' : 'Checked'}: {source.checkedOn}.{' '}
          <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline">
            {mr ? 'अधिकृत पान' : 'Official page'}
          </a>
        </p>
      ))}
      <p>
        {mr
          ? 'दर बदलू शकतात; निर्णयापूर्वी बँक किंवा संस्थेकडून खात्री करा.'
          : 'Rates can change; confirm with the bank or lender before you decide.'}
      </p>
    </div>
  );
}
