import { site, tel, prices } from '../data/site.mjs';
import documents from '../data/documents.json' with { type: 'json' };
import reviews from '../data/reviews.json' with { type: 'json' };
import { icon } from './icons.mjs';
import { fmt, leadFields } from './layout.mjs';
import { reviewCard } from './reviews.mjs';

export function motoPage() {
  const pick = ['Olesia Kovalova', 'Таня Невідома', 'Anna Naumenko'];
  const rv = pick.map((n) => reviews.find((r) => r.name === n)).filter(Boolean);
  return `
<section class="mhero">
  <div class="wrap mhero__grid">
    <div class="mhero__copy">
      <nav class="crumbs" aria-label="Навігаційний ланцюжок"><a href="../">Головна</a>${icon('chevron', 'i--sm')}<span aria-current="page">Мотошкола</span></nav>
      <p class="chip chip--red">Нове</p>
      <h1 class="h1">Мотошкола <mark>Indycar</mark>: категорії А та А1</h1>
      <p class="mhero__lead">Практичні заняття з керування мотоциклом категорій А та А1. Заняття проходять у суботу, неділю та понеділок, тривалість одного заняття — 60 хвилин.</p>
      <div class="mhero__price">
        <span>Вартість 1 години (60 хвилин) заняття</span>
        <b>${fmt(prices.moto)} грн</b>
      </div>
      <div class="hero__actions">
        <button class="btn btn--primary btn--lg" type="button" data-open="request" data-service="Індивідуальні заняття" data-context="Мотошкола: категорії А / А1"><span>Записатися на заняття</span>${icon('arrow')}</button>
        <a class="btn btn--ghost btn--lg" href="${tel(site.phones[0])}" data-track="call">${icon('phone', 'i--sm')}${site.phones[0]}</a>
      </div>
    </div>
    <div class="mhero__visual">
      <img src="../assets/img/moto.webp" width="900" height="963" alt="Мотошкола Indycar — заняття з керування мотоциклом" fetchpriority="high">
    </div>
  </div>
  <div class="stripe" aria-hidden="true"></div>
</section>

<section class="section">
  <div class="wrap">
    <header class="shead">
      <p class="eyebrow">Що потрібно знати</p>
      <h2 class="h2">Коротко про заняття</h2>
    </header>
    <ul class="facts">
      <li class="fact reveal"><span class="fact__k">Категорії</span><b class="fact__v">А та А1</b><p>Практичні заняття з керування мотоциклом.</p></li>
      <li class="fact reveal" style="--d:80ms"><span class="fact__k">Дні занять</span><b class="fact__v">Сб · Нд · Пн</b><p>Заняття проходять у суботу, неділю та понеділок.</p></li>
      <li class="fact reveal" style="--d:160ms"><span class="fact__k">Тривалість</span><b class="fact__v">60 хвилин</b><p>Тривалість одного заняття.</p></li>
      <li class="fact fact--accent reveal" style="--d:240ms"><span class="fact__k">Вартість</span><b class="fact__v">${fmt(prices.moto)} грн</b><p>За 1 годину (60 хвилин) заняття.</p></li>
    </ul>
  </div>
</section>

<section class="section lead lead--inline" aria-labelledby="ml-title">
  <div class="wrap lead__grid">
    <div class="lead__intro">
      <p class="eyebrow eyebrow--dark">Запис на заняття</p>
      <h2 class="h2" id="ml-title">Залиште заявку — підберемо зручний день</h2>
      <p>Адміністратор передзвонить, відповість на питання та запише вас на заняття.</p>
      <ul class="lead__contacts">
        <li><a href="${tel(site.phones[0])}" data-track="call">${icon('phone')}${site.phones[0]}</a></li>
        <li><a href="${site.messengers.telegram}" target="_blank" rel="noopener">${icon('telegram')}Написати в Telegram</a></li>
      </ul>
    </div>
    <div class="quiz quiz--plain">
      <form class="form" data-form data-preset-service="Індивідуальні заняття" data-preset-details="Мотошкола: категорії А / А1" novalidate>
        ${leadFields({ kind: 'request', idp: 'mf', service: false, branch: false, submit: 'Записатися в мотошколу' })}
      </form>
      <div class="quiz__done" data-done hidden>
        <div class="done__icon">${icon('check')}</div>
        <h3 class="h3">Дякуємо! Заявку отримано</h3>
        <p>Найближчим часом з вами зв’яжеться адміністратор автошколи.</p>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <header class="shead shead--row">
      <div>
        <p class="eyebrow">Також в Indycar</p>
        <h2 class="h2">Навчання водінню автомобіля</h2>
      </div>
      <a class="btn btn--dark" href="../#courses"><span>Курси і ціни</span>${icon('arrow')}</a>
    </header>
    <div class="xsell">
      <a class="xsell__item reveal" href="../#courses"><b>Теорія ПДР + практика</b><span>ПДР в класі ${fmt(prices.theoryClass)} грн, online ${fmt(prices.theoryOnline)} грн, урок водіння ${fmt(prices.lesson)} грн</span>${icon('arrow')}</a>
      <a class="xsell__item reveal" href="${site.instructorSite}" target="_blank" rel="noopener"><b>Відновлення навичок водіння</b><span>від ${fmt(prices.renewFrom)} грн за 60 хвилин, індивідуальний графік</span>${icon('external')}</a>
      <a class="xsell__item reveal" href="../#schedule"><b>Розклад груп і філії</b><span>13 філій у Києві та області + онлайн у Zoom</span>${icon('arrow')}</a>
    </div>
  </div>
</section>

<section class="section reviews reviews--compact">
  <div class="wrap">
    <header class="shead shead--row">
      <div><p class="eyebrow">Відгуки</p><h2 class="h2">Що кажуть учні Indycar</h2></div>
      <a class="btn btn--ghost" href="../відгуки/"><span>Усі відгуки</span>${icon('arrow')}</a>
    </header>
    <div class="reviews__grid reviews__grid--3">${rv.map((r, i) => reviewCard(r, i)).join('')}</div>
  </div>
</section>`;
}

