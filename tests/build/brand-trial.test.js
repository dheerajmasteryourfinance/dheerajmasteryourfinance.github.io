import { describe, it, expect } from 'vitest';
import { loadPage, allRoutes } from './helpers.js';

const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();
const REG = 'https://app.website-generator.nl/register';

describe('brand name', () => {
  it('no page text says WebGen any more (the brand is Webgnr, like the domain)', () => {
    const bad = allRoutes().filter((r) => /WebGen(?!erator)/.test(loadPage(r).body.textContent) || /WebGen(?!erator)/.test(loadPage(r).title ?? ''));
    expect(bad).toEqual([]);
  });

  it('titles and the logo use Webgnr', () => {
    for (const r of ['/', '/nl/', '/features/', '/docs/']) {
      const doc = loadPage(r);
      expect(doc.querySelector('.logo-word').textContent.trim(), r).toBe('Webgnr');
      expect(doc.querySelector('meta[property="og:site_name"]').getAttribute('content')).toBe('Webgnr');
    }
  });
});

describe('early access is the only call to action', () => {
  // The app's sign-up is closed (invite-only), so no page may send visitors to its register page.
  const early = (route) => (route.startsWith('/nl/') ? '/nl/early-access/' : '/early-access/');

  it.each(allRoutes())('%s has a header button that goes to early access', (route) => {
    const links = [...loadPage(route).querySelectorAll('header.site-nav a.nav-cta')];
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute('href')).toBe(early(route));
  });

  it.each([['/', 'Request early access'], ['/nl/', 'Vraag vroege toegang aan']])('%s hero leads with early access', (route, label) => {
    const hero = loadPage(route).querySelector('main > section[data-section="hero"]');
    const a = [...hero.querySelectorAll('a')].find((x) => text(x) === label);
    expect(a.getAttribute('href')).toBe(early(route));
  });

  it.each(allRoutes())('%s never links to the app sign-up or promises a trial', (route) => {
    const doc = loadPage(route);
    expect(doc.querySelector('a[href="' + REG + '"]')).toBeNull();
    expect(text(doc.querySelector('main'))).not.toMatch(/free 14-day trial|14-day trial|proefperiode van 14 dagen|free for 14 days|14 dagen gratis/i);
  });

  it('the early-access page keeps the request form', () => {
    expect(loadPage('/early-access/').querySelector('main form[method="post"]')).toBeTruthy();
  });
});

describe('brand story is a core value', () => {
  it.each([['/', 'brand story'], ['/nl/', 'merkverhaal'], ['/features/', 'brand story'], ['/nl/features/', 'merkverhaal'], ['/early-access/', 'brand story'], ['/nl/early-access/', 'merkverhaal']])('%s names the %s', (route, word) => {
    expect(text(loadPage(route).querySelector('main')).toLowerCase()).toContain(word);
  });

  it('the home hero promises the brand story, not just a site', () => {
    const lede = text(loadPage('/').querySelector('p.lede[data-audience="business"]'));
    expect(lede).toMatch(/brand story/i);
  });
});

describe('hero shows the three advantages', () => {
  const TITLES = {
    '/': ['Your brand story, written for you', 'AI that designs and writes', 'Early access, with a person to help'],
    '/nl/': ['Je merkverhaal, voor je geschreven', 'AI die ontwerpt en schrijft', 'Vroege toegang, met een mens die helpt'],
  };
  it.each(Object.entries(TITLES))('%s: three benefits, in order, each with a one-line explanation', (route, titles) => {
    const hero = loadPage(route).querySelector('main > section[data-section="hero"]');
    const items = [...hero.querySelectorAll('ul.benefits > li')];
    expect(items).toHaveLength(3);
    expect(items.map((li) => text(li.querySelector('h2, h3, strong'))))
      .toEqual(titles);
    for (const li of items) expect(text(li.querySelector('p')).length).toBeGreaterThan(30);
  });

  it('promises no prices and no "free forever"', () => {
    for (const route of ['/', '/nl/']) {
      const hero = text(loadPage(route).querySelector('main > section[data-section="hero"]')).toLowerCase();
      expect(hero).not.toMatch(/€|\$|per month|per maand|forever|voor altijd/);
    }
  });
});
