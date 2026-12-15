import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { redesignMenu } from './redesign-menu.mjs';

const address = 'Пермь, ул. Космонавта Леонова, 61/1';
const telegram = 'https://t.me/st_help_event_bot';
const vk = 'https://vk.ru/sluchaynosty';
const mobilePhone = 'tel:+79028352210';
const cityPhone = 'tel:+73422782210';
const map = 'https://yandex.ru/maps/?text=' + encodeURIComponent(address);
const route = 'https://yandex.ru/maps/?rtext=~' + encodeURIComponent(address) + '&amp;rtt=auto';
const navigation = [
  ['about', 'О нас'], ['tent', 'Шатёр на 150'], ['summer', 'Летник на 60'],
  ['restaurant', 'Ресторан на 50'], ['menu-calculator', 'Меню'], ['events', 'События'], ['contacts', 'Контакты'],
];
const arrow = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 19 19 5M7 5h12v12"/></svg>';
const action = (href, label, style = '') => `<a class="rd-action ${style}" href="${href}">${label}${arrow}</a>`;
const links = navigation.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');
const socialLinks = `<a href="${vk}">ВКонтакте</a><a href="${telegram}">Telegram-бот</a>`;

const events = [
  ['Корпоративы и дни рождения', 'Соберите команду на ужин с ведущим, выступлениями и танцами. У шатра есть место и для банкетных столов, и для вечерней программы.', 'prototype/project-media/dance-terrace.jpg', 2400, 1792],
  ['Тимбилдинги', 'Начните с командных заданий на улице, а после соберитесь за общим столом в летнике или шатре.', 'redesign/media/teambuilding.webp', 1120, 840],
  ['Йога и практики', 'Утренняя йога, дыхательная практика или встреча клуба. На летней территории можно провести занятие на свежем воздухе.', 'redesign/media/yoga.webp', 1120, 840],
  ['Концерты', 'Живая музыка под куполом или выступление на уличной мини-сцене. Формат подберём под артиста и количество зрителей.', 'prototype/dance-panorama.png', 1919, 820],
  ['Конференции', 'Презентации, деловые встречи и выступления спикеров. При театральной рассадке шатёр вмещает до 180 человек.', 'redesign/media/conference.webp', 1120, 840],
];

