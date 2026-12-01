import { readFile } from 'node:fs/promises';

const menu = JSON.parse(await readFile(new URL('./menu-data.json', import.meta.url), 'utf8'));
const prices = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', minimumFractionDigits: 0, maximumFractionDigits: 2,
});
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function menuItem({ id, name, size, unit, price, sampleQuantity, minimum }) {
  const field = `menu-item-${id}`;
  return `<li class="menu-dish">
    <div>
      <label for="${field}">${escape(name)}</label>
      <p class="menu-dish-meta" id="${field}-meta">${size} ${unit} · ${prices.format(price)} за порцию${minimum ? ` · от ${minimum} порций` : ''}</p>
      <p class="menu-input-error" id="${field}-error" hidden></p>
    </div>
    <input id="${field}" name="${field}" type="number" inputmode="numeric" min="0" max="9999" step="1" value="0"
      aria-describedby="${field}-meta ${field}-error" data-menu-quantity data-price="${Math.round(price * 100)}" data-size="${size}" data-unit="${unit}" data-sample="${sampleQuantity}"${minimum ? ` data-minimum="${minimum}"` : ''}>
  </li>`;
}

export function menuCalculator() {
  return `<section class="menu-calculator" id="menu-calculator" aria-labelledby="menu-calculator-title">
    <div class="frame section">
      <h2 id="menu-calculator-title">Калькулятор меню</h2>
      <p class="menu-calculator-intro">Укажите число гостей и количество порций на весь банкет. В расчёте покажем стоимость с обслуживанием и сколько еды и напитков получится на человека.</p>
      <noscript><p>Для расчёта меню включите JavaScript в браузере.</p></noscript>
      <form class="menu-builder" data-menu-calculator data-service="${menu.servicePercent}" data-sample-guests="${menu.sampleGuests}" autocomplete="off" hidden>
        <div class="menu-toolbar">
          <div class="menu-guest-field">
            <label for="menu-guests">Количество гостей</label>
            <input id="menu-guests" name="guests" type="number" inputmode="numeric" min="1" max="150" step="1" value="${menu.sampleGuests}" required aria-describedby="menu-guests-error">
            <p class="menu-input-error" id="menu-guests-error" hidden>Укажите целое число от 1 до 150.</p>
          </div>
          <div class="menu-presets">
            <button type="button" class="primary plain-button" data-menu-sample>Загрузить пример на ${menu.sampleGuests} гостей</button>
            <button type="button" class="menu-clear" data-menu-clear disabled>Очистить блюда</button>
          </div>
        </div>
        <div class="menu-layout">
          <a class="menu-summary-jump" href="#menu-summary"><span>К расчёту</span><strong aria-hidden="true" data-menu-result="quick">0 ₽</strong></a>
          <div class="menu-catalog" aria-label="Блюда и напитки">
            ${menu.categories.map(({ name, items }, index) => `<details class="menu-category"${index === 0 ? ' open' : ''}>
              <summary><span>${escape(name)}</span><span class="menu-category-count" data-menu-category-count></span></summary>
              <ul>${items.map(menuItem).join('\n')}</ul>
            </details>`).join('\n')}
          </div>
          <section class="menu-receipt" id="menu-summary" aria-labelledby="menu-summary-title">
            <h3 id="menu-summary-title">Ваш расчёт</h3>
            <p class="menu-total" data-menu-result="total">0 ₽</p>
            <p class="menu-receipt-note">Предварительная стоимость по меню</p>
            <dl class="menu-receipt-lines">
              <div><dt>Блюда и напитки</dt><dd data-menu-result="subtotal">0 ₽</dd></div>
              <div><dt>Обслуживание · ${menu.servicePercent}%</dt><dd data-menu-result="service">0 ₽</dd></div>
              <div><dt>Стоимость на гостя</dt><dd data-menu-result="perGuest">0 ₽</dd></div>
              <div><dt>Еда на гостя</dt><dd data-menu-result="food">0 г</dd></div>
              <div><dt>Напитки на гостя</dt><dd data-menu-result="drinks">0 л</dd></div>
            </dl>
            <p class="menu-receipt-note" data-menu-hint>Добавьте блюда или загрузите пример.</p>
            <button type="submit" class="primary plain-button" data-menu-download disabled>Скачать расчёт</button>
          </section>
        </div>
        <p class="menu-sr-only" role="status" data-menu-status></p>
      </form>
    </div>
  </section>`;
}
