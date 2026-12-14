import { site, tel, nav, forms } from '../data/site.mjs';
import { icon } from './icons.mjs';
import branches from '../data/branches.json' with { type: 'json' };

export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const fmt = (n) => n.toLocaleString('uk-UA').replace(/ /g, ' ');

/** Shared lead-form markup. `kind` selects the CF7 form on submit. */
export function leadFields({ kind = 'request', idp = 'f', service = true, branch = true, submit = 'Записатися', dark = false } = {}) {
  const branchOptions = branches
    .map((b) => `<option value="${esc(b.title)}">${esc(b.city === 'Онлайн' ? b.title : `${b.title} — ${b.address}`)}</option>`)
    .join('');
  return `
  <input type="hidden" name="kind" value="${kind}">
  <input type="hidden" name="details" value="">
  <div class="field">
    <label for="${idp}-name">Ваше ім’я</label>
    <input id="${idp}-name" name="username" type="text" autocomplete="given-name" required minlength="2" maxlength="60" placeholder="Як до вас звертатися?">
    <p class="field__error" data-error-for="username"></p>
  </div>
  <div class="field">
    <label for="${idp}-tel">Телефон</label>
    <input id="${idp}-tel" name="tel" type="tel" inputmode="tel" autocomplete="tel" required placeholder="+38 (0__) ___-__-__" data-phone>
    <p class="field__error" data-error-for="tel"></p>
  </div>
  ${service ? `
  <div class="field">
    <label for="${idp}-service">Що вас цікавить</label>
    <div class="select"><select id="${idp}-service" name="service" required>
      <option value="">Оберіть послугу</option>
      ${forms.services.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}
    </select>${icon('chevronDown')}</div>
    <p class="field__error" data-error-for="service"></p>
  </div>` : ''}
  ${branch ? `
  <div class="field">
    <label for="${idp}-branch">Філія <span class="field__opt">(необов’язково)</span></label>
    <div class="select"><select id="${idp}-branch" name="branch">
      <option value="">Підберіть мені найзручнішу</option>
      ${branchOptions}
    </select>${icon('chevronDown')}</div>
  </div>` : ''}
  <button class="btn btn--primary btn--lg btn--block" type="submit"><span>${submit}</span>${icon('arrow')}</button>
  <p class="form__legal${dark ? ' form__legal--dark' : ''}">Натискаючи кнопку, ви погоджуєтесь з політикою обробки персональних даних. Ми передзвонимо та відповімо на всі питання.</p>
  <p class="form__status" role="status" aria-live="polite"></p>`;
}

function head({ title, description, path, root, ogImage = 'assets/og.jpg', jsonld = [] }) {
  const url = site.domain + path;
  return `<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8">
<script>document.documentElement.classList.add('js')</script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#FFD403">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.domain}/${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="${root}assets/favicon.png">
<link rel="apple-touch-icon" href="${root}assets/apple-touch-icon.png">
<link rel="preload" href="${root}assets/fonts/rubik-cyrillic-700-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${root}assets/fonts/inter-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/css/main.css?v=__V__">
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${site.gtm}');</script>
</head>`;
}

