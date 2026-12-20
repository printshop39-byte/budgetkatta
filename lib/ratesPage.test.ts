import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// The page once showed fixed June 2026 gold and silver prices as "live". Keep
// them out until a price with a named source and date is approved.
const page = readFileSync('app/rates/page.tsx', 'utf8');
const layout = readFileSync('app/rates/layout.tsx', 'utf8');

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
});
