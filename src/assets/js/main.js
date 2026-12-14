/* INDYCAR — site interactions. Vanilla JS, no dependencies. */
(() => {
  'use strict';

  // Leads go to the Contact Form 7 forms of the existing WordPress site (same inbox as before).
  // To use another backend, set window.INDYCAR_FORMS = { endpoint: 'https://…/{id}' } before this script.
  const CONFIG = Object.assign(
    {
      endpoint: 'https://avtoshkola-indycar.com.ua/wp-json/contact-form-7/v1/contact-forms/{id}/feedback',
      version: '6.1.6',
      forms: {
        request: { id: 5, unit: 'wpcf7-f5-o3' },
        consult: { id: 62, unit: 'wpcf7-f62-o1' },
        certificate: { id: 170, unit: 'wpcf7-f170-o2' },
      },
      phone: '(099) 175 10 10',
    },
    window.INDYCAR_FORMS || {},
  );

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const track = (event, data = {}) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...data });
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- header ---------------- */
  const hdr = $('[data-header]');
  const mbar = $('[data-mbar]');
  const hero = $('.hero, .mhero, .phero, .nf');
  const onScroll = () => {
    const y = scrollY;
    hdr && hdr.classList.toggle('is-scrolled', y > 8);
    if (mbar) {
      const limit = hero ? hero.offsetTop + hero.offsetHeight * 0.6 : 400;
      mbar.classList.toggle('is-visible', y > limit);
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // mobile menu
  const burger = $('[data-burger]');
  const mnav = $('[data-mnav]');
  const setMenu = (open) => {
    if (!burger || !mnav) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    mnav.hidden = !open;
    document.body.classList.toggle('menu-open', open);
  };
  burger && burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  mnav && mnav.addEventListener('click', (e) => { if (e.target.closest('a, [data-open]')) setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 1060) setMenu(false); });

  // phones dropdown
  $$('[data-dropdown]').forEach((dd) => {
    const btn = $('[data-dropdown-btn]', dd);
    const menu = $('[data-dropdown-menu]', dd);
    const set = (open) => { btn.setAttribute('aria-expanded', String(open)); menu.hidden = !open; };
    btn.addEventListener('click', (e) => { e.stopPropagation(); set(menu.hidden); });
    document.addEventListener('click', (e) => { if (!dd.contains(e.target)) set(false); });
    dd.addEventListener('keydown', (e) => { if (e.key === 'Escape') { set(false); btn.focus(); } });
  });

  // active section in nav
  const navLinks = $$('.hdr__nav a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        const a = map.get(en.target.id);
        if (a && en.isIntersecting) { navLinks.forEach((l) => l.classList.remove('is-active')); a.classList.add('is-active'); }
      }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    map.forEach((_, id) => { const el = document.getElementById(id); el && io.observe(el); });
  }

  // call / messenger tracking
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-track]');
    if (a) track(a.dataset.track, { href: a.getAttribute('href') || '' });
  });

  /* ---------------- phone mask ---------------- */
  const digitsOf = (v) => {
    let d = v.replace(/\D/g, '');
    if (!d) return '';
    if (d.startsWith('380')) {}
    else if (d.startsWith('80')) d = '3' + d;
    else if (d.startsWith('0')) d = '38' + d;
    else d = '380' + d;
    // The field is pre-filled with "+38 (0", but people often type the full number anyway.
    for (let i = 0; i < 3; i++) {
      if (d.startsWith('380380')) d = d.slice(3);
      else if (/^38038(?=0)/.test(d)) d = '380' + d.slice(6);
      else if (d.startsWith('3800')) d = '380' + d.slice(4);
      else if (/^38080(?=[1-9])/.test(d)) d = '380' + d.slice(5);
    }
    return d.slice(0, 12);
  };
  const formatPhone = (d) => {
    if (!d) return '';
    const n = d.slice(2); // 0XXXXXXXXX
    let out = '+38 (' + n.slice(0, 3);
    if (n.length >= 3) out += ') ' + n.slice(3, 6);
    if (n.length > 6) out += '-' + n.slice(6, 8);
    if (n.length > 8) out += '-' + n.slice(8, 10);
    return out;
  };
  $$('[data-phone]').forEach((inp) => {
    inp.addEventListener('focus', () => {
      if (inp.value) return;
      inp.value = '+38 (0';
      requestAnimationFrame(() => { try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (_) {} });
    });
    inp.addEventListener('blur', () => { if (digitsOf(inp.value).length <= 3) inp.value = ''; });
    inp.addEventListener('input', (e) => {
      let d = digitsOf(inp.value);
      if (e.inputType === 'deleteContentBackward' && inp.value.length < (inp._prev || '').length && d === digitsOf(inp._prev || '')) d = d.slice(0, -1);
      inp.value = formatPhone(d);
      inp._prev = inp.value;
      clearError(inp);
    });
  });

  /* ---------------- forms ---------------- */
  const fieldOf = (el) => el && el.closest('.field');
  function setError(form, name, msg) {
    const el = form.querySelector(`[name="${name}"]`);
    const f = fieldOf(el);
    if (!f) return;
    f.classList.add('is-invalid');
    el.setAttribute('aria-invalid', 'true');
    const p = f.querySelector('.field__error');
    if (p) { p.textContent = msg; p.id = p.id || `${el.id}-err`; el.setAttribute('aria-describedby', p.id); }
  }
  function clearError(el) {
    const f = fieldOf(el);
    if (!f) return;
    f.classList.remove('is-invalid');
    el.removeAttribute('aria-invalid');
    const p = f.querySelector('.field__error');
    if (p) p.textContent = '';
  }
  document.addEventListener('input', (e) => { if (e.target.matches('.field input, .field select')) clearError(e.target); });
  document.addEventListener('change', (e) => { if (e.target.matches('.field select')) clearError(e.target); });

  function validate(form, needService) {
    let ok = true;
    const name = form.querySelector('[name="username"]');
    const tel = form.querySelector('[name="tel"]');
    const svc = form.querySelector('select[name="service"]');
    if (name && name.value.trim().length < 2) { setError(form, 'username', 'Вкажіть, будь ласка, ваше ім’я'); ok = false; }
    if (tel && digitsOf(tel.value).length !== 12) { setError(form, 'tel', 'Вкажіть номер телефону повністю: +38 (0XX) XXX-XX-XX'); ok = false; }
    if (needService && svc && !svc.value) { setError(form, 'service', 'Оберіть послугу'); ok = false; }
    if (!ok) { const bad = form.querySelector('[aria-invalid="true"]'); bad && bad.focus(); }
    return ok;
  }

  async function sendLead({ kind, username, tel, service, location }) {
    const f = CONFIG.forms[kind] || CONFIG.forms.request;
    const fd = new FormData();
    fd.append('_wpcf7', String(f.id));
    fd.append('_wpcf7_version', CONFIG.version);
    fd.append('_wpcf7_locale', 'uk');
    fd.append('_wpcf7_unit_tag', f.unit);
    fd.append('_wpcf7_container_post', '0');
    fd.append('_wpcf7_posted_data_hash', '');
    fd.append('username', username);
    fd.append('tel', tel);
    if (kind === 'request') {
      fd.append('service', service || 'Теорія офлайн');
      fd.append('location', (location || '').slice(0, 400));
    }
    const res = await fetch(CONFIG.endpoint.replace('{id}', f.id), { method: 'POST', body: fd, mode: 'cors' });
    let json = {};
    try { json = await res.json(); } catch (_) {}
    return json;
  }

  /** Collects data from a form element, validates, sends; returns true on success. */
  async function handleSubmit(form, extra = {}) {
    const kind = extra.kind || form.querySelector('[name="kind"]')?.value || 'request';
    const svcSel = form.querySelector('select[name="service"]');
    const needService = kind === 'request' && !!svcSel;
    if (!validate(form, needService)) return false;
    const status = form.querySelector('.form__status');
    const btn = form.querySelector('[type="submit"]');
    status && (status.textContent = '', status.classList.remove('is-error'));
    btn && (btn.disabled = true, btn.classList.add('is-loading'));
    const branch = form.querySelector('select[name="branch"]')?.value || '';
    const details = [form.querySelector('[name="details"]')?.value, form.dataset.presetDetails, extra.details, branch && `Філія: ${branch}`, `Сторінка: ${decodeURI(location.pathname)}`]
      .filter(Boolean)
      .join(' · ');
    const payload = {
      kind,
      username: form.querySelector('[name="username"]').value.trim(),
      tel: form.querySelector('[name="tel"]').value.trim(),
      service: svcSel?.value || extra.service || form.dataset.presetService || '',
      location: details,
    };
    try {
      const r = await sendLead(payload);
      if (r.status === 'mail_sent') {
        track('lead_submit', { form: kind, service: payload.service });
        return true;
      }
      if (r.status === 'validation_failed' && Array.isArray(r.invalid_fields)) {
        r.invalid_fields.forEach((f) => setError(form, f.field, f.message));
        if (!r.invalid_fields.some((f) => form.querySelector(`[name="${f.field}"]`))) throw new Error('validation');
        return false;
      }
      throw new Error(r.status || 'failed');
    } catch (err) {
      if (status) {
        status.classList.add('is-error');
        status.innerHTML = `Не вдалося надіслати заявку. Спробуйте ще раз або зателефонуйте: <a href="tel:+38${CONFIG.phone.replace(/\D/g, '')}">${CONFIG.phone}</a>`;
      }
      track('lead_error', { form: kind, reason: String(err && err.message) });
      return false;
    } finally {
      btn && (btn.disabled = false, btn.classList.remove('is-loading'));
    }
  }

  // plain forms (modals, moto page)
  $$('form[data-form]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ok = await handleSubmit(form);
      if (!ok) return;
      const box = form.closest('.modal__box, .quiz') || form.parentElement;
      const done = box && box.querySelector('[data-done]');
      form.hidden = true;
      if (box) $$('.modal__head', box).forEach((h) => (h.hidden = true));
      if (done) {
        done.hidden = false;
        const b = done.querySelector('button');
        if (b) b.focus(); else { done.setAttribute('tabindex', '-1'); done.focus(); }
      }
    });
  });

  /* ---------------- modals ---------------- */
  let lastFocus = null;
  function openModal(name, trigger) {
    const dlg = document.getElementById(`modal-${name}`);
    if (!dlg) return;
    const form = dlg.querySelector('form');
    const done = dlg.querySelector('[data-done]');
    const head = dlg.querySelector('.modal__head');
    // reset to a fresh state
    if (form) { form.hidden = false; form.reset(); $$('.field', form).forEach((f) => f.classList.remove('is-invalid')); $$('.field__error', form).forEach((p) => (p.textContent = '')); const st = form.querySelector('.form__status'); st && (st.textContent = ''); }
    if (done) done.hidden = true;
    if (head) head.hidden = false;
    const ctx = dlg.querySelector('[data-modal-context]');
    if (ctx) {
      ctx.dataset.default = ctx.dataset.default || ctx.innerHTML;
      const c = trigger && trigger.dataset.context;
      ctx.innerHTML = c ? `Ви обрали: <b>${c.replace(/</g, '&lt;')}</b>. Залиште контакти — адміністратор передзвонить і підтвердить запис.` : ctx.dataset.default;
      const det = form && form.querySelector('[name="details"]');
      if (det) det.value = c || '';
    }
    if (form && trigger) {
      const s = form.querySelector('select[name="service"]');
      if (s && trigger.dataset.service) s.value = trigger.dataset.service;
      const b = form.querySelector('select[name="branch"]');
      if (b && trigger.dataset.branch) b.value = trigger.dataset.branch;
    }
    lastFocus = document.activeElement;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.body.classList.add('modal-open');
    track('modal_open', { modal: name, context: trigger?.dataset.context || '' });
    setTimeout(() => { const first = dlg.querySelector('input:not([type=hidden])'); first && first.focus(); }, 60);
  }
  function closeModal(dlg) {
    if (dlg.open && typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
  }
  $$('dialog.modal').forEach((dlg) => {
    dlg.addEventListener('close', () => { document.body.classList.remove('modal-open'); lastFocus && lastFocus.focus && lastFocus.focus(); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) closeModal(dlg); });
  });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open]');
    if (!t) return;
    e.preventDefault();
    openModal(t.dataset.open, t);
  });

  /* ---------------- quiz ---------------- */
  const quiz = $('[data-quiz]');
  if (quiz) {
    const steps = $$('[data-qstep]', quiz);
    const nEl = $('[data-quiz-n]', quiz), totalEl = $('[data-quiz-total]', quiz), bar = $('[data-quiz-bar]', quiz);
    const back = $('[data-quiz-back]', quiz), skip = $('[data-quiz-skip]', quiz);
    let history = ['goal'];
    let skipped = false;
    const val = (n) => quiz.querySelector(`input[name="${n}"]:checked`)?.value || '';
    const flow = () => {
      const g = val('goal');
      const f = ['goal'];
      if (!g || g === 'full' || g === 'theory') f.push('format');
      if (!g || g === 'full' || g === 'practice' || g === 'renew') f.push('gear');
      f.push('contact');
      return f;
    };
    function show(name) {
      steps.forEach((s) => { const on = s.dataset.qstep === name; s.hidden = !on; s.classList.toggle('is-active', on); });
      const f = flow();
      const i = skipped ? f.length - 1 : f.indexOf(name);
      nEl.textContent = i + 1;
      totalEl.textContent = f.length;
      bar.style.width = `${((i + 1) / f.length) * 100}%`;
      back.hidden = history.length < 2;
      skip.hidden = name === 'contact';
      if (name === 'contact') setTimeout(() => quiz.querySelector('[name="username"]').focus({ preventScroll: true }), 50);
    }
    quiz.addEventListener('change', (e) => {
      if (e.target.type !== 'radio') return;
      const cur = e.target.name;
      const f = flow();
      const next = f[f.indexOf(cur) + 1];
      setTimeout(() => { history.push(next); show(next); }, reduced ? 0 : 220);
    });
    back.addEventListener('click', () => { history.pop(); skipped = false; show(history[history.length - 1]); });
    skip.addEventListener('click', () => { skipped = true; history.push('contact'); show('contact'); });
    const goalLabel = { full: 'Отримати посвідчення (теорія + практика)', theory: 'Тільки теорія ПДР', practice: 'Тільки уроки водіння', renew: 'Відновлення навичок', moto: 'Мотошкола А / А1' };
    const serviceFor = (g, fmt) => {
      if (g === 'practice') return 'Практичний курс';
      if (g === 'renew') return 'Відновлення навичок';
      if (g === 'moto') return 'Індивідуальні заняття';
      return fmt === 'Online у Zoom' || fmt === 'Відеоуроки' ? 'Теорія онлайн' : 'Теорія офлайн';
    };
    quiz.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (history[history.length - 1] !== 'contact') return; // Enter pressed on an option step
      const g = val('goal'), fmt = val('format'), gear = val('gear');
      const details = ['Квіз', g && goalLabel[g], fmt && `Формат ПДР: ${fmt}`, gear && `Коробка: ${gear}`].filter(Boolean).join(' · ');
      const ok = await handleSubmit(quiz, { kind: g ? 'request' : 'consult', service: serviceFor(g, fmt), details });
      if (!ok) return;
      steps.forEach((s) => (s.hidden = true));
      $('.quiz__top', quiz).hidden = true;
      $('.quiz__nav', quiz).hidden = true;
      const done = $('[data-done]', quiz);
      done.hidden = false;
      done.setAttribute('tabindex', '-1');
      done.focus();
    });
    show('goal');
  }

  /* ---------------- schedule finder ---------------- */
  const finder = $('[data-finder]');
  if (finder) {
    const tabs = $$('[data-tab]', finder);
    const panels = $$('[data-panel]', finder);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const parse = (s) => { const [d, m, y] = s.split('.').map(Number); return new Date(y, m - 1, d); };
    panels.forEach((p) => {
      const slots = $$('[data-start]', p);
      let best = null;
      slots.forEach((s) => {
        const d = parse(s.dataset.start);
        const past = d < today;
        s.classList.toggle('is-past', past);
        if (!past && (!best || d < best.d)) best = { d, s };
      });
      slots.forEach((s) => s.classList.toggle('is-next', !!best && parse(s.dataset.start).getTime() === best.d.getTime()));
      const tab = tabs.find((t) => t.dataset.tab === p.dataset.panel);
      const badge = tab && $('[data-next]', tab);
      if (badge) badge.textContent = best ? `старт ${best.s.dataset.start.slice(0, 5)}` : '';
    });
    const select = (tab, focus) => {
      tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      panels.forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab));
      if (focus) tab.focus();
      if (innerWidth <= 980) tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced ? 'auto' : 'smooth' });
      track('branch_select', { branch: tab.dataset.tab });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const k = e.key;
        let j = null;
        if (k === 'ArrowDown' || k === 'ArrowRight') j = (i + 1) % tabs.length;
        if (k === 'ArrowUp' || k === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        if (k === 'Home') j = 0;
        if (k === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j], true); }
      });
    });
  }

  /* ---------------- instructors rail ---------------- */
  $$('[data-rail]').forEach((rail) => {
    const track_ = $('[data-rail-track]', rail);
    const prev = $('[data-rail-prev]', rail), next = $('[data-rail-next]', rail), prog = $('[data-rail-progress]', rail);
    const update = () => {
      const { scrollLeft: l, scrollWidth: w, clientWidth: c } = track_;
      prog.style.width = `${Math.min(100, (c / w) * 100)}%`;
      prog.style.marginLeft = `${(l / w) * 100}%`;
      prev.disabled = l < 4;
      next.disabled = l + c >= w - 4;
    };
    const step = () => Math.max(260, track_.clientWidth * 0.8);
    prev.addEventListener('click', () => track_.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => track_.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));
    track_.addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
    const section = rail.closest('section');
    $$('[data-filter]', section).forEach((b) => {
      b.addEventListener('click', () => {
        $$('[data-filter]', section).forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        $$('.coach', track_).forEach((c) => (c.hidden = b.dataset.filter !== 'all' && c.dataset.gear !== b.dataset.filter));
        track_.scrollTo({ left: 0 });
        update();
      });
    });
  });

  /* ---------------- clamp "read more" ---------------- */
  const initClamp = () => $$('[data-clamp]').forEach((q) => {
    const btn = q.parentElement.querySelector('[data-clamp-btn]');
    if (!btn || btn._init) return;
    if (q.scrollHeight > q.clientHeight + 4) {
      btn.hidden = false;
      btn._init = true;
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', () => {
        const open = q.classList.toggle('is-open');
        btn.textContent = open ? 'Згорнути' : 'Читати повністю';
        btn.setAttribute('aria-expanded', String(open));
      });
    }
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(initClamp); else addEventListener('load', initClamp);

  /* ---------------- lite YouTube ---------------- */
  $$('[data-yt]').forEach((el) => {
    el.addEventListener('click', () => {
      if (el.querySelector('iframe')) return;
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${el.dataset.yt}?autoplay=1&rel=0`;
      f.title = 'Відео автошколи Indycar';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      el.innerHTML = '';
      el.appendChild(f);
      track('video_play', { id: el.dataset.yt });
    });
  });

  /* ---------------- reviews page: year filter ---------------- */
  const rv = $('[data-reviews]');
  if (rv) {
    const PAGE = 12;
    let year = 'all';
    let shown = PAGE;
    const items = $$('.masonry__item', rv);
    const moreWrap = $('[data-more-wrap]');
    const moreBtn = $('[data-more]');
    const moreN = $('[data-more-n]');
    const render = () => {
      const match = items.filter((it) => year === 'all' || it.dataset.y === year);
      items.forEach((it) => (it.hidden = true));
      match.forEach((it, i) => (it.hidden = i >= shown));
      const left = match.length - shown;
      if (moreWrap) {
        moreWrap.hidden = left <= 0;
        if (moreN) moreN.textContent = left > 0 ? `(${left})` : '';
      }
      initClamp();
    };
    $$('[data-year]').forEach((b) => b.addEventListener('click', () => {
      $$('[data-year]').forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      year = b.dataset.year;
      shown = PAGE;
      render();
    }));
    if (moreBtn) moreBtn.addEventListener('click', () => {
      const first = items.filter((it) => !it.hidden).length;
      shown += PAGE;
      render();
      const next = items.filter((it) => !it.hidden)[first];
      const focusEl = next && next.querySelector('.rcard');
      if (focusEl) { focusEl.setAttribute('tabindex', '-1'); focusEl.focus({ preventScroll: true }); }
    });
    render();
  }

  /* ---------------- documents search ---------------- */
  const dq = $('[data-docsearch]');
  if (dq) {
    const items = $$('[data-docs] .doc');
    const empty = $('[data-docs-empty]');
    dq.addEventListener('input', () => {
      const q = dq.value.trim().toLowerCase();
      let n = 0;
      items.forEach((it) => { const hit = !q || it.textContent.toLowerCase().includes(q); it.hidden = !hit; n += hit; });
      empty.hidden = n > 0;
    });
  }

  /* ---------------- reveal on scroll ---------------- */
  const rev = $$('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rev.forEach((el) => io.observe(el));
  } else rev.forEach((el) => el.classList.add('is-in'));
})();