export function documentsPage() {
  return `
<section class="phero phero--compact">
  <div class="wrap">
    <nav class="crumbs" aria-label="Навігаційний ланцюжок"><a href="../">Головна</a>${icon('chevron', 'i--sm')}<span aria-current="page">Документи</span></nav>
    <h1 class="h1">Документи</h1>
    <p class="phero__lead">Інформація про заклад освіти, що оприлюднюється відповідно до законодавства. Усі документи відкриваються у форматі PDF.</p>
  </div>
</section>
<section class="section section--tight">
  <div class="wrap">
    <div class="docsearch">
      <label class="visually-hidden" for="docq">Пошук документа</label>
      <input id="docq" type="search" placeholder="Пошук за назвою документа…" data-docsearch autocomplete="off">
    </div>
    <ol class="docs" data-docs>
      ${documents
        .map(
          (d) => `<li class="doc">
        <span class="doc__n">${String(d.n).padStart(2, '0')}</span>
        <span class="doc__t">${d.title}</span>
        <a class="doc__a" href="${d.url}" target="_blank" rel="noopener" aria-label="Переглянути PDF: ${d.title}">${icon('doc', 'i--sm')}<span>Переглянути PDF</span></a>
      </li>`,
        )
        .join('')}
    </ol>
    <p class="docs__empty" data-docs-empty hidden>Нічого не знайдено. Спробуйте іншу назву.</p>
  </div>
</section>`;
}

export function notFoundPage() {
  return `
<section class="nf">
  <div class="wrap nf__in">
    <p class="nf__code" data-code="404" aria-hidden="true"></p>
    <h1 class="h1">Схоже, ви з’їхали з маршруту</h1>
    <p class="phero__lead">Такої сторінки немає. Поверніться на головну або залиште заявку — ми передзвонимо.</p>
    <div class="phero__actions">
      <a class="btn btn--primary btn--lg" href="./"><span>На головну</span>${icon('arrow')}</a>
      <button class="btn btn--ghost btn--lg" type="button" data-open="request">Записатися на навчання</button>
    </div>
  </div>
</section>`;
}
