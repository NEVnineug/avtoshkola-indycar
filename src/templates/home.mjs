import { site, tel, prices, course, faq, benefits } from '../data/site.mjs';
import branches from '../data/branches.json' with { type: 'json' };
import instructors from '../data/instructors.json' with { type: 'json' };
import reviews from '../data/reviews.json' with { type: 'json' };
import { icon } from './icons.mjs';
import { esc, fmt, leadFields } from './layout.mjs';
import { reviewCard, parseDate } from './reviews.mjs';

const classroomCount = branches.filter((b) => b.classroom).length;
const mech = instructors.filter((i) => i.gear === 'механіка').length;
const auto = instructors.length - mech;

/** Earliest start date that is today or later (computed at build; refreshed in the browser by JS). */
function nextStart(b, now) {
  const dates = b.groups.flatMap((g) => g.slots.map((s) => s.start)).map((d) => [d, parseDate(d)]);
  const fut = dates.filter(([, t]) => t >= now).sort((a, b) => a[1] - b[1]);
  return fut[0]?.[0] || '';
}

function hero() {
  return `
<section class="hero" aria-labelledby="hero-title">
  <div class="hero__tri" aria-hidden="true"></div>
  <div class="wrap hero__grid">
    <div class="hero__copy">
      <p class="chip chip--dark">${icon('pin', 'i--sm')} ${classroomCount} філій у Києві та області + онлайн</p>
      <h1 class="hero__title" id="hero-title"><span class="hero__title-main">Навчимо водити <mark>впевнено</mark></span><span class="hero__title-sub">від теорії ПДР до іспиту в ТСЦ</span></h1>
      <p class="hero__lead">Інструктори INDYCAR — дипломовані спеціалісти з багаторічним досвідом водіння та стабільною психікою. Якісно і недорого навчаємо водінню. У нас діють постійні знижки!</p>
      <div class="hero__actions">
        <button class="btn btn--primary btn--lg" type="button" data-open="request" data-track="hero_cta"><span>Записатися на навчання</span>${icon('arrow')}</button>
        <a class="btn btn--ghost btn--lg" href="#schedule">${icon('calendar', 'i--sm')}Розклад груп</a>
      </div>
      <dl class="hero__prices" aria-label="Ціни">
        <div><dt>ПДР в класі</dt><dd>${fmt(prices.theoryClass)} грн</dd></div>
        <div><dt>ПДР online</dt><dd>${fmt(prices.theoryOnline)} грн</dd></div>
        <div><dt>Урок, 60 хв</dt><dd>${fmt(prices.lesson)} грн</dd></div>
      </dl>
    </div>
    <div class="hero__visual">
      <picture>
        <source media="(max-width: 700px)" srcset="assets/img/hero-car-sm.webp">
        <img src="assets/img/hero-car.webp" width="1060" height="574" alt="Навчальний автомобіль автошколи INDYCAR" fetchpriority="high">
      </picture>
      <div class="ticket">
        <p class="ticket__head">Ціни в усіх філіях</p>
        <dl>
          <div><dt>Теорія ПДР в класі</dt><dd>${fmt(prices.theoryClass)} грн</dd></div>
          <div><dt>Теорія ПДР online</dt><dd>${fmt(prices.theoryOnline)} грн</dd></div>
          <div><dt>Урок водіння, 60 хв</dt><dd>${fmt(prices.lesson)} грн</dd></div>
        </dl>
        <p class="ticket__foot">${icon('wallet', 'i--sm')} Можлива поетапна оплата</p>
      </div>
    </div>
  </div>
  <div class="hero__band">
    <div class="wrap">
      <ul class="hero__facts" aria-label="Коротко про навчання">
        <li><b>${course.theoryWeeks} тижнів</b><span>теорія ПДР</span></li>
        <li><b>${course.practiceWeeks} тижнів</b><span>практика водіння</span></li>
        <li><b>${instructors.length}</b><span>інструктори</span></li>
        <li><b>24/7</b><span>підтримка учнів</span></li>
      </ul>
    </div>
  </div>
  <div class="stripe" aria-hidden="true"></div>
</section>`;
}

