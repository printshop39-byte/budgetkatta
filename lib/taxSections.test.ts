import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EDU_TAX_NOTE, eduLenders } from './eduLenders';
import { studentPerks } from './schemes';

// The Income-tax Act 2025 replaced the 1961 Act from 1 April 2026. Visitors still
// know the old section names, so each may appear only in brackets after the new one.
const NEW_SECTION: Record<string, string> = { '80C': '123', '80D': '126', '80E': '129', '24(b)': '22' };
const OLD = /80[CDE]\b|\b24\(b\)/g;

const read = (file: string) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return /\.tsx?$/.test(entry.name) && !entry.name.endsWith('.test.ts') ? [path] : [];
  });

describe('tax section names', () => {
  it('shows an old section name only beside the new one, in every source file', () => {
    const bad: string[] = [];
    let seen = 0;
    for (const file of ['app', 'components', 'lib'].flatMap(sources)) {
      const code = read(file);
      for (const m of Array.from(code.matchAll(OLD))) {
        seen += 1;
        const before = code.slice(Math.max(0, m.index! - 30), m.index);
        const beside = new RegExp(`\\b${NEW_SECTION[m[0]]} \\((old|जुने|formerly section|पूर्वीचे कलम) $`);
        if (!beside.test(before)) bad.push(`${file}: ${before}${m[0]}`);
      }
    }
    expect(bad).toEqual([]);
    expect(seen).toBeGreaterThan(0);
  });

  it('states when the education-loan benefit starts and ends, the regime and the lender condition', () => {
    const { mr, en } = studentPerks[0].detail;
    for (const s of ['up to 8 years from the year you start paying interest', 'whichever is earlier', 'Only in the old tax regime', 'a bank, a government-notified financial institution or an approved charitable institution']) expect(en).toContain(s);
    for (const s of ['व्याज भरायला सुरुवात केलेल्या वर्षापासून जास्तीत जास्त 8 वर्षे', 'जे आधी होईल ते', 'फक्त जुन्या tax regime मध्ये', 'बँक, सरकारने अधिसूचित केलेली वित्तीय संस्था किंवा मान्यताप्राप्त धर्मादाय संस्थेचे']) expect(mr).toContain(s);
  });

  it('/fds gives the 1.5 lakh limit as a shared total, in the old regime only', () => {
    const lines = read('app/fds/page.tsx').split('\n').filter((l) => /80C/.test(l));
    expect(lines).toHaveLength(4);
    for (const l of lines.filter((x) => x.includes('mr:'))) expect(l).toMatch(/PF, LIC इत्यादींसह एकूण ₹1\.5 लाखांपर्यंत, आणि फक्त जुन्या tax regime मध्ये/);
    for (const l of lines.filter((x) => x.includes('en:'))) expect(l).toMatch(/up to ₹1\.5 lakh in total, counted together with PF, LIC and similar savings, and only in the old tax regime/);
  });

  it('states the old-regime condition on the loan and insurance pages', () => {
    const line = (file: string, key: string) => read(file).split('\n').find((l) => l.includes(key)) ?? '';
    for (const [file, key] of [['app/loans/[type]/page.tsx', '129 (old 80E)'], ['lib/loanDetails.ts', '129 (old 80E)'], ['lib/eduContent.ts', '126 (old 80D)']]) {
      expect(line(file, key)).toContain('only in the old tax regime');
      expect(line(file, key)).toContain('फक्त जुन्या tax regime मध्ये');
    }
    const note = read('app/education-loan/personal-loan-for-education/page.tsx');
    expect(note).toContain('depends on the loan’s purpose and the lender, and applies only in the old tax regime');
    expect(note).toContain('मिळेलच असे नाही — ती कर्जाचा उद्देश व lender यावर अवलंबून असते आणि फक्त जुन्या tax regime मध्ये मिळते');
  });

  it('the lender tax note is on the page and covers every lender in the table', () => {
    expect(read('app/education-loan/page.tsx')).toContain('>{EDU_TAX_NOTE[lang]}</p>');
    for (const l of eduLenders) for (const note of [EDU_TAX_NOTE.mr, EDU_TAX_NOTE.en]) expect(note).toContain(l.name.split(' ')[0]);
  });

  it('the lender tax note cites the notification, the personal conditions and promises nothing', () => {
    const { mr, en } = EDU_TAX_NOTE;
    for (const s of ['79/2010', 'may qualify', 'no such notification for Avanse or InCred', 'your own eligibility', 'old tax regime', 'not a guarantee', 'Checked: 20 December 2026']) expect(en).toContain(s);
    for (const s of ['79/2010', 'मिळू शकते', 'Avanse आणि InCred यांच्यासाठी अशी अधिसूचना आम्हाला आढळली नाही', 'वैयक्तिक पात्रतेवर', 'जुनी करप्रणाली', 'हमी नाही', 'तपासणी दिनांक: 20 डिसेंबर 2026']) expect(mr).toContain(s);
  });
});
