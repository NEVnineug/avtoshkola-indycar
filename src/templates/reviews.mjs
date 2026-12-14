import { site } from '../data/site.mjs';
import reviews from '../data/reviews.json' with { type: 'json' };
import { icon } from './icons.mjs';
import { esc } from './layout.mjs';

export const parseDate = (d) => {
  const [dd, mm, yy] = d.split('.').map(Number);
  return Date.UTC(yy, mm - 1, dd);
};

const initials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

export function reviewCard(r, i = 0) {
  const long = r.text.length > 260;
  return `<figure class="rcard reveal" style="--d:${(i % 3) * 80}ms">
    <figcaption class="rcard__who">
      <span class="ava ava--${i % 4}" aria-hidden="true">${esc(initials(r.name))}</span>
      <span><b>${esc(r.name)}</b>${r.date ? `<time datetime="${r.date.split('.').reverse().join('-')}">${r.date}</time>` : ''}</span>
    </figcaption>
    <blockquote${long ? ' class="clamp" data-clamp' : ''}><p>${esc(r.text)}</p></blockquote>
    ${long ? '<button class="link rcard__more" type="button" data-clamp-btn hidden>Читати повністю</button>' : ''}
  </figure>`;
}

export function reviewsPage() {
  const years = [...new Set(reviews.map((r) => r.date.split('.')[2]).filter(Boolean))].sort().reverse();
  return `
<section class="phero phero--compact">
  <div class="wrap">
    <nav class="crumbs" aria-label="Навігаційний ланцюжок"><a href="../">Головна</a>${icon('chevron', 'i--sm')}<span aria-current="page">Відгуки</span></nav>
    <h1 class="h1">Відгуки учнів</h1>
    <p class="phero__lead">${reviews.length} відгуків про навчання в автошколі Indycar — теорію, практику з інструкторами та іспити в Сервісному центрі. Відгуки опубліковані мовою оригіналу.</p>
    <div class="phero__actions">
      <button class="btn btn--primary btn--lg" type="button" data-open="request"><span>Записатися на навчання</span>${icon('arrow')}</button>
      <a class="btn btn--ghost btn--lg" href="${site.reviewsUrl}" target="_blank" rel="noopener">Залишити відгук ${icon('external', 'i--sm')}</a>
    </div>
  </div>
</section>
<section class="section section--tight">
  <div class="wrap">
    <div class="yfilter" role="group" aria-label="Фільтр за роком">
      <button class="pill pill--light is-active" type="button" data-year="all" aria-pressed="true">Усі <span>${reviews.length}</span></button>
      ${years.map((y) => `<button class="pill pill--light" type="button" data-year="${y}" aria-pressed="false">${y} <span>${reviews.filter((r) => r.date.endsWith(y)).length}</span></button>`).join('')}
    </div>
    <div class="masonry" data-reviews>
      ${reviews.map((r, i) => `<div class="masonry__item" data-y="${r.date.split('.')[2] || ''}">${reviewCard(r, i)}</div>`).join('')}
    </div>
    <div class="more" data-more-wrap hidden>
      <button class="btn btn--ghost btn--lg" type="button" data-more>Показати ще <span data-more-n></span></button>
    </div>
  </div>
</section>
<section class="section cta-band">
  <div class="wrap cta-band__in">
    <h2 class="h2">Станьте наступним, хто напише «іспит складено»</h2>
    <button class="btn btn--dark btn--lg" type="button" data-open="request"><span>Записатися на навчання</span>${icon('arrow')}</button>
  </div>
</section>`;
}