function benefitsSection() {
  return `
<section class="benefits" aria-labelledby="benefits-title">
  <div class="wrap">
    <h2 class="visually-hidden" id="benefits-title">Чому обирають Indycar</h2>
    <ul class="benefits__list">
      ${benefits.map((b) => `<li class="benefit reveal">${icon(b.icon)}<div><h3>${b.title}</h3><p>${b.text}</p></div></li>`).join('')}
    </ul>
  </div>
</section>`;
}

function courses() {
  return `
<section class="section courses" id="courses" aria-labelledby="courses-title">
  <div class="wrap">
    <header class="shead">
      <p class="eyebrow">Курси і ціни</p>
      <h2 class="h2" id="courses-title">Оберіть свій курс навчання</h2>
      <p class="shead__sub">Ціни однакові в усіх філіях. Можлива поетапна оплата, література — в подарунок.</p>
    </header>

    <article class="course-main reveal" aria-labelledby="cm-title">
      <div class="course-main__body">
        <p class="chip">${icon('wheel', 'i--sm')} Навчання з нуля</p>
        <h3 class="h3" id="cm-title">Теорія ПДР + практика водіння</h3>
        <p class="course-main__text">Тривалість теоретичного курсу — ${course.theoryWeeks} тижнів, практичного — ${course.practiceWeeks} тижнів. Адміністратори допоможуть обрати максимально зручний для вас час та форму навчання.</p>
        <h4 class="course-main__h">Три формати вивчення ПДР</h4>
        <ul class="formats">
          <li><span class="formats__n">01</span><div><b>В класі</b><span>у одній з ${classroomCount} філій</span></div></li>
          <li><span class="formats__n">02</span><div><b>Online</b><span>живе спілкування з викладачем у Zoom</span></div></li>
          <li><span class="formats__n">03</span><div><b>Відеоуроки</b><span>графік і час навчання обираєте самостійно</span></div></li>
        </ul>
        <ul class="ticks">
          <li>${icon('check')}Література в подарунок</li>
          <li>${icon('check')}Можлива поетапна оплата</li>
          <li>${icon('check')}Супроводження на іспитах у Сервісному центрі</li>
        </ul>
      </div>
      <aside class="course-main__price">
        <ul class="plist">
          <li><span>Курс ПДР в класі</span><b>${fmt(prices.theoryClass)} <small>грн</small></b></li>
          <li><span>Курс ПДР online</span><b>${fmt(prices.theoryOnline)} <small>грн</small></b></li>
          <li><span>1 урок водіння, 60 хвилин</span><b>${fmt(prices.lesson)} <small>грн</small></b></li>
        </ul>
        <button class="btn btn--primary btn--lg btn--block" type="button" data-open="request" data-service="Теорія офлайн" data-context="Курс: теорія ПДР + практика водіння"><span>Записатися на курс</span>${icon('arrow')}</button>
        <a class="btn btn--ghost btn--block" href="#schedule">${icon('calendar', 'i--sm')}Подивитися розклад груп</a>
      </aside>
    </article>

    <div class="course-row">
      <article class="ccard ccard--dark reveal" aria-labelledby="cr-title">
        <p class="chip chip--yellow">${icon('renew', 'i--sm')} Вже маєте посвідчення?</p>
        <h3 class="h3" id="cr-title">Відновлення навичок водіння</h3>
        <p>Навчання в максимально зручний для вас час. Графік навчання індивідуальний.</p>
        <p class="ccard__price"><small>від</small> ${fmt(prices.renewFrom)} грн <small>/ 60 хв</small></p>
        <p class="ccard__note">Вартість залежить від інструктора</p>
        <div class="ccard__actions">
          <a class="btn btn--primary" href="${site.instructorSite}" target="_blank" rel="noopener" data-track="instructor_site"><span>Обрати інструктора</span>${icon('external')}</a>
          <button class="btn btn--ghost-light" type="button" data-open="request" data-service="Відновлення навичок" data-context="Відновлення навичок водіння">Залишити заявку</button>
        </div>
      </article>

      <article class="ccard ccard--yellow reveal" aria-labelledby="cmoto-title">
        <img class="ccard__img" src="assets/img/moto.webp" width="900" height="963" alt="" loading="lazy">
        <p class="chip chip--red">Нове</p>
        <h3 class="h3" id="cmoto-title">Мотошкола</h3>
        <p>Практичні заняття з керування мотоциклом категорій А та А1. Сб, Нд, Пн.</p>
        <p class="ccard__price">${fmt(prices.moto)} грн <small>/ 60 хв</small></p>
        <a class="btn btn--dark" href="мотошкола/"><span>Детальніше</span>${icon('arrow')}</a>
      </article>

    </div>
  </div>
</section>`;
}