function header({ root, home }) {
  const href = (h) => (home ? h : `${root}${h}`);
  return `
<a class="skip" href="#main">Перейти до змісту</a>
<header class="hdr" data-header>
  <div class="hdr__in wrap">
    <a class="hdr__logo" href="${root || './'}" aria-label="${site.name} — на головну">
      <img src="${root}assets/img/logo.webp" width="359" height="212" alt="${site.name}">
    </a>
    <nav class="hdr__nav" aria-label="Головне меню">
      <ul>
        ${nav.map((n) => `<li><a href="${href(n.href)}">${n.label}</a></li>`).join('')}
        <li><a class="hdr__new" href="${root}мотошкола/">Мотошкола <span class="badge badge--red">Нове</span></a></li>
      </ul>
    </nav>
    <div class="hdr__contact">
      <div class="phones" data-dropdown>
        <button class="phones__btn" type="button" aria-expanded="false" aria-haspopup="true" data-dropdown-btn>
          <span class="phones__label">${site.support}</span>
          <span class="phones__main">${site.phones[0]}</span>${icon('chevronDown')}
        </button>
        <div class="phones__menu" data-dropdown-menu hidden>
          ${site.phones.map((p) => `<a href="${tel(p)}" data-track="call">${icon('phone')}${p}</a>`).join('')}
          <div class="phones__msg">
            <a href="${site.messengers.telegram}" target="_blank" rel="noopener" aria-label="Telegram">${icon('telegram')}</a>
            <a href="${site.messengers.viber}" aria-label="Viber">${icon('viber')}</a>
            <a href="${site.messengers.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon('whatsapp')}</a>
          </div>
        </div>
      </div>
      <a class="hdr__call" href="${tel(site.phones[0])}" aria-label="Подзвонити ${site.phones[0]}" data-track="call">${icon('phone')}</a>
      <button class="btn btn--primary hdr__cta" type="button" data-open="request">Записатися</button>
      <button class="hdr__burger" type="button" aria-label="Відкрити меню" aria-expanded="false" aria-controls="mnav" data-burger><span></span><span></span><span></span></button>
    </div>
  </div>
  <div class="mnav" id="mnav" data-mnav hidden>
    <nav aria-label="Мобільне меню">
      ${nav.map((n) => `<a href="${href(n.href)}">${n.label}${icon('chevron')}</a>`).join('')}
      <a href="${root}мотошкола/">Мотошкола <span class="badge badge--red">Нове</span>${icon('chevron')}</a>
      <a href="${root}відгуки/">Усі відгуки${icon('chevron')}</a>
      <a href="${root}документи/">Документи${icon('chevron')}</a>
    </nav>
    <div class="mnav__contact">
      <p class="mnav__label">${site.support}</p>
      ${site.phones.map((p) => `<a class="mnav__phone" href="${tel(p)}" data-track="call">${p}</a>`).join('')}
      <div class="mnav__msg">
        <a href="${site.messengers.telegram}" target="_blank" rel="noopener">${icon('telegram')}Telegram</a>
        <a href="${site.messengers.viber}">${icon('viber')}Viber</a>
        <a href="${site.messengers.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>
      </div>
      <button class="btn btn--primary btn--lg btn--block" type="button" data-open="request">Записатися на навчання</button>
    </div>
  </div>
</header>`;
}

function footer({ root, home }) {
  const href = (h) => (home ? h : `${root}${h}`);
  const kyiv = branches.filter((b) => b.city === 'Київ');
  const region = branches.filter((b) => b.city === 'Київська область');
  return `
<footer class="ftr">
  <div class="stripe" aria-hidden="true"></div>
  <div class="wrap ftr__grid">
    <div class="ftr__brand">
      <img src="${root}assets/img/logo-light.webp" width="359" height="212" alt="${site.name}" loading="lazy">
      <p>Інструктори INDYCAR — дипломовані спеціалісти з багаторічним досвідом водіння та стабільною психікою. Якісно і недорого навчаємо водінню.</p>
      <div class="social">
        <a href="${site.socials.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icon('facebook')}</a>
        <a href="${site.socials.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icon('instagram')}</a>
        <a href="${site.socials.youtube}" target="_blank" rel="noopener" aria-label="YouTube">${icon('youtube')}</a>
        <a href="${site.socials.tiktok}" target="_blank" rel="noopener" aria-label="TikTok">${icon('tiktok')}</a>
      </div>
    </div>
    <div class="ftr__col">
      <h2 class="ftr__h">Навігація</h2>
      <ul>
        <li><a href="${href('#courses')}">Курси і ціни</a></li>
        <li><a href="${href('#schedule')}">Розклад груп</a></li>
        <li><a href="${href('#instructors')}">Інструктори</a></li>
        <li><a href="${root}відгуки/">Відгуки</a></li>
        <li><a href="${root}мотошкола/">Мотошкола</a></li>
        <li><a href="${root}документи/">Документи</a></li>
        <li><a href="${site.instructorSite}" target="_blank" rel="noopener">Обрати інструктора ${icon('external', 'i--sm')}</a></li>
      </ul>
    </div>
    <div class="ftr__col">
      <h2 class="ftr__h">Контакти</h2>
      <ul class="ftr__contacts">
        ${site.phones.map((p) => `<li><a href="${tel(p)}" data-track="call">${p}</a></li>`).join('')}
        <li><a href="mailto:${site.email}">${site.email}</a></li>
      </ul>
      <div class="ftr__msg">
        <a href="${site.messengers.telegram}" target="_blank" rel="noopener" aria-label="Telegram">${icon('telegram')}</a>
        <a href="${site.messengers.viber}" aria-label="Viber">${icon('viber')}</a>
        <a href="${site.messengers.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon('whatsapp')}</a>
      </div>
      <p class="ftr__note">${site.support}</p>
    </div>
    <div class="ftr__col ftr__col--wide">
      <h2 class="ftr__h">Філії автошколи</h2>
      <div class="ftr__branches">
        <div><p class="ftr__city">Київ</p><ul>${kyiv.map((b) => `<li>${esc(b.address)}</li>`).join('')}</ul></div>
        <div><p class="ftr__city">Київська область</p><ul>${region.map((b) => `<li>${esc(b.address)}, ${esc(b.title.split(',')[0])}</li>`).join('')}</ul></div>
      </div>
    </div>
  </div>
  <div class="wrap ftr__bottom">
    <p>© 2022–2026 ${site.name}. Всі права захищені.</p>
    <a href="${root}документи/">Інформація про заклад освіти</a>
  </div>
</footer>`;
}

