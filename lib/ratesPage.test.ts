import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { getTranslation } from '@/lib/i18n';

// The page once showed fixed June 2026 gold and silver prices as "live". Keep
// them out until a price with a named source and date is approved.
const page = readFileSync('app/rates/page.tsx', 'utf8');
const layout = readFileSync('app/rates/layout.tsx', 'utf8');

const METAL = /gold|silver|सोन|सोने|चांदी|कॅरेट|तोळ|carat|karat|\btola|\b(18|22|24) ?k\b|XAU|XAG/i;
const LIVE = /\blive\b|Live|real[- ]?time|लाईव्ह|लाइव्ह|लाइव|रिअल[- ]?टाइम|थेट/i;

// ₹१,४५,९५० is read as ₹1,45,950
const latinDigits = (s: string) => s.replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)));
const withoutStyleAndComments = (s: string) =>
  s.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/^\s*\/\/.*$/gm, '').replace(/className="[^"]*"/g, '');

const RBI_URL = 'https://www.rbi.org.in/scripts/NotificationUser.aspx?Id=13776&Mode=0';

const start = page.indexOf('{/* Market information */}');
const end = page.indexOf('{/* Real Estate & Rent Tracker */}');
const market = withoutStyleAndComments(page.slice(start, end));
const rest = withoutStyleAndComments(page.slice(0, start) + page.slice(end));

describe('/rates shows no gold or silver price', () => {
  it('has no old price, city offset or price feed', () => {
    expect(page).not.toMatch(/14595|13900|METAL_PER_GRAM|CITY_OFFSETS|USD_INR|gold-api/);
  });

  it('makes no "live" claim', () => {
    expect(page).not.toMatch(/थेट बाजार भाव|थेट दर|लाईव्ह|Live Market|Live Metal|isLive|animate-ping/);
  });

  it('says so in both languages and links to IBJA', () => {
    expect(page).toContain('आम्ही सध्या सोने-चांदीचे दर दाखवत नाही.');
    expect(page).toContain('We do not show gold or silver prices at present.');
    expect(page).toContain('href="https://ibjarates.com/"');
  });

  it('is not described to search engines as a gold or silver price page', () => {
    expect(layout).not.toMatch(/सोने|चांदी|gold|silver/i);
  });

  it('has no number in the market section except the repo rate and its dates', () => {
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const text = latinDigits(market).replace(/<\/?[a-z][a-z0-9]*/g, '');
    expect(text.match(/>\d{1,2}\.\d{2}%>/g)).toHaveLength(1);
    const others = text.replace(/>\d{1,2}\.\d{2}%>/, '')
      .replace(RBI_URL, '')
      .replace(/(Effective|checked) \d{1,2} \S+ \d{4}|\d{1,2} \S+ \d{4} पासून लागू|तपासणी \d{1,2} \S+ \d{4}/g, '');
    expect(others).not.toMatch(/\d|₹|\bRs\b|\bINR\b|रुपये/);
  });

  it('shows the repo rate RBI set on 4 December 2026, with its dates and source', () => {
    expect(market).toContain('>6.00%<');
    expect(market).toContain('४ डिसेंबर २०२६ पासून लागू');
    expect(market).toContain('Effective 4 December 2026');
    expect(page).not.toContain('6.50%');
  });

  it('puts only fixed text in the market section, never a computed value', () => {
    const code = market
      .replace(/'[^'\n]*'|"[^"\n]*"/g, "''")
      .replace(/\{\s*(language === ''\s*\?\s*''\s*:\s*''|t\(''\))\s*\}/g, '');
    expect(code).not.toMatch(/[{}]|<[A-Z]/);
  });

  it('mentions gold or silver nowhere else on the page', () => {
    expect(rest.replace("gold: 'loan.gold'", '')).not.toMatch(METAL);
  });

  it('uses no other wording for "live", also not in the translated titles', () => {
    const effectOnEmi = 'हा दर थेट गृहकर्ज आणि वैयक्तिक कर्जाच्या EMI वर परिणाम करतो.';
    expect((rest + market).replace(effectOnEmi, '')).not.toMatch(LIVE);
    expect(layout).not.toMatch(LIVE);
    for (const language of ['mr', 'en'] as const) {
      const t = getTranslation(language);
      for (const key of ['title', 'subtitle', 'market_title']) {
        expect(t(`rates.${key}`)).not.toMatch(LIVE);
        expect(t(`rates.${key}`)).not.toMatch(METAL);
      }
    }
  });

  it('keeps the whole notice and safe links to RBI and IBJA only', () => {
    for (const sentence of [
      'आजचा दर ', ' वर पाहा किंवा सराफाला विचारा.', 'Check ', " or ask your jeweller for today's rate.",
    ]) {
      expect(market).toContain(sentence);
    }
    const links = market.match(/<a\s[^>]*>\s*[^<]*/g) ?? [];
    expect(links).toHaveLength(2);
    expect(links[0]).toContain(`href="${RBI_URL}" target="_blank" rel="noopener noreferrer"`);
    expect(links[1]).toMatch(/href="https:\/\/ibjarates\.com\/"[^>]*target="_blank"[^>]*rel="noopener noreferrer"[^>]*>\s*IBJA\s*$/);
  });

  it('reads no data except our own FD and loan lists', () => {
    expect(Array.from(page.matchAll(/useRemoteData<\w+>\('([^']+)'/g), (m) => m[1])).toEqual(['/api/fd', '/api/loans']);
    expect(page).not.toMatch(/\bfetch\(|axios|WebSocket|EventSource/);
    expect(page.match(/https?:\/\/[^"'`\s]+/g)).toEqual([RBI_URL, 'https://ibjarates.com/']);
  });
});