export function renderRedesign(base = '../') {
  const media = `${base}prototype/project-media/`;
  const poster = media + 'opening-poster.jpg?v=2';
  return `<!doctype html>
<html lang="ru" class="rd-document">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#fae5e2">
  <meta name="description" content="«Случайности» в Перми. Купольный шатёр на 150 гостей, летник на 60 и ресторан на 50. Свадьбы, корпоративы и частные события.">
  <title>Случайности — банкетная площадка в Перми</title>
  <link rel="stylesheet" href="${base}prototype/site-effects.css?v=4">
  <link rel="stylesheet" href="${base}prototype/fonts/fonts.css?v=2">
  <link rel="stylesheet" href="${base}prototype/site.css?v=22">
  <link rel="stylesheet" href="${base}prototype/menu-calculator.css?v=2">
  <link rel="stylesheet" href="${base}prototype/redesign-menu.css?v=1">
  <link rel="stylesheet" href="${base}redesign/landing.css?v=4">
  <script src="${base}prototype/menu-calculator.js?v=3" defer></script>
  <script src="${base}prototype/redesign-menu.js?v=1" defer></script>
  <script src="${base}redesign/landing.js?v=2" defer></script>
</head>
<body class="rd-page" id="top">
  <div class="site-grain" aria-hidden="true"></div>
  <a class="skip" href="#main">К содержанию</a>
  <header class="rd-header">
    <div class="rd-frame rd-header-inner">
      <a class="rd-brand" href="#top" aria-label="Случайности, в начало"><img src="${base}prototype/wordmark.svg?v=3" width="1376" height="222" alt=""></a>
      <nav class="rd-desktop-nav" aria-label="Основная навигация">${links}</nav>
      <a class="rd-header-phone" href="${cityPhone}" aria-label="Позвонить: +7 342 278-22-10">+7 (342) 278-22-10</a>
      <details class="rd-mobile-nav">
        <summary>Меню <span aria-hidden="true"></span></summary>
        <nav aria-label="Навигация по странице">${links}<a href="${cityPhone}">+7 (342) 278-22-10</a></nav>
      </details>
    </div>
  </header>
  <main id="main">
    <div id="location" aria-hidden="true"></div>
    <section class="rd-hero" id="about" aria-labelledby="rd-title">
      <div class="rd-frame rd-hero-intro">
        <h1 id="rd-title">
          <span class="rd-hero-wordmark">
            <img src="${base}prototype/wordmark.svg?v=3" width="1376" height="222" alt="Случайности">
            <span class="rd-hero-dove" aria-hidden="true"></span>
          </span>
          <span class="rd-hero-title-line">Место встречи</span>
        </h1>
        <p>Площадка для свадеб, корпоративов и частных событий в Перми.</p>
        <div class="rd-actions">${action(telegram, 'Узнать свободные даты')}${action(cityPhone, 'Позвонить', 'rd-action-outline')}</div>
      </div>
      <figure class="rd-hero-scene">
        <picture>
          <source media="(max-width: 640px)" srcset="${base}redesign/media/hero-mobile.webp">
          <img src="${base}redesign/media/hero-wide.webp" width="1920" height="1200" fetchpriority="high"
            alt="Белый купольный шатёр с гирляндами, праздничными столами и гостями на закате">
        </picture>
        <figcaption class="rd-frame rd-hero-caption">Визуализация шатра</figcaption>
      </figure>
      <div class="rd-frame rd-social rd-hero-meta">${socialLinks}<a href="#contacts" aria-label="Номер для связи в MAX">MAX</a></div>
    </section>

    <section class="rd-frame rd-section rd-tent" id="tent" aria-labelledby="rd-tent-title">
      <div class="rd-tent-head">
        <h2 id="rd-tent-title">Купольный шатёр</h2>
        <p class="rd-rate"><strong>50&nbsp;000&nbsp;₽</strong><span>за 7 часов аренды</span></p>
      </div>
      <div class="rd-tent-figures">
        <div><strong>150</strong> банкетная рассадка</div>
        <div><strong>180</strong> театральная рассадка</div>
        <div><strong>9&nbsp;м</strong> высота купола</div>
      </div>
      <figure class="rd-tent-picture">
        <img src="${base}redesign/media/tent-detail.webp" width="1520" height="810" loading="lazy" decoding="async" alt="Высокая центральная арка, прозрачные боковые проёмы и освещение шатра">
        <figcaption>Визуализация шатра</figcaption>
      </figure>
      <div class="rd-tent-info">
        <p>Под высоким куполом можно разместить подвесной декор и устроить воздушное выступление. На территории есть дорожки и уличная мини-сцена.</p>
        <ul class="rd-feature-list"><li>Профессиональный звук и свет</li><li>Круглые столы, стулья и текстиль</li><li>Плотные прозрачные стенки на случай дождя и ветра</li></ul>
        <div class="rd-actions">${action(telegram, 'Узнать свободные даты')}${action('#tour', 'Посмотреть шатёр', 'rd-action-outline')}</div>
      </div>
    </section>

    <section class="rd-view rd-section" id="tour" aria-labelledby="rd-tour-title">
      <div class="rd-frame rd-view-inner">
        <div><h2 id="rd-tour-title">Прогулка по территории</h2>
          <p>Посмотрите летние дорожки, уличную мини-сцену и сервировку под куполом.</p>
          <a class="rd-action rd-action-outline rd-view-action" href="${media}venue-tour.mp4" data-video-play>Смотреть видео ${arrow}</a>
        </div>
        <figure>
          <video controls playsinline preload="none" width="1920" height="1080" poster="${media}venue-tour-poster.jpg" aria-label="Визуализация территории Случайностей">
            <source src="${media}venue-tour.mp4" type="video/mp4">
            <a href="${media}venue-tour.mp4">Открыть видео территории</a>
          </video>
          <figcaption>Визуализация территории</figcaption>
        </figure>
      </div>
    </section>

    <section class="rd-offer rd-section" id="wedding" aria-labelledby="rd-wedding-title">
      <div class="rd-frame rd-offer-inner">
        <div>
          <h2 id="rd-wedding-title">Свадьба под ключ</h2>
          <p class="rd-offer-price"><strong>650&nbsp;000&nbsp;₽</strong><span>пакет на 60 гостей</span></p>
          <p>Возьмём на себя подготовку, церемонию и весь вечер.</p>
          <div class="rd-actions">${action(telegram, 'Узнать, свободна ли дата', 'rd-action-light')}${action('#wedding-package', 'Посмотреть, что входит', 'rd-action-ghost')}</div>
        </div>
        <div class="rd-offer-list" id="wedding-package"><h3>Всё включено</h3>
          <ul><li>Аренда площадки</li><li>Звук и свет</li><li>Кухня и алкоголь</li><li>Ведущий и диджей</li><li>Фотосъёмка</li><li>Декор</li><li>Церемония</li><li>Координация</li></ul>
          <a class="rd-offer-poster" href="${poster}">Открыть афишу ${arrow}</a>
        </div>
      </div>
    </section>

    <section class="rd-frame rd-section rd-spaces" aria-label="Летник и ресторан">
      <article class="rd-space" id="summer">
        <figure><img src="${base}prototype/veranda.png" width="1536" height="1024" loading="lazy" decoding="async" alt="Сервированные столы на летней площадке среди деревьев"><figcaption>Иллюстрация площадки</figcaption></figure>
        <div class="rd-space-copy"><h2>Летник на 60 гостей</h2>
          <p class="rd-rate"><strong>20&nbsp;000&nbsp;₽</strong><span>за 7 часов аренды</span></p>
          <ul class="rd-feature-list"><li>Круглые или прямоугольные столы, стулья и текстиль</li><li>Профессиональный звук и свет</li><li>Кондиционер и возможность полностью закрыть летник от дождя и ветра</li><li>Выход на летнюю территорию</li></ul>
          ${action(telegram, 'Узнать даты летника')}
        </div>
      </article>
      <article class="rd-space rd-space-restaurant" id="restaurant">
        <figure><img src="${base}prototype/restaurant-reference.png" width="1536" height="1024" loading="lazy" decoding="async" alt="Ресторан с мягкими сиденьями и сервированным общим столом"><figcaption>Иллюстрация интерьера</figcaption></figure>
        <div class="rd-space-copy"><h2>Ресторан на 50 гостей</h2>
          <p class="rd-rate"><strong>Без аренды</strong></p>
          <ul class="rd-feature-list"><li>Уютный зал на втором этаже</li><li>Мягкие диваны и стулья</li><li>Столы по индивидуальному заказу</li><li>Профессиональный звук и свет</li></ul>
          <div class="rd-actions">${action('#menu-calculator', 'Посмотреть меню')}${action(telegram, 'Обсудить банкет', 'rd-action-outline')}</div>
        </div>
      </article>
    </section>

    <div id="event-calculator" aria-hidden="true"></div>
    ${redesignMenu()}

    <section class="rd-parking" aria-labelledby="rd-parking-title">
      <div class="rd-frame rd-parking-inner">
        <p class="rd-parking-figure">20<span>парковочных мест</span></p>
        <div><h2 id="rd-parking-title">Парковка и заезд</h2><p>Гости могут приехать на своих машинах. Молодожёны могут заехать на территорию на автомобиле прямо к гостям.</p></div>
      </div>
    </section>

    <section class="rd-frame rd-section rd-events" id="events" aria-labelledby="rd-events-title">
      <h2 id="rd-events-title">Что будем праздновать?</h2>
      <p class="rd-section-intro">Соберём коллег за одним столом, устроим концерт под куполом или начнём день с йоги. Подберём пространство под ваш формат, количество гостей и программу.</p>
      <div class="rd-event-grid">${events.map(([title, copy, src, width, height]) => `<article>
        <img src="${base}${src}" width="${width}" height="${height}" loading="lazy" decoding="async" alt="">
        <h3>${title}</h3><p>${copy}</p>
      </article>`).join('')}</div>
      <div class="rd-events-end"><p class="rd-event-caption">Визуализации форматов</p>${action(telegram, 'Обсудить своё мероприятие', 'rd-action-outline')}</div>
    </section>

    <section class="rd-contacts rd-section" id="contacts" aria-labelledby="rd-contacts-title">
      <div class="rd-frame rd-contacts-inner">
        <div><h2 id="rd-contacts-title">Приезжайте посмотреть «Случайности»</h2>
          <p class="rd-section-intro">Позвоните или напишите, чтобы договориться о просмотре. Покажем шатёр, летник и ресторан, обсудим рассадку и подберём пространство для вашей программы.</p>
          <address>
            <p>${address}</p>
            <a href="${mobilePhone}">+7 (902) 835-22-10</a><span>Мобильный · MAX и Telegram</span>
            <a href="${cityPhone}">+7 (342) 278-22-10</a><span>Городской телефон</span>
          </address>
          <div class="rd-actions">${action(telegram, 'Записаться на просмотр', 'rd-action-light')}${action(route, 'Построить маршрут', 'rd-action-ghost')}</div>
          <div class="rd-social rd-contact-social" aria-label="Социальные сети">${socialLinks}</div>
        </div>
        <div class="rd-map">
          <iframe title="Площадка на Яндекс Картах" src="https://yandex.ru/map-widget/v1/?text=${encodeURIComponent(address)}&amp;z=16" loading="lazy" width="640" height="450" allowfullscreen></iframe>
          <a href="${map}">Открыть в Яндекс Картах ${arrow}</a>
        </div>
      </div>
    </section>
  </main>
  <footer class="rd-footer">
    <div class="rd-frame rd-footer-inner">
      <a class="rd-brand" href="#top" aria-label="Случайности, в начало"><img src="${base}prototype/wordmark-light.svg?v=3" width="1376" height="222" alt=""></a>
      <div class="rd-social">${socialLinks}</div><a href="#top">Наверх ↑</a>
    </div>
  </footer>
</body>
</html>
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const folder = new URL('../redesign/', import.meta.url);
  await mkdir(folder, { recursive: true });
  await writeFile(new URL('index.html', folder), renderRedesign(), 'utf8');
}