function modals() {
  return `
<dialog class="modal" id="modal-request" aria-labelledby="mr-title" data-modal="request">
  <div class="modal__box">
    <button class="modal__close" type="button" aria-label="Закрити" data-close>${icon('close')}</button>
    <div class="modal__head">
      <p class="eyebrow">Заявка на навчання</p>
      <h2 class="modal__title" id="mr-title">Запишіться — ми передзвонимо</h2>
      <p class="modal__sub" data-modal-context>Адміністратор допоможе обрати зручний час, філію та форму навчання.</p>
    </div>
    <form class="form" data-form novalidate>
      ${leadFields({ kind: 'request', idp: 'mr', submit: 'Надіслати заявку' })}
    </form>
    <div class="modal__done" data-done hidden>
      <div class="done__icon">${icon('check')}</div>
      <h2 class="modal__title">Дякуємо! Заявку отримано</h2>
      <p>Найближчим часом з вами зв’яжеться адміністратор автошколи.</p>
      <button class="btn btn--dark" type="button" data-close>Зрозуміло</button>
    </div>
  </div>
</dialog>
<dialog class="modal" id="modal-certificate" aria-labelledby="mc-title" data-modal="certificate">
  <div class="modal__box">
    <button class="modal__close" type="button" aria-label="Закрити" data-close>${icon('close')}</button>
    <div class="modal__head">
      <p class="eyebrow">${icon('gift', 'i--sm')} Подарунковий сертифікат</p>
      <h2 class="modal__title" id="mc-title">Ідеальний подарунок для майбутнього водія</h2>
      <p class="modal__sub">Сертифікат на практичні уроки водіння, теоретичний курс або відновлення навичок. Залиште контакти — підберемо варіант.</p>
    </div>
    <form class="form" data-form novalidate>
      ${leadFields({ kind: 'certificate', idp: 'mc', service: false, branch: false, submit: 'Замовити сертифікат' })}
    </form>
    <div class="modal__done" data-done hidden>
      <div class="done__icon">${icon('check')}</div>
      <h2 class="modal__title">Дякуємо! Заявку отримано</h2>
      <p>Найближчим часом з вами зв’яжеться адміністратор автошколи.</p>
      <button class="btn btn--dark" type="button" data-close>Зрозуміло</button>
    </div>
  </div>
</dialog>`;
}

function mobileBar(root) {
  return `
<nav class="mbar" data-mbar aria-label="Швидкий зв’язок">
  <a class="mbar__btn" href="${tel(site.phones[0])}" data-track="call">${icon('phone')}<span>Дзвінок</span></a>
  <a class="mbar__btn" href="${site.messengers.telegram}" target="_blank" rel="noopener">${icon('telegram')}<span>Telegram</span></a>
  <button class="btn btn--primary mbar__cta" type="button" data-open="request">Записатися</button>
</nav>`;
}

export function page({ title, description, path, root = '', home = false, body, jsonld, bodyClass = '' }) {
  return `${head({ title, description, path, root, jsonld })}
<body class="${bodyClass}">
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${site.gtm}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
${header({ root, home })}
<main id="main">
${body}
</main>
${footer({ root, home })}
${modals()}
${mobileBar(root)}
<script src="${root}assets/js/main.js?v=__V__" defer></script>
</body>
</html>`;
}
