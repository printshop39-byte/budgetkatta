import { readFileSync } from 'node:fs';
import { createElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import * as jsxRuntime from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET as getRates } from '@/app/api/rates/route';
import { GET as getSip } from '@/app/api/sip/route';
import { sipFunds } from '@/lib/data';
import { sipDocuments } from '@/lib/documentChecklists';
import { getTranslation } from '@/lib/i18n';

// The page once listed five real funds with made-up returns and risk levels.
// Keep fund names and fixed returns out until figures with a source, a date and
// a benchmark are approved.
const source = readFileSync('app/sip/page.tsx', 'utf8');
const layout = readFileSync('app/sip/layout.tsx', 'utf8');
const LANGUAGES = ['mr', 'en'] as const;
const NOTICE = {
  mr: 'आम्ही फंडांचे परतावे दाखवत नाही. गुंतवणुकीपूर्वी फंड कंपनीच्या अधिकृत factsheet मध्ये परतावा, खर्च आणि जोखीम (riskometer) तपासा. मागील परतावा पुढे मिळेलच असे नाही.',
  en: "We do not show fund returns. Before investing, check returns, costs and the riskometer in the fund house's official factsheet. Past returns may not continue.",
};
const FIGURE = /[0-9०-९]|%|टक्के|per ?cent/i;
const FUND = /nippon|parag|ppfas|hdfc|icici|quant|sbi|axis|kotak|blue ?chip|flexi ?cap|small ?cap|mid ?cap|निप्पॉन|पराग|क्वांट|ब्लूचिप/i;
const COMPARISON = /तुलना|compar/i;

// Runs the real page without a browser. The parts with their own files are shown as
// [names], and the page may load only what is listed here: a data file, a request or
// the compare list makes these tests fail.
function openPage(language: 'mr' | 'en') {
  const openLead = vi.fn();
  const part = (name: string) => ({ default: (props: object) => `[${name} ${JSON.stringify(props)}]` });
  const modules: Record<string, object> = {
    'react/jsx-runtime': jsxRuntime,
    '@/store/languageStore': { useLanguageStore: () => ({ language }) },
    '@/store/leadFormStore': { useLeadFormStore: (pick: (s: object) => unknown) => pick({ open: openLead }) },
    '@/lib/i18n': { getTranslation },
    '@/lib/documentChecklists': { sipDocuments: 'sipDocuments' },
    '@/components/calculators/SIPCalculator': part('calculator'),
    '@/components/BrokerOffers': part('broker offers'),
    '@/components/shared/CalculatorDisclaimer': part('disclaimer'),
    '@/components/shared/DocumentChecklist': part('documents'),
    '@/components/shared/Icon': { Icon: () => null },
  };
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  const loaded: { default?: () => ReactElement } = {};
  new Function('exports', 'require', outputText)(loaded, (name: string) => {
    if (!(name in modules)) throw new Error(`The SIP page loads ${name}`);
    return { __esModule: true, ...modules[name] };
  });
  const tree = loaded.default!();
  const buttons = (node: ReactNode): ReactElement[] => {
    if (Array.isArray(node)) return node.flatMap(buttons);
    if (!isValidElement<{ children?: ReactNode }>(node)) return [];
    return [...(node.type === 'button' ? [node] : []), ...buttons(node.props.children)];
  };
  const texts = renderToStaticMarkup(createElement(() => tree))
    .replace(/<[^>]*>/g, '\n').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    .split('\n').map((s) => s.trim()).filter(Boolean);
  return { texts, buttons: buttons(tree), openLead };
}

afterEach(() => vi.unstubAllEnvs());

describe('/sip shows no fund list and no fund returns', () => {
  it('shows exactly these texts and parts, in both languages', () => {
    for (const language of LANGUAGES) {
      const t = getTranslation(language);
      expect(openPage(language).texts).toEqual([
        t('sip.title'), t('sip.subtitle'), t('sip.intro'),
        t('sip.risk_title'), t('sip.risk_equity'), t('sip.risk_hybrid'), t('sip.risk_debt'),
        NOTICE[language],
        '[calculator {}][disclaimer {}]',
        t('doc.section_title'), '[documents {"documents":"sipDocuments"}]',
        '[broker offers {"className":"!px-0"}]',
        t('sip.guidance_cta'),
      ]);
    }
    expect(sipDocuments).toHaveLength(5);
  });

  it('has no figure, fund name or promise of a comparison in its own texts', () => {
    for (const language of LANGUAGES) {
      const own = openPage(language).texts.filter((s) => !s.startsWith('['));
      for (const s of own) {
        expect(s).not.toMatch(FIGURE);
        expect(s).not.toMatch(FUND);
        expect(s).not.toMatch(COMPARISON);
      }
    }
    // Title and description for search engines
    const seo = layout.slice(layout.indexOf('pageMetadata({'), layout.indexOf('});'));
    expect(seo).toMatch(/title: '[^']*SIP[^']*',\s*description:\s*'[^']*SIP[^']*',/);
    expect(seo).not.toMatch(FIGURE);
    expect(seo).not.toMatch(FUND);
    expect(seo).not.toMatch(COMPARISON);
  });

  it('makes no request of its own', () => {
    expect(source).not.toMatch(/fetch\(|axios|XMLHttpRequest|WebSocket|EventSource|sendBeacon|import\(|\/api\//);
  });

  it('keeps the guidance button, the only button of the page itself', () => {
    const { buttons, openLead } = openPage('mr');
    expect(buttons).toHaveLength(1);
    expect(openLead).not.toHaveBeenCalled();
    buttons[0].props.onClick();
    expect(openLead.mock.calls).toEqual([[{ module: 'SIP', sourcePage: 'SIP_PAGE' }]]);
  });

  it('gives out no sample fund through the two public addresses either', async () => {
    vi.stubEnv('MONGODB_URI', '');
    expect(sipFunds).toEqual([]);
    const empty = { ok: true, source: 'demo', count: 0, data: [] };
    expect(await (await getSip()).json()).toEqual(empty);
    expect(await (await getRates(new Request('http://localhost/api/rates?module=sip'))).json()).toEqual(empty);
  });
});
