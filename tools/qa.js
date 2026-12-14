// Interaction QA (Playwright). The CF7 endpoint is mocked — no real leads are sent.
// Usage: npm run build && npm run serve, then in another shell: npm run qa
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8080';
const results = [];
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`);

(async () => {
  const b = await chromium.launch();
  const posts = [];
  let mode = 'ok';
  const mk = async (opts) => {
    const ctx = await b.newContext(opts);
    const p = await ctx.newPage();
    p.errs = [];
    p.on('console', (m) => { if (m.type() === 'error' && !/net::|ERR_/.test(m.text())) p.errs.push(m.text()); });
    p.on('pageerror', (e) => p.errs.push('PAGEERROR ' + e.message));
    await p.route(/googletagmanager|ytimg|youtube/, (r) => r.abort());
    await p.route(/contact-form-7/, async (r) => {
      const body = r.request().postDataBuffer()?.toString('utf8') || '';
      posts.push({ url: r.request().url(), body });
      const json = mode === 'ok'
        ? { status: 'mail_sent', message: 'ok' }
        : { status: 'validation_failed', message: 'err', invalid_fields: [{ field: 'tel', message: 'Невірний номер', idref: null, error_id: 'x' }] };
      await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(json) });
    });
    return p;
  };
  const field = (body, name) => { const m = body.match(new RegExp(`name="${name}"\\r\\n\\r\\n([^\\r]*)`)); return m ? m[1] : null; };

  /* ---------- desktop home ---------- */
  let p = await mk({ viewport: { width: 1440, height: 900 } });
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });

  // header CTA modal
  await p.click('header [data-open="request"]');
  const dlg = p.locator('#modal-request');
  ok('modal opens', await dlg.evaluate((d) => d.open));
  await dlg.locator('button[type=submit]').click();
  const errs = await dlg.locator('.field__error').evaluateAll((e) => e.filter((x) => x.textContent.trim()).length);
  ok('empty submit shows validation errors', errs >= 2, `${errs} errors`);
  ok('no request on invalid submit', posts.length === 0);
  await dlg.locator('input[name=username]').fill('Тест');
  await dlg.locator('input[name=tel]').pressSequentially('0991234567');
  const telv = await dlg.locator('input[name=tel]').inputValue();
  ok('phone mask (full number typed)', telv === '+38 (099) 123-45-67', telv);
  for (const [typed, want] of [['991234567', '+38 (099) 123-45-67'], ['+380991234567', '+38 (099) 123-45-67'], ['380991234567', '+38 (099) 123-45-67'], ['80991234567', '+38 (099) 123-45-67']]) {
    await dlg.locator('input[name=tel]').fill('');
    await dlg.locator('input[name=tel]').blur();
    await dlg.locator('input[name=tel]').click();
    await dlg.locator('input[name=tel]').pressSequentially(typed);
    const v = await dlg.locator('input[name=tel]').inputValue();
    ok(`phone mask: ${typed}`, v === want, v);
  }
  await dlg.locator('input[name=tel]').press('Backspace');
  await dlg.locator('input[name=tel]').press('Backspace');
  ok('phone mask backspace', (await dlg.locator('input[name=tel]').inputValue()) === '+38 (099) 123-45', await dlg.locator('input[name=tel]').inputValue());
  await dlg.locator('input[name=tel]').pressSequentially('67');
  await dlg.locator('select[name=service]').selectOption('Практичний курс');
  await dlg.locator('button[type=submit]').click();
  await p.waitForTimeout(500);
  const last = posts[posts.length - 1];
  ok('modal posts to CF7 form 5', last && /contact-forms\/5\/feedback/.test(last.url), last && last.url);
  ok('payload service/tel', last && field(last.body, 'service') === 'Практичний курс' && /0991234567|099/.test(field(last.body, 'tel') || ''), last && `${field(last.body, 'service')} | ${field(last.body, 'tel')} | loc=${field(last.body, 'location')}`);
  ok('modal success state', await dlg.locator('[data-done]').isVisible());
  await p.keyboard.press('Escape');
  await p.waitForTimeout(200);
  ok('modal closes on Esc', !(await dlg.evaluate((d) => d.open)));

  // slot button → context + branch
  await p.locator('#schedule').scrollIntoViewIfNeeded();
  await p.click('#tab-troieshchyna');
  ok('finder tab switch', await p.locator('#panel-troieshchyna').isVisible() && !(await p.locator('#panel-darnytska').isVisible()));
  await p.focus('#tab-troieshchyna');
  await p.keyboard.press('ArrowDown');
  const focused = await p.evaluate(() => document.activeElement.id);
  ok('finder keyboard nav', focused && focused !== 'tab-troieshchyna', focused);
  await p.click('#tab-darnytska');
  await p.locator('#panel-darnytska .slot__btn').first().click();
  const ctxText = await dlg.locator('[data-modal-context]').textContent().catch(() => '');
  const branchV = await dlg.locator('select[name=branch]').inputValue().catch(() => '');
  ok('slot opens modal with context', /Ви обрали/.test(ctxText || ''), (ctxText || '').slice(0, 90));
  ok('slot preselects branch', !!branchV, branchV);
  ok('modal form reset after reopen', await dlg.locator('[data-done]').isHidden() && (await dlg.locator('input[name=username]').inputValue()) === '');
  await p.click('#modal-request [data-close]');

  // modal: server-side validation error mapping
  mode = 'err';
  await p.click('header [data-open="request"]');
  await dlg.locator('input[name=username]').fill('Тест');
  await dlg.locator('input[name=tel]').pressSequentially('0991234567');
  await dlg.locator('select[name=service]').selectOption('Теорія онлайн');
  await dlg.locator('button[type=submit]').click();
  await p.waitForTimeout(500);
  const telErr = await dlg.locator('[data-error-for=tel]').textContent();
  ok('CF7 invalid_fields mapped to field', /Невірний/.test(telErr), telErr);
  mode = 'ok';
  await p.keyboard.press('Escape');

  // instructors filter
  await p.click('[data-filter="автомат"]');
  await p.waitForTimeout(200);
  const vis = await p.locator('[data-rail-track] > li:visible').count();
  ok('instructor filter автомат', vis === 25, `${vis} visible`);
  await p.click('[data-filter="all"]');
  const before = await p.locator('[data-rail-track]').evaluate((e) => e.scrollLeft);
  await p.click('[data-rail-next]');
  await p.waitForTimeout(700);
  const after = await p.locator('[data-rail-track]').evaluate((e) => e.scrollLeft);
  ok('rail next scrolls', after > before, `${before}→${after}`);

  // FAQ
  await p.locator('#faq details summary').nth(1).click();
  ok('faq opens', await p.locator('#faq details').nth(1).evaluate((d) => d.open));

  // quiz
  const qz = p.locator('[data-quiz]');
  await qz.scrollIntoViewIfNeeded();
  await qz.locator('input[name=goal][value=full]').check({ force: true });
  await p.waitForTimeout(400);
  ok('quiz → format', await qz.locator('[data-qstep=format]').isVisible());
  ok('quiz back visible on step 2', await qz.locator('[data-quiz-back]').isVisible());
  await qz.locator('input[name=format][value="Online у Zoom"]').check({ force: true });
  await p.waitForTimeout(400);
  ok('quiz → gear', await qz.locator('[data-qstep=gear]').isVisible());
  await qz.locator('input[name=gear][value="Автомат"]').check({ force: true });
  await p.waitForTimeout(400);
  ok('quiz → contact', await qz.locator('[data-qstep=contact]').isVisible());
  await qz.locator('input[name=username]').fill('Тест');
  await qz.locator('input[name=tel]').pressSequentially('0631234567');
  const n0 = posts.length;
  await qz.locator('button[type=submit]').click();
  await p.waitForTimeout(500);
  const qp = posts[posts.length - 1];
  ok('quiz posts', posts.length === n0 + 1);
  ok('quiz service mapping', qp && field(qp.body, 'service') === 'Теорія онлайн', qp && field(qp.body, 'service'));
  ok('quiz details carried', qp && /Автомат/.test(field(qp.body, 'location') || ''), qp && field(qp.body, 'location'));
  ok('quiz done', await qz.locator('[data-done]').isVisible());

  // certificate modal → form 170
  await p.click('[data-open="certificate"]');
  const cd = p.locator('#modal-certificate');
  await cd.locator('input[name=username]').fill('Тест');
  await cd.locator('input[name=tel]').pressSequentially('0681234567');
  await cd.locator('button[type=submit]').click();
  await p.waitForTimeout(500);
  ok('certificate posts to form 170', /contact-forms\/170\//.test(posts[posts.length - 1].url));
  await p.keyboard.press('Escape');

  // anchors
  const anchors = await p.$$eval('a[href^="#"]', (as) => as.map((a) => a.getAttribute('href')).filter((h) => h.length > 1 && !document.querySelector(h)));
  ok('all in-page anchors resolve', anchors.length === 0, anchors.join(','));
  ok('home: no console errors', p.errs.length === 0, p.errs.join(' | '));
  await p.context().close();

  /* ---------- mobile ---------- */
  p = await mk({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  ok('mobile: no horizontal overflow', sw <= 390, `${sw}`);
  await p.click('[data-burger], .burger');
  ok('mobile menu opens', await p.locator('[data-mnav]').isVisible());
  await p.locator('[data-mnav] a[href*="#faq"]').click();
  await p.waitForTimeout(300);
  ok('mobile menu closes on link', await p.locator('[data-mnav]').isHidden());
  await p.evaluate(() => window.scrollTo(0, 2000));
  await p.waitForTimeout(400);
  ok('mobile action bar appears', await p.locator('.mbar').isVisible());
  await p.locator('.mbar [data-open="request"]').click();
  const box = await p.locator('#modal-request .modal__box, #modal-request > *').first().boundingBox();
  ok('mobile modal fits viewport', box && box.width <= 390, box && JSON.stringify(box));
  ok('mobile: no console errors', p.errs.length === 0, p.errs.join(' | '));
  await p.context().close();

  /* ---------- inner pages ---------- */
  p = await mk({ viewport: { width: 1280, height: 900 } });
  await p.goto(BASE + encodeURI('/відгуки/'), { waitUntil: 'networkidle' });
  const rvis = () => p.locator('.masonry__item:visible').count();
  ok('reviews: 12 initially', (await rvis()) === 12, `${await rvis()}`);
  await p.click('[data-more]');
  ok('reviews: load more', (await rvis()) === 24, `${await rvis()}`);
  await p.click('[data-year="2023"]');
  ok('reviews: year filter', (await rvis()) === 12 && /26/.test(await p.locator('[data-more-n]').textContent()), `${await rvis()} / ${await p.locator('[data-more-n]').textContent()}`);
  await p.click('[data-year="2020"]');
  ok('reviews: more hidden when nothing left', (await rvis()) === 1 && (await p.locator('[data-more-wrap]').isHidden()));
  ok('reviews: no console errors', p.errs.length === 0, p.errs.join(' | '));

  await p.goto(BASE + encodeURI('/документи/'), { waitUntil: 'networkidle' });
  await p.fill('[data-docsearch]', 'булінг');
  const dv = await p.locator('[data-docs] .doc:visible').count();
  ok('docs search', dv === 3, `${dv}`);
  await p.fill('[data-docsearch]', 'qqqq');
  ok('docs empty state', await p.locator('[data-docs-empty]').isVisible());

  await p.goto(BASE + encodeURI('/мотошкола/'), { waitUntil: 'networkidle' });
  const mf = p.locator('form[data-form]').first();
  await mf.locator('input[name=username]').fill('Тест');
  await mf.locator('input[name=tel]').pressSequentially('0661234567');
  await mf.locator('button[type=submit]').click();
  await p.waitForTimeout(500);
  const mp = posts[posts.length - 1];
  ok('moto form posts with preset service', field(mp.body, 'service') === 'Індивідуальні заняття' && /мото/i.test(field(mp.body, 'location') || ''), `${field(mp.body, 'service')} | ${field(mp.body, 'location')}`);
  ok('moto: no console errors', p.errs.length === 0, p.errs.join(' | '));

  /* ---------- link check across pages ---------- */
  const pages = ['/', '/мотошкола/', '/відгуки/', '/документи/', '/404.html'];
  const internal = new Set(); const external = new Set();
  for (const path of pages) {
    await p.goto(BASE + encodeURI(path), { waitUntil: 'domcontentloaded' });
    const hrefs = await p.$$eval('a[href], link[href], img[src], source[srcset]', (els) => els.map((e) => e.href || e.src || (e.srcset || '').split(' ')[0] && new URL(e.srcset.split(' ')[0], location.href).href));
    hrefs.filter(Boolean).forEach((h) => (h.startsWith(BASE) ? internal.add(h.split('#')[0]) : external.add(h)));
  }
  const bad = [];
  for (const u of internal) { const r = await p.request.get(u); if (r.status() !== 200) bad.push(`${r.status()} ${decodeURI(u)}`); }
  ok(`internal links/assets (${internal.size})`, bad.length === 0, bad.join(' ; '));
  console.log('external:', [...external].filter((u) => !/avtoshkola-indycar\.com\.ua\/wp-content\/uploads/.test(u)).join('\n  '));
  await b.close();
  console.log(results.join('\n'));
  console.log(`${results.filter((r) => r.startsWith('PASS')).length}/${results.length} passed`);
})();
