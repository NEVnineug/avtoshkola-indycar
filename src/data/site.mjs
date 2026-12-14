// Single source of truth for all business facts.
// Every fact here is taken from the original site avtoshkola-indycar.com.ua (December 2026).
// Do not add claims that are not present on the original site.

export const site = {
  name: 'Автошкола Indycar',
  brand: 'INDYCAR',
  domain: 'https://avtoshkola-indycar.com.ua',
  email: 'indycar@ukr.net',
  phones: ['(099) 175 10 10', '(063) 175 10 10', '(068) 175 10 10', '(066) 175 10 10'],
  support: '24/7 підтримка',
  founded: 2022, // © 2022 on the original footer
  instructorSite: 'https://avtoinstruktor-indycar.com.ua/',
  messengers: {
    telegram: 'https://t.me/drive_school',
    viber: 'viber://chat?number=380991751010',
    whatsapp: 'https://wa.me/380991751010',
  },
  socials: {
    facebook: 'https://www.facebook.com/avtoshkolaindycar',
    instagram: 'https://www.instagram.com/avtoshkola_indycar/',
    youtube: 'https://www.youtube.com/channel/UCUNY0c_b6W4QmcQ7jiyLWYQ',
    tiktok: 'https://www.tiktok.com/@avtoshkola_indycar',
  },
  reviewsUrl: 'https://www.facebook.com/avtoshkolaindycar/reviews',
  videos: ['eELgqyvXvfs', 'oOb8Pe3ZuHU'],
  gtm: 'GTM-W48LSPMR',
};

export const tel = (p) => 'tel:+38' + p.replace(/\D/g, '');

// Prices — exactly as on the original site
export const prices = {
  theoryClass: 5000, // Вартість курсу з вивчення ПДР в класі
  theoryOnline: 3500, // Вартість курсу з вивчення ПДР online
  lesson: 1000, // Вартість 1 уроку з водіння за 60 хвилин
  renewFrom: 1100, // Відновлення навичок: 1 година (60 хв), стартує від, залежно від інструктора
  moto: 1000, // Мотошкола: 1 година (60 хв)
};

export const course = {
  theoryWeeks: 5,
  practiceWeeks: 5,
  description:
    'Тривалість теоретичного курсу — 5 тижнів, практичного курсу — 5 тижнів. У нас є три форми навчання з вивчення Правил дорожнього руху: в класі, в режимі online — живе спілкування з вашим викладачем, а також за допомогою відеоуроків, графік та час навчання ви обираєте самостійно. Література в подарунок. Можлива поетапна оплата. Супроводження на іспитах в Сервісному центрі.',
};

// Contact Form 7 forms of the original WordPress site (kept so leads keep arriving to the same inbox)
export const forms = {
  endpoint: 'https://avtoshkola-indycar.com.ua/wp-json/contact-form-7/v1/contact-forms/{id}/feedback',
  request: { id: 5, unit: 'wpcf7-f5-o3' }, // username, tel, service*, location
  consult: { id: 62, unit: 'wpcf7-f62-o1' }, // username, tel
  certificate: { id: 170, unit: 'wpcf7-f170-o2' }, // username, tel
  version: '6.1.6',
  // values must match the <select name="service"> options of CF7 form #5
  services: ['Теорія офлайн', 'Теорія онлайн', 'Практичний курс', 'Індивідуальні заняття', 'Відновлення навичок'],
};

export const nav = [
  { href: '#courses', label: 'Курси і ціни' },
  { href: '#schedule', label: 'Розклад і філії' },
  { href: '#instructors', label: 'Інструктори' },
  { href: '#reviews', label: 'Відгуки' },
  { href: '#faq', label: 'Питання' },
];

// FAQ — every answer is a restatement of facts from the original site
export const faq = [
  {
    q: 'Скільки триває навчання?',
    a: 'Теоретичний курс триває 5 тижнів, практичний — теж 5 тижнів. Один урок водіння — 60 хвилин.',
  },
  {
    q: 'Як можна вивчати Правила дорожнього руху?',
    a: 'Є три формати: заняття в класі в одній з 13 філій, online — живе спілкування з викладачем у Zoom, або відеоуроки, де графік і час навчання ви обираєте самостійно.',
  },
  {
    q: 'Скільки коштує навчання?',
    a: 'Курс ПДР у класі — 5000 грн, online — 3500 грн. Урок водіння (60 хвилин) — 1000 грн. Відновлення навичок водіння — від 1100 грн за годину залежно від інструктора.',
  },
  {
    q: 'Чи можна оплачувати частинами?',
    a: 'Так, можлива поетапна оплата. Деталі підкаже адміністратор під час консультації.',
  },
  {
    q: 'Чи потрібно купувати підручники?',
    a: 'Ні, література — в подарунок.',
  },
  {
    q: 'Ви допомагаєте зі складанням іспитів?',
    a: 'Так, ми супроводжуємо учнів на іспитах у Сервісному центрі та готуємо до практичного іспиту в ТСЦ.',
  },
  {
    q: 'На якій коробці передач можна навчатися?',
    a: 'У нас є інструктори як на механіці, так і на автоматі — оберіть зручний для вас варіант.',
  },
  {
    q: 'У мене вже є посвідчення, але я давно не їздив(-ла). Допоможете?',
    a: 'Так, для цього є курс відновлення навичок водіння: індивідуальний графік і навчання в максимально зручний для вас час.',
  },
  {
    q: 'Чи навчаєте водінню мотоцикла?',
    a: 'Так, у нас відкрилася мотошкола: практичні заняття з керування мотоциклом категорій А та А1 у суботу, неділю та понеділок.',
  },
];

export const benefits = [
  { icon: 'online', title: 'Навчання онлайн', text: 'Теорія ПДР у Zoom наживо з викладачем або у відеоуроках у зручний час.' },
  { icon: 'support', title: 'Підтримка учнів 24/7', text: 'Адміністратори на зв’язку, щоб відповісти на питання та допомогти з графіком.' },
  { icon: 'exam', title: 'Готуємо до іспиту в ТСЦ', text: 'Супроводжуємо на іспитах у Сервісному центрі.' },
  { icon: 'renew', title: 'Відновлюємо навички', text: 'Для тих, хто вже має посвідчення, але давно не сідав за кермо.' },
  { icon: 'book', title: 'Література в подарунок', text: 'Навчальну літературу для вивчення ПДР ви отримуєте в подарунок.' },
  { icon: 'wallet', title: 'Поетапна оплата', text: 'Не потрібно платити всю суму одразу — оплачуйте частинами.' },
];
