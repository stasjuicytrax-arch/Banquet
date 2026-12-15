export function launchPage({ menuCalculator, base = './' }) {
  return `<!doctype html>
<html lang="ru" class="launch-document">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f9f2ee">
  <meta name="robots" content="noindex">
  <meta name="description" content="«Случайности» — новая банкетная площадка в Перми с купольным шатром на 150 гостей для банкета. Открытие запланировано на апрель 2027 года.">
  <title>Случайности · Новая банкетная площадка в Перми</title>
  <link rel="preload" href="${base}prototype/fonts/manrope-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${base}prototype/site-effects.css?v=4">
  <link rel="stylesheet" href="${base}prototype/fonts/fonts.css?v=2">
  <link rel="stylesheet" href="${base}prototype/site.css?v=22">
  <link rel="stylesheet" href="${base}prototype/menu-calculator.css?v=2">
  <link rel="stylesheet" href="${base}prototype/launch-page.css?v=1">
  <script src="${base}prototype/menu-calculator.js?v=3" defer></script>
</head>
<body id="top" class="launch-page">
  <div class="site-grain" aria-hidden="true"></div>
  <a class="skip" href="#main">К содержанию</a>
  <header class="launch-header frame">
    <a class="launch-wordmark" href="#top" aria-label="Случайности, в начало страницы">
      <img src="${base}prototype/wordmark.svg?v=3" width="1376" height="222" alt="">
    </a>
    <nav aria-label="Разделы сайта">
      <a href="#location">Площадка</a>
      <a href="#menu-calculator">Меню</a>
      <a href="${base}redesign/#events">События</a>
      <a href="${base}redesign/#contacts">Как добраться</a>
    </nav>
  </header>
  <main id="main">
    <section class="launch-hero frame" aria-labelledby="launch-title">
      <div class="launch-hero-copy">
        <h1 id="launch-title"><span>Новая площадка</span> <span>для ваших событий</span></h1>
        <p class="launch-lead">Купольный шатёр в Перми для свадеб, корпоративов и частных праздников.</p>
        <p class="launch-opening">Планируем открытие в <time datetime="2027-04">апреле&nbsp;2027</time></p>
        <a class="primary tonal plain-button" href="#menu-calculator">Рассчитать меню</a>
      </div>
      <figure class="launch-poster">
        <img src="${base}prototype/project-media/opening-poster.jpg?v=2" width="2480" height="3508" fetchpriority="high"
          alt="Афиша «Случайностей». Выпускные от 3 000 рублей на человека, свадьбы под ключ за 650 000 рублей.">
      </figure>
    </section>
    <section class="launch-location" id="location" aria-labelledby="launch-location-title">
      <div class="frame launch-location-grid">
        <div class="launch-location-copy">
          <h2 id="launch-location-title">О площадке</h2>
          <p>Площадка в 15 минутах от центра Перми, рядом с новым зоопарком.</p>
        </div>
        <dl class="launch-facts">
          <div class="launch-capacity">
            <dt>Купольный шатёр</dt>
            <dd>До <strong>150</strong> гостей на банкете</dd>
          </div>
          <div>
            <dt>Своя кухня</dt>
            <dd>Приготовление блюд и обслуживание банкета на площадке</dd>
          </div>
          <div>
            <dt>Свет и звук</dt>
            <dd>Музыкальное и световое оборудование для вашего события</dd>
          </div>
          <div>
            <dt>Парковка</dt>
            <dd>20 машиномест</dd>
          </div>
        </dl>
      </div>
    </section>
    <div id="event-calculator" aria-hidden="true"></div>
    ${menuCalculator()}
  </main>
  <footer class="launch-footer frame">
    <a class="launch-wordmark" href="#top" aria-label="Случайности, в начало страницы">
      <img src="${base}prototype/wordmark.svg?v=3" width="1376" height="222" alt="">
    </a>
    <p>Банкетная площадка в Перми</p>
  </footer>
</body>
</html>
`;
}
