import { readFile } from 'node:fs/promises';
import { menuCalculator } from './menu-calculator.mjs';

const menu = JSON.parse(await readFile(new URL('./menu-data.json', import.meta.url), 'utf8'));
const baseItems = JSON.stringify(menu.baseTable.map(({ id, quantity }) => [id, quantity]));

export function redesignMenu() {
  return `<div data-redesign-menu>
    ${menuCalculator({ expandSalads: false })}
    <template data-menu-application-actions>
      <div class="redesign-menu-actions">
        <button type="button" class="primary plain-button" aria-haspopup="dialog" aria-controls="menu-application" data-menu-application-open disabled>Отправить расчёт</button>
        <p class="menu-receipt-note redesign-menu-receipt-feedback" role="status" aria-atomic="true" data-menu-application-result></p>
        <p class="menu-receipt-note redesign-menu-offline" data-menu-application-unavailable hidden>Онлайн-отправка пока недоступна. Скачайте файл, чтобы обсудить расчёт с площадкой. <a href="#contacts">Контакты</a></p>
      </div>
    </template>
    <dialog class="redesign-menu-dialog" id="menu-application" aria-labelledby="menu-application-title" data-base-items='${baseItems}'>
      <div class="redesign-menu-dialog-head">
        <h3 id="menu-application-title" tabindex="-1">Отправить расчёт</h3>
        <button type="button" class="redesign-menu-link" data-menu-application-close>Закрыть</button>
      </div>
      <p class="redesign-menu-selection" data-menu-application-selection></p>
      <form class="redesign-menu-contact" data-menu-application-form>
        <label for="menu-application-phone">Телефон для связи</label>
        <input id="menu-application-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" required maxlength="32" aria-describedby="menu-application-phone-help">
        <p id="menu-application-phone-help">По этому номеру обсудим меню и детали банкета.</p>
        <label for="menu-application-name">Имя <span>по желанию</span></label>
        <input id="menu-application-name" name="name" type="text" autocomplete="name" maxlength="80">
        <button type="submit" class="primary tonal plain-button">Отправить расчёт</button>
      </form>
      <p class="redesign-menu-feedback" role="status" aria-atomic="true" tabindex="-1" data-menu-application-status></p>
      <button type="button" class="redesign-menu-link" data-menu-application-download hidden>Скачать расчёт</button>
    </dialog>
  </div>`;
}