function process() {
  const steps = [
    ['Заявка', 'Залишаєте контакти — адміністратор допоможе обрати філію, час і форму навчання.'],
    [`Теорія ПДР · ${course.theoryWeeks} тижнів`, 'В класі, online у Zoom або у відеоуроках. Література — в подарунок.'],
    [`Практика · ${course.practiceWeeks} тижнів`, `Уроки по 60 хвилин з інструктором на механіці чи автоматі.`],
    ['Іспити в Сервісному центрі', 'Готуємо до практичного іспиту в ТСЦ і супроводжуємо на іспитах.'],
  ];
  return `
<section class="section process" aria-labelledby="process-title">
  <div class="wrap">
    <header class="shead shead--row">
      <div>
        <p class="eyebrow">Як проходить навчання</p>
        <h2 class="h2" id="process-title">Шлях до посвідчення — <mark>4 кроки</mark></h2>
      </div>
      <button class="btn btn--dark" type="button" data-open="request" data-context="Хочу почати навчання"><span>Почати з кроку 1</span>${icon('arrow')}</button>
    </header>
    <ol class="road">
      ${steps.map(([t, d], i) => `<li class="road__step reveal" style="--d:${i * 90}ms"><span class="road__n" aria-hidden="true">${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}
    </ol>
  </div>
</section>`;
}

function schedule(now) {
  const groupsHtml = (b) =>
    b.groups
      .map(
        (g) => `
      <div class="sgroup">
        <h4 class="sgroup__name">${g.name}</h4>
        <ul class="sgroup__slots">
          ${g.slots
            .map(
              (s) => `<li class="slot" data-start="${s.start}">
            <span class="slot__days">${icon('calendar', 'i--sm')}${esc(s.days)}</span>
            <span class="slot__time">${icon('clock', 'i--sm')}${s.time}</span>
            <span class="slot__start">старт <b>${s.start}</b></span>
            <button class="slot__btn" type="button" data-open="request" data-service="${b.classroom ? 'Теорія офлайн' : 'Теорія онлайн'}" data-branch="${esc(b.title)}" data-context="${esc(`${b.title}: ${g.name.toLowerCase()}, ${s.days} о ${s.time}, старт ${s.start}`)}">Записатися</button>
          </li>`,
            )
            .join('')}
        </ul>
      </div>`,
      )
      .join('');

  const groupsByCity = [
    ['Київ', branches.filter((b) => b.city === 'Київ')],
    ['Київська область', branches.filter((b) => b.city === 'Київська область')],
    ['Онлайн', branches.filter((b) => b.city === 'Онлайн')],
  ];

  return `
<section class="section schedule" id="schedule" aria-labelledby="schedule-title">
  <div class="wrap">
    <header class="shead">
      <p class="eyebrow">Розклад груп і філії</p>
      <h2 class="h2" id="schedule-title">Знайдіть групу поруч із домом</h2>
      <p class="shead__sub">${classroomCount} філій у Києві та області, а також онлайн-група в Zoom. Ранкові, вечірні групи та групи вихідного дня.</p>
    </header>
    <div class="finder" data-finder>
      <div class="finder__list" role="tablist" aria-label="Філії" aria-orientation="vertical">
        ${groupsByCity
          .map(
            ([city, list]) => `
          <p class="finder__city">${city}</p>
          ${list
            .map(
              (b, i) => `<button class="finder__tab" role="tab" id="tab-${b.id}" aria-controls="panel-${b.id}" aria-selected="${city === 'Київ' && i === 0}" tabindex="${city === 'Київ' && i === 0 ? 0 : -1}" data-tab="${b.id}">
                <span class="finder__tab-t">${esc(b.title)}</span>
                <span class="finder__tab-s">${esc(b.city === 'Онлайн' ? 'Zoom' : b.address)}</span>
                <span class="finder__next" data-next>${nextStart(b, now) ? `старт ${nextStart(b, now).slice(0, 5)}` : ''}</span>
              </button>`,
            )
            .join('')}`,
          )
          .join('')}
      </div>
      <div class="finder__panels">
        ${branches
          .map(
            (b, i) => `
        <div class="fpanel" role="tabpanel" id="panel-${b.id}" aria-labelledby="tab-${b.id}" ${i === 0 ? '' : 'hidden'} data-panel="${b.id}">
          <div class="fpanel__head">
            <div>
              <p class="fpanel__city">${b.city}</p>
              <h3 class="h3">${esc(b.title)}</h3>
              <p class="fpanel__addr">${icon(b.classroom ? 'pin' : 'online', 'i--sm')}${esc(b.address)}${b.note ? ` · ${esc(b.note)}` : ''}</p>
            </div>
            ${b.maps ? `<a class="btn btn--ghost btn--sm" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(b.maps)}" target="_blank" rel="noopener">${icon('route', 'i--sm')}Маршрут</a>` : ''}
          </div>
          <div class="fpanel__groups">${groupsHtml(b)}</div>
          <div class="fpanel__foot">
            <dl class="fpanel__prices">
              ${b.classroom ? `<div><dt>ПДР в класі</dt><dd>${fmt(prices.theoryClass)} грн</dd></div>` : ''}
              <div><dt>ПДР online</dt><dd>${fmt(prices.theoryOnline)} грн</dd></div>
              <div><dt>Урок водіння, 60 хв</dt><dd>${fmt(prices.lesson)} грн</dd></div>
            </dl>
            <button class="btn btn--primary" type="button" data-open="request" data-service="${b.classroom ? 'Теорія офлайн' : 'Теорія онлайн'}" data-branch="${esc(b.title)}" data-context="${esc('Філія: ' + b.title)}"><span>Записатися в цю філію</span>${icon('arrow')}</button>
          </div>
        </div>`,
          )
          .join('')}
      </div>
    </div>
    <p class="schedule__note">${icon('support', 'i--sm')}Не знайшли зручний час? <button class="link" type="button" data-open="request" data-context="Підібрати зручну групу">Залиште заявку</button> — адміністратор підбере групу та форму навчання.</p>
  </div>
</section>`;
}

function instructorsSection() {
  return `
<section class="section team" id="instructors" aria-labelledby="team-title">
  <div class="wrap">
    <header class="shead shead--row shead--light">
      <div>
        <p class="eyebrow eyebrow--yellow">Наші інструктори</p>
        <h2 class="h2" id="team-title">${instructors.length} інструкторів — <mark>механіка</mark> та <mark>автомат</mark></h2>
        <p class="shead__sub">Дипломовані спеціалісти з багаторічним досвідом водіння та стабільною психікою.</p>
      </div>
      <div class="team__filters" role="group" aria-label="Фільтр інструкторів">
        <button class="pill is-active" type="button" data-filter="all" aria-pressed="true">Усі <span>${instructors.length}</span></button>
        <button class="pill" type="button" data-filter="механіка" aria-pressed="false">${icon('gear', 'i--sm')}Механіка <span>${mech}</span></button>
        <button class="pill" type="button" data-filter="автомат" aria-pressed="false">${icon('auto', 'i--sm')}Автомат <span>${auto}</span></button>
      </div>
    </header>
  </div>
  <div class="rail" data-rail>
    <ul class="rail__track" data-rail-track tabindex="0" aria-label="Інструктори автошколи — гортайте стрілками">
      ${instructors
        .map(
          (x) => `<li class="coach" data-gear="${x.gear}">
        <img src="${x.photo}" width="360" height="360" alt="Інструктор ${esc(x.name)}, ${x.gear}" loading="lazy" decoding="async">
        <div class="coach__info"><h3>${esc(x.name)}</h3><span class="coach__gear">${icon(x.gear === 'механіка' ? 'gear' : 'auto', 'i--sm')}${x.gear}</span></div>
      </li>`,
        )
        .join('')}
    </ul>
    <div class="rail__nav wrap">
      <button class="rail__btn" type="button" data-rail-prev aria-label="Попередні інструктори">${icon('arrow')}</button>
      <div class="rail__bar"><span data-rail-progress></span></div>
      <button class="rail__btn" type="button" data-rail-next aria-label="Наступні інструктори">${icon('arrow')}</button>
    </div>
  </div>
  <div class="wrap team__cta">
    <p>Хочете обрати інструктора самостійно? Переглянте профілі на окремому сайті.</p>
    <div class="team__actions">
      <a class="btn btn--primary" href="${site.instructorSite}" target="_blank" rel="noopener" data-track="instructor_site"><span>Обрати інструктора</span>${icon('external')}</a>
      <button class="btn btn--ghost-light" type="button" data-open="request" data-service="Практичний курс" data-context="Практика з інструктором">Записатися на практику</button>
    </div>
  </div>
</section>`;
}

function reviewsSection() {
  const pick = ['Анастасія Плюшко', 'Danil Parfylo', 'София Бойко', 'Алла Шостак', 'Зарема Ласточкина', 'Arthur Kravchenko'];
  const featured = reviews.find((r) => r.name === 'Татьяна Худолеева');
  const list = pick.map((n) => reviews.find((r) => r.name === n)).filter(Boolean);
  return `
<section class="section reviews" id="reviews" aria-labelledby="reviews-title">
  <div class="wrap">
    <header class="shead shead--row">
      <div>
        <p class="eyebrow">Відгуки</p>
        <h2 class="h2" id="reviews-title">Наші учні люблять нас</h2>
        <p class="shead__sub">${reviews.length} відгуків від учнів автошколи — про теорію, практику та складені іспити.</p>
      </div>
      <a class="btn btn--dark" href="відгуки/"><span>Усі ${reviews.length} відгуків</span>${icon('arrow')}</a>
    </header>
    <div class="reviews__grid">
      <figure class="rfeat reveal">
        ${icon('quote', 'rfeat__q')}
        <blockquote class="clamp" data-clamp><p>${esc(featured.text)}</p></blockquote>
        <button class="link rfeat__more" type="button" data-clamp-btn hidden>Читати повністю</button>
        <figcaption><b>${esc(featured.name)}</b><span>${featured.date}</span></figcaption>
      </figure>
      <div class="reviews__cols">${list.map((r, i) => reviewCard(r, i)).join('')}</div>
    </div>
    <div class="reviews__foot">
      <a class="link" href="${site.reviewsUrl}" target="_blank" rel="noopener">Залишити свій відгук у Facebook ${icon('external', 'i--sm')}</a>
    </div>
  </div>
</section>`;
}

function offers() {
  return `
<section class="section offers" aria-labelledby="offers-title">
  <div class="wrap">
    <h2 class="visually-hidden" id="offers-title">Акції та пропозиції</h2>
    <article class="gift reveal" aria-labelledby="gift-title">
      <div class="gift__copy">
        <p class="eyebrow">${icon('gift', 'i--sm')} Подарунок</p>
        <h3 class="h2" id="gift-title">Придбайте подарунковий сертифікат на навчання</h3>
        <ul class="gift__chips">
          <li>Практичні уроки водіння</li>
          <li>Теоретичний курс навчання</li>
          <li>Відновлення навичок водіння</li>
        </ul>
        <div class="gift__actions">
          <button class="btn btn--dark btn--lg" type="button" data-open="certificate"><span>Придбати сертифікат</span>${icon('arrow')}</button>
          <a class="gift__phone" href="${tel(site.phones[0])}" data-track="call">або телефонуйте <b>${site.phones[0]}</b></a>
        </div>
      </div>
      <img class="gift__img" src="assets/img/gift-car.webp" width="900" height="571" alt="" loading="lazy">
    </article>

    <article class="kpkat reveal" aria-labelledby="kpkat-title">
      <div class="kpkat__copy">
        <div class="kpkat__logos">
          <img src="assets/img/logo.webp" width="359" height="212" alt="Автошкола Indycar" loading="lazy">
          <span aria-hidden="true">×</span>
          <img src="assets/img/kpkat-logo.webp" width="240" height="240" alt="Київський професійний коледж автотранспортних технологій" loading="lazy">
        </div>
        <p class="chip chip--red">Акція</p>
        <h3 class="h3" id="kpkat-title">Акція для студентів КПКАТ</h3>
        <p>Спеціальна пропозиція для студентів Київського професійного коледжу автотранспортних технологій. Умови акції уточнюйте в адміністратора.</p>
        <button class="btn btn--primary" type="button" data-open="request" data-context="Акція для студентів КПКАТ"><span>Дізнатися умови</span>${icon('arrow')}</button>
      </div>
      <div class="kpkat__photos">
        <img src="assets/img/kpkat-1.webp" width="720" height="960" alt="Студенти КПКАТ на зустрічі з автошколою Indycar" loading="lazy">
        <img src="assets/img/kpkat-2.webp" width="720" height="960" alt="Студенти КПКАТ біля навчального центру" loading="lazy">
      </div>
    </article>
  </div>
</section>`;
}

function videos() {
  return `
<section class="section videos" aria-labelledby="videos-title">
  <div class="wrap">
    <header class="shead">
      <p class="eyebrow">Відео</p>
      <h2 class="h2" id="videos-title">Автошкола Indycar на відео</h2>
    </header>
    <div class="videos__grid">
      ${site.videos
        .map(
          (id, i) => `<div class="yt reveal" data-yt="${id}">
        <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" width="480" height="360" alt="" loading="lazy" onerror="this.remove()">
        <button class="yt__play" type="button" aria-label="Відтворити відео ${i + 1}">${icon('play')}</button>
      </div>`,
        )
        .join('')}
    </div>
    <p class="videos__more"><a class="link" href="${site.socials.youtube}" target="_blank" rel="noopener">Більше відео на YouTube-каналі ${icon('external', 'i--sm')}</a></p>
  </div>
</section>`;
}

function faqSection() {
  return `
<section class="section faq" id="faq" aria-labelledby="faq-title">
  <div class="wrap faq__grid">
    <header class="shead">
      <p class="eyebrow">Часті питання</p>
      <h2 class="h2" id="faq-title">Відповідаємо на головне</h2>
      <p class="shead__sub">Не знайшли відповідь? Телефонуйте — підтримка працює 24/7.</p>
      <a class="faq__phone" href="${tel(site.phones[0])}" data-track="call">${icon('phone')}${site.phones[0]}</a>
    </header>
    <div class="faq__list">
      ${faq
        .map(
          (f, i) => `<details class="qa"${i === 0 ? ' open' : ''}>
        <summary><span>${f.q}</span><i aria-hidden="true"></i></summary>
        <p>${f.a}</p>
      </details>`,
        )
        .join('')}
    </div>
  </div>
</section>`;
}

function quiz() {
  const opt = (name, value, title, sub = '', ic = '') => `
    <label class="qopt">
      <input type="radio" name="${name}" value="${value}">
      <span class="qopt__box">${ic ? icon(ic) : ''}<span><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span></span>
    </label>`;
  return `
<section class="section lead" id="lead" aria-labelledby="lead-title">
  <div class="wrap lead__grid">
    <div class="lead__intro">
      <p class="eyebrow eyebrow--dark">Безкоштовна консультація</p>
      <h2 class="h2" id="lead-title">Підберемо навчання за 1 хвилину</h2>
      <p>Дайте відповідь на кілька питань — адміністратор передзвонить і запропонує зручну групу, філію та формат.</p>
      <ul class="lead__contacts">
        <li><a href="${tel(site.phones[0])}" data-track="call">${icon('phone')}${site.phones[0]}</a></li>
        <li><a href="${site.messengers.telegram}" target="_blank" rel="noopener">${icon('telegram')}Написати в Telegram</a></li>
        <li><a href="${site.messengers.viber}">${icon('viber')}Написати у Viber</a></li>
      </ul>
    </div>
    <form class="quiz" data-quiz novalidate>
      <div class="quiz__top">
        <p class="quiz__count">Крок <b data-quiz-n>1</b> з <span data-quiz-total>4</span></p>
        <div class="quiz__bar"><span data-quiz-bar></span></div>
      </div>

      <fieldset class="qstep is-active" data-qstep="goal">
        <legend>Що вас цікавить?</legend>
        <div class="qopts">
          ${opt('goal', 'full', 'Отримати посвідчення', 'теорія ПДР + практика', 'wheel')}
          ${opt('goal', 'theory', 'Тільки теорія ПДР', 'в класі, online або відеоуроки', 'book')}
          ${opt('goal', 'practice', 'Тільки уроки водіння', `${fmt(prices.lesson)} грн / 60 хв`, 'route')}
          ${opt('goal', 'renew', 'Відновити навички', 'вже маю посвідчення', 'renew')}
          ${opt('goal', 'moto', 'Мотошкола', 'категорії А та А1', 'moto')}
        </div>
      </fieldset>

      <fieldset class="qstep" data-qstep="format" hidden>
        <legend>Як зручніше вивчати ПДР?</legend>
        <div class="qopts">
          ${opt('format', 'В класі', 'В класі', `${fmt(prices.theoryClass)} грн`, 'users')}
          ${opt('format', 'Online у Zoom', 'Online у Zoom', `${fmt(prices.theoryOnline)} грн`, 'online')}
          ${opt('format', 'Відеоуроки', 'Відеоуроки', 'свій графік', 'play')}
          ${opt('format', 'Ще не вирішив(-ла)', 'Ще не вирішив(-ла)', 'порадьте', 'support')}
        </div>
      </fieldset>

      <fieldset class="qstep" data-qstep="gear" hidden>
        <legend>На якій коробці передач хочете їздити?</legend>
        <div class="qopts">
          ${opt('gear', 'Механіка', 'Механіка', '', 'gear')}
          ${opt('gear', 'Автомат', 'Автомат', '', 'auto')}
          ${opt('gear', 'Ще не знаю', 'Ще не знаю', 'порадьте', 'support')}
        </div>
      </fieldset>

      <fieldset class="qstep" data-qstep="contact" hidden>
        <legend>Куди вам зателефонувати?</legend>
        <div class="form form--quiz">
          ${leadFields({ kind: 'request', idp: 'q', service: false, submit: 'Отримати консультацію' })}
        </div>
      </fieldset>

      <div class="quiz__done" data-done hidden>
        <div class="done__icon">${icon('check')}</div>
        <h3 class="h3">Дякуємо! Заявку отримано</h3>
        <p>Найближчим часом з вами зв’яжеться адміністратор автошколи.</p>
      </div>

      <div class="quiz__nav">
        <button class="link quiz__back" type="button" data-quiz-back hidden>${icon('arrow', 'i--flip')}Назад</button>
        <button class="link quiz__skip" type="button" data-quiz-skip>Пропустити — просто передзвоніть</button>
      </div>
    </form>
  </div>
</section>`;
}

export function home(now) {
  return [hero(), benefitsSection(), courses(), process(), schedule(now), instructorsSection(), reviewsSection(), offers(), videos(), faqSection(), quiz()].join('\n');
}
