import { readFile } from 'node:fs/promises';

const menu = JSON.parse(await readFile(new URL('./menu-data.json', import.meta.url), 'utf8'));
const prices = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', minimumFractionDigits: 0, maximumFractionDigits: 2,
});
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const dishes = new Map(menu.categories.flatMap(({ items }) => items.map((item) => [item.id, item])));
const baseTable = menu.baseTable.map(({ id, label, quantity }) => {
  const dish = dishes.get(id);
  if (!dish) throw new Error(`Unknown base table dish ${id}`);
  return { ...dish, label, quantity };
});
const baseIds = new Set(baseTable.map(({ id }) => id));
const basePrice = baseTable.reduce((total, { price, quantity }) => total + price * quantity, 0);

function menuItem({ id, name, size, unit, price, sampleQuantity, minimum }) {
  const field = `menu-item-${id}`;
  const inBase = baseIds.has(id);
  return `<li class="menu-dish">
    <div>
      <label for="${field}">${escape(name)}</label>
      <p class="menu-dish-meta" id="${field}-meta">${size} ${unit} · ${prices.format(price)} за порцию${minimum ? ` · от ${minimum} порций` : ''}${inBase ? ' · здесь только дополнительные порции' : ''}</p>
      <p class="menu-input-error" id="${field}-error" hidden></p>
    </div>
    <input id="${field}" name="${field}" type="number" inputmode="numeric" min="0" max="9999" step="1" value="0"
      aria-describedby="${field}-meta ${field}-error" data-menu-quantity data-price="${Math.round(price * 100)}" data-size="${size}" data-unit="${unit}" data-sample="${inBase ? 0 : sampleQuantity}"${minimum ? ` data-minimum="${minimum}"` : ''}>
  </li>`;
}

export function menuCalculator({ expandSalads = true } = {}) {
  return `<section class="menu-calculator" id="menu-calculator" aria-labelledby="menu-calculator-title">
    <div class="frame section">
      <h2 id="menu-calculator-title">Калькулятор меню</h2>
      <p class="menu-calculator-intro">Укажите число гостей. Мы посчитаем базовую подачу на каждый стол, а вы сможете добавить салаты, горячее и напитки.</p>
      <noscript><p>Для расчёта меню включите JavaScript в браузере.</p></noscript>
      <form class="menu-builder" data-menu-calculator data-service="${menu.servicePercent}" data-sample-guests="${menu.sampleGuests}" data-table-seats="${menu.tableSeats}" autocomplete="off" hidden>
        <div class="menu-toolbar">
          <div class="menu-guest-field">
            <label for="menu-guests">Количество гостей</label>
            <input id="menu-guests" name="guests" type="number" inputmode="numeric" min="1" max="150" step="1" value="${menu.tableSeats}" required aria-describedby="menu-guests-error">
            <p class="menu-input-error" id="menu-guests-error" hidden>Укажите целое число от 1 до 150.</p>
          </div>
        </div>
        <section class="menu-base" aria-labelledby="menu-base-title">
          <div class="menu-base-head">
            <h3 id="menu-base-title">Базовый стол</h3>
            <p>До ${menu.tableSeats} гостей за столом</p>
            <p class="menu-base-price"><strong>${prices.format(basePrice)}</strong> за стол без обслуживания</p>
          </div>
          <div class="menu-base-breakdown">
            <ul class="menu-base-dishes" aria-label="Состав одного стола">
              ${baseTable.map(({ label, size, unit, price, quantity }) => `<li data-menu-base data-price="${Math.round(price * 100)}" data-size="${size}" data-unit="${unit}" data-quantity="${quantity}">
                <span data-menu-base-label>${escape(label)}</span><span>${quantity} × ${size} ${unit}</span><strong>${prices.format(price * quantity)}</strong>
              </li>`).join('\n')}
            </ul>
            <div class="menu-base-tally">
              <span>Столов в расчёте <strong data-menu-result="tables">—</strong></span>
              <span>Базовая подача на банкет <strong data-menu-result="baseTally">—</strong></span>
            </div>
          </div>
        </section>
        <div class="menu-layout">
          <a class="menu-summary-jump" href="#menu-summary"><span>К расчёту</span><strong aria-hidden="true" data-menu-result="quick">0 ₽</strong></a>
          <section aria-labelledby="menu-extras-title">
            <h3 id="menu-extras-title">Добавить блюда и напитки</h3>
            <p class="menu-extras-note">Указывайте количество дополнительных порций на весь банкет.</p>
            <div class="menu-presets">
              <button type="button" class="primary plain-button" data-menu-sample>Заполнить пример</button>
              <button type="button" class="menu-clear" data-menu-clear disabled>Очистить добавленное</button>
            </div>
            <p class="menu-extras-note" data-menu-sample-note hidden>Порции из примера меняются вместе с числом гостей. Введённые вручную количества сохраняются.</p>
            <div class="menu-catalog">
            ${menu.categories.map(({ name, items }) => `<details class="menu-category"${expandSalads && name === 'Салаты' ? ' open' : ''}>
              <summary><span>${escape(name)}</span><span class="menu-category-count" data-menu-category-count></span></summary>
              <ul>${items.map(menuItem).join('\n')}</ul>
            </details>`).join('\n')}
            </div>
          </section>
          <section class="menu-receipt" id="menu-summary" aria-labelledby="menu-summary-title">
            <h3 id="menu-summary-title">Ваш расчёт</h3>
            <p class="menu-total" data-menu-result="total">0 ₽</p>
            <p class="menu-receipt-note">Предварительная стоимость по меню</p>
            <dl class="menu-receipt-lines">
              <div><dt>Базовая подача</dt><dd data-menu-result="base">0 ₽</dd></div>
              <div><dt>Добавленные блюда и напитки</dt><dd data-menu-result="extras">0 ₽</dd></div>
              <div><dt>Обслуживание · ${menu.servicePercent}%</dt><dd data-menu-result="service">0 ₽</dd></div>
              <div><dt>Стоимость на гостя</dt><dd data-menu-result="perGuest">0 ₽</dd></div>
              <div><dt>Еда на гостя</dt><dd data-menu-result="food">0 г</dd></div>
              <div><dt>Напитки на гостя</dt><dd data-menu-result="drinks">0 л</dd></div>
            </dl>
            <p class="menu-receipt-note" data-menu-hint hidden>Проверьте количество гостей и порций.</p>
            <p class="menu-receipt-note" data-menu-weight-hint hidden>Получилось больше 2 кг еды на гостя. Проверьте число гостей и количество порций.</p>
            <button type="submit" class="primary plain-button" data-menu-download disabled>Скачать расчёт</button>
          </section>
        </div>
        <p class="menu-sr-only" role="status" data-menu-status></p>
      </form>
    </div>
  </section>`;
}
