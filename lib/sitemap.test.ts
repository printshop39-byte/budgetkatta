import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import sitemap from '@/app/sitemap';
import { APP_URL } from './seo';

// The district list comes from the database; the test must never reach it.
vi.mock('@/lib/locations', () => ({ getDistricts: async () => ['Pune', 'Mumbai City'] }));

// Pages kept out of the sitemap on purpose, each with its reason.
const LEFT_OUT: Record<string, string> = {
  '/admin': 'noindex',
  '/privacy': 'noindex',
  '/terms': 'noindex',
  '/disclaimer': 'noindex',
  '/affiliate-disclosure': 'no title or canonical of its own',
  '/fd': 'redirects to /fds',
  '/hero-preview': 'trial page',
  '/premium-demo': 'trial page',
  '/theme-preview': 'trial page',
};

// Every route with a page.tsx: "(group)" folders are not part of the URL, "_private" ones are not served.
function routes(dir = 'app', url = ''): string[] {
  const here = existsSync(`${dir}/page.tsx`) ? [url || '/'] : [];
  const inner = readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('_'))
    .flatMap((e) => routes(`${dir}/${e.name}`, e.name.startsWith('(') ? url : `${url}/${e.name}`));
  return [...here, ...inner];
}

let listed: string[] = [];
beforeAll(async () => {
  listed = (await sitemap()).map((e) => e.url.slice(APP_URL.length) || '/');
});

const matches = (route: string) => (path: string) =>
  new RegExp(`^${route.replace(/\[[^\]]+\]/g, '[^/]+')}$`).test(path);

describe('sitemap', () => {
  it('lists the student, women and health-check pages', () => {
    for (const path of [
      '/education-loan',
      '/education-loan/personal-loan-for-education',
      '/loans/women',
      '/health-check',
    ]) {
      expect(listed.filter((l) => l === path), path).toHaveLength(1);
    }
  });

  it('has every page, or a reason for leaving it out', () => {
    expect(routes().length).toBeGreaterThan(25);
    const missing = routes().filter((r) => !(r in LEFT_OUT) && !listed.some(matches(r)));
    expect(missing).toEqual([]);
  });

  it('lists only pages that exist, once each, and none that is left out', () => {
    expect(new Set(listed).size).toBe(listed.length);
    expect(listed.filter((l) => !routes().some((r) => matches(r)(l)))).toEqual([]);
    expect(listed.filter((l) => l in LEFT_OUT)).toEqual([]);
    expect(Object.keys(LEFT_OUT).filter((r) => !routes().includes(r))).toEqual([]);
  });

  it('never lists a page that search engines are told to skip', () => {
    const noindex = routes().filter((r) =>
      ['page.tsx', 'layout.tsx'].some((f) => {
        const file = `app${r === '/' ? '' : r}/${f}`;
        return existsSync(file) && /noindex: true/.test(readFileSync(file, 'utf8'));
      }),
    );
    expect(noindex.length).toBeGreaterThan(0);
    expect(noindex.filter((r) => listed.includes(r))).toEqual([]);
    expect(noindex.filter((r) => LEFT_OUT[r] !== 'noindex')).toEqual([]);
  });
});
