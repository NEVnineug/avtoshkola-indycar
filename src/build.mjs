// Static site generator: node src/build.mjs  → writes the site to ./docs (GitHub Pages ready)
import { mkdirSync, writeFileSync, cpSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, tel, faq, prices } from './data/site.mjs';
import branches from './data/branches.json' with { type: 'json' };
import reviews from './data/reviews.json' with { type: 'json' };
import { page } from './templates/layout.mjs';
import { home } from './templates/home.mjs';
import { reviewsPage } from './templates/reviews.mjs';
import { motoPage, documentsPage, notFoundPage } from './templates/pages.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'docs');
const VERSION = Date.now().toString(36);
// "Today" for the nearest-start badges. The browser recomputes them at runtime.
const NOW = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate());

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, 'src/assets'), join(OUT, 'assets'), { recursive: true });

const org = {
  '@context': 'https://schema.org',
  '@type': 'DrivingSchool',
  '@id': site.domain + '/#org',
  name: site.name,
  alternateName: ['Indycar', 'Індікар', 'Автошкола Індікар'],
  url: site.domain + '/',
  logo: site.domain + '/assets/img/logo.png',
  image: site.domain + '/assets/og.jpg',
  email: site.email,
  telephone: site.phones.map((p) => tel(p).replace('tel:', '')),
  priceRange: `${prices.theoryOnline}–${prices.theoryClass} грн`,
  areaServed: ['Київ', 'Київська область'],
  sameAs: Object.values(site.socials),
  department: branches
    .filter((b) => b.classroom)
    .map((b) => ({
      '@type': 'DrivingSchool',
      name: `${site.name} — ${b.title}`,
      telephone: tel(site.phones[0]).replace('tel:', ''),
      address: {
        '@type': 'PostalAddress',
        streetAddress: b.address + (b.note ? `, ${b.note}` : ''),
        addressLocality: b.city === 'Київ' ? 'Київ' : b.title.split(',')[0],
        addressRegion: b.city === 'Київ' ? 'Київ' : 'Київська область',
        addressCountry: 'UA',
      },
    })),
  makesOffer: [
    { '@type': 'Offer', name: 'Курс з вивчення ПДР в класі', price: prices.theoryClass, priceCurrency: 'UAH' },
    { '@type': 'Offer', name: 'Курс з вивчення ПДР online', price: prices.theoryOnline, priceCurrency: 'UAH' },
    { '@type': 'Offer', name: 'Урок водіння, 60 хвилин', price: prices.lesson, priceCurrency: 'UAH' },
    { '@type': 'Offer', name: 'Мотошкола, категорії А та А1, 60 хвилин', price: prices.moto, priceCurrency: 'UAH' },
  ],
};
const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
};
const crumbs = (name, path) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Головна', item: site.domain + '/' },
    { '@type': 'ListItem', position: 2, name, item: site.domain + path },
  ],
});

const pages = [
  {
    file: 'index.html',
    path: '/',
    root: '',
    home: true,
    title: 'Автошкола Indycar у Києві — навчання водінню від 3500 грн',
    description: `Автошкола Indycar: теорія ПДР в класі (${prices.theoryClass} грн), online (${prices.theoryOnline} грн) та практика водіння (${prices.lesson} грн/60 хв). 13 філій у Києві та області, механіка і автомат, супровід на іспитах. ☎ ${site.phones[0]}`,
    body: home(NOW),
    jsonld: [org, faqLd],
    bodyClass: 'is-home',
  },
  {
    file: 'мотошкола/index.html',
    path: '/мотошкола/',
    root: '../',
    title: 'Мотошкола Indycar — заняття категорій А та А1 у Києві',
    description: `Практичні заняття з керування мотоциклом категорій А та А1 у суботу, неділю та понеділок. 60 хвилин — ${prices.moto} грн. Запис за телефоном ${site.phones[0]}.`,
    body: motoPage(),
    jsonld: [crumbs('Мотошкола', '/мотошкола/')],
  },
  {
    file: 'відгуки/index.html',
    path: '/відгуки/',
    root: '../',
    title: `Відгуки учнів автошколи Indycar — ${reviews.length} відгуків`,
    description: `${reviews.length} відгуків учнів автошколи Indycar про теорію ПДР, практику з інструкторами та складання іспитів у Сервісному центрі.`,
    body: reviewsPage(),
    jsonld: [crumbs('Відгуки', '/відгуки/')],
  },
  {
    file: 'документи/index.html',
    path: '/документи/',
    root: '../',
    title: 'Документи — Автошкола Indycar',
    description: 'Статут, ліцензії, свідоцтва про атестацію, правила прийому, вартість навчання та інша інформація про заклад освіти Автошкола Indycar.',
    body: documentsPage(),
    jsonld: [crumbs('Документи', '/документи/')],
  },
  {
    file: '404.html',
    path: '/404',
    root: '',
    title: 'Сторінку не знайдено — Автошкола Indycar',
    description: 'Сторінку не знайдено.',
    body: notFoundPage(),
    jsonld: [],
    is404: true,
  },
];

for (const p of pages) {
  let html = page(p).replaceAll('__V__', VERSION);
  if (p.is404) {
    // 404 can be served from any depth: resolve relative links from the site root.
    html = html
      .replace('<head>', `<head>\n<script>(function(){var s=location.pathname.split('/');var b=location.hostname.endsWith('github.io')&&s[1]?'/'+s[1]+'/':'/';document.write('<base href="'+b+'">');})();</script>`)
      .replace('<meta name="description"', '<meta name="robots" content="noindex">\n<meta name="description"');
  }
  const out = join(OUT, p.file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .filter((p) => !p.is404)
  .map((p) => `  <url><loc>${site.domain}${encodeURI(p.path)}</loc><lastmod>${today}</lastmod></url>`)
  .join('\n')}
</urlset>
`,
);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.domain}/sitemap.xml\n`);
writeFileSync(join(OUT, '.nojekyll'), '');
if (existsSync(join(ROOT, 'CNAME'))) cpSync(join(ROOT, 'CNAME'), join(OUT, 'CNAME'));

console.log(`Built ${pages.length} pages → docs/ (v${VERSION})`);
