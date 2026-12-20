import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// TDS on FD interest as /fds states it. Until December 2026 the page still showed
// the limits from before 1 April 2025 and the forms that Form 121 has replaced.
const page = readFileSync('app/fds/page.tsx', 'utf8');
// ₹४०,००० is read as ₹40,000
const text = page.replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)));
const faq = text.slice(text.indexOf('const FD_FAQ'), text.indexOf('export default function'));
const tax = text.slice(text.indexOf('{/* Tax on FD */}'), text.indexOf('{/* FD vs SIP */}'));

describe('TDS on FD interest on /fds', () => {
  it('gives the same limits in the FAQ and the tax section, in both languages', () => {
    expect(faq).toContain('एका बँकेतील व्याज वर्षाला ₹50,000 (ज्येष्ठ नागरिक ₹1,00,000) पेक्षा जास्त असल्यास बँक TDS कापते.');
    expect(faq).toContain('Banks deduct TDS if your interest at that bank exceeds ₹50,000/yr (₹1,00,000 for seniors).');
    expect(tax).toContain('एका बँकेतील व्याज वर्षाला ₹50,000 (ज्येष्ठ नागरिक ₹1,00,000) पेक्षा जास्त असल्यास बँक 10% TDS कापते (PAN नसल्यास 20%).');
    expect(tax).toContain('If interest in a bank exceeds ₹50,000/yr (₹1,00,000 for seniors), the bank deducts 10% TDS (20% without PAN).');
  });

  it('shows no other TDS limit', () => {
    const limits = text.split('\n').filter((l) => /TDS/.test(l)).flatMap((l) => l.match(/₹\s?[\d,.]+/g) ?? []);
    expect(limits).toEqual(Array(4).fill(['₹50,000', '₹1,00,000']).flat());
    expect(text).not.toMatch(/40,?000/);
  });

  it('names Form 121, and the old forms only as its earlier names', () => {
    expect(tax).toContain('उत्पन्न करपात्र मर्यादेखाली असल्यास आणि अटी पूर्ण होत असल्यास Form 121 (पूर्वीचे Form 15G / 15H) देऊन');
    expect(tax).toContain('below the taxable limit and you meet the conditions, submit Form 121 (earlier Form 15G / 15H)');
    expect(text.replace(/Form 121 \((पूर्वीचे|earlier) Form 15G \/ 15H\)/g, '')).not.toMatch(/15 ?[GH]/i);
  });

  it('gives the source, start date and check date below the tax section', () => {
    expect(tax).toContain('निवासी ग्राहकांसाठी, 1 एप्रिल 2025 पासून लागू. स्रोत: ICICI Bank. तपासणी: 2026-12-20.');
    expect(tax).toContain('for resident customers, effective 1 April 2025. Source: ICICI Bank. Checked: 2026-12-20.');
    expect(tax).toContain('href="https://www.icici.bank.in/personal-banking/deposits/fixed-deposit"');
  });
});
