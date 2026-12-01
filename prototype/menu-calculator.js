{
  const form = document.querySelector('[data-menu-calculator]');
  const guests = form.elements.guests;
  const servicePercent = Number(form.dataset.service);
  const quantities = [...form.querySelectorAll('[data-menu-quantity]')];
  const results = Object.fromEntries([...form.querySelectorAll('[data-menu-result]')]
    .map((element) => [element.dataset.menuResult, element]));
  const hint = form.querySelector('[data-menu-hint]');
  const status = form.querySelector('[data-menu-status]');
  const clear = form.querySelector('[data-menu-clear]');
  const download = form.querySelector('[data-menu-download]');
  const money = new Intl.NumberFormat('ru-RU', {
    style: 'currency', currency: 'RUB', minimumFractionDigits: 0, maximumFractionDigits: 2,
  });
  const weight = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
  const volume = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3 });
  const categories = [...form.querySelectorAll('.menu-category')].map((section) => ({
    count: section.querySelector('[data-menu-category-count]'),
    dishes: [...section.querySelectorAll('[data-menu-quantity]')].map((input) => ({
      input,
      label: input.labels[0].textContent,
      price: Number(input.dataset.price),
      size: Number(input.dataset.size),
      unit: input.dataset.unit,
      minimum: Number(input.dataset.minimum || 0),
      error: document.getElementById(input.id + '-error'),
    })),
  }));
  const price = (kopecks) => money.format(kopecks / 100);

  function showError(field, error, message) {
    error.textContent = message;
    error.hidden = !message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  function render() {
    let subtotal = 0;
    let food = 0;
    let drinks = 0;
    let hasInput = false;
    const selected = [];
    const guestCount = guests.valueAsNumber;
    const guestsValid = guests.validity.valid;
    let valid = guestsValid;
    const guestError = document.getElementById('menu-guests-error');
    guestError.hidden = guestsValid;
    if (guestsValid) guests.removeAttribute('aria-invalid');
    else guests.setAttribute('aria-invalid', 'true');

    for (const { count, dishes } of categories) {
      let selectedInCategory = 0;
      for (const dish of dishes) {
        const { input, minimum, error } = dish;
        const quantity = input.value === '' ? 0 : input.valueAsNumber;
        let message = '';
        if (!input.validity.valid) message = 'Укажите целое число от 0 до 9 999.';
        else if (quantity > 0 && quantity < minimum) message = `Минимум ${minimum} порции. Укажите 0, чтобы убрать блюдо.`;
        showError(input, error, message);
        hasInput ||= Boolean(quantity || message);
        if (message) {
          valid = false;
          continue;
        }
        if (!quantity) continue;

        const lineTotal = dish.price * quantity;
        subtotal += lineTotal;
        if (dish.unit === 'г') food += dish.size * quantity;
        else if (dish.unit === 'мл') drinks += dish.size * quantity;
        selected.push({ label: dish.label, quantity, lineTotal });
        selectedInCategory += 1;
      }
      count.textContent = selectedInCategory ? `Выбрано ${selectedInCategory}` : '';
    }

    const service = Math.round(subtotal * servicePercent / 100);
    const total = subtotal + service;
    const values = {
      quick: price(total),
      total: price(total),
      subtotal: price(subtotal),
      service: price(service),
      perGuest: price(total / guestCount),
      food: weight.format(food / guestCount) + ' г',
      drinks: volume.format(drinks / guestCount / 1000) + ' л',
    };
    for (const [key, element] of Object.entries(results)) {
      element.textContent = valid ? values[key] : '—';
    }
    hint.hidden = valid && selected.length > 0;
    hint.textContent = valid ? 'Добавьте блюда или загрузите пример.' : 'Проверьте количество гостей и порций.';
    clear.disabled = !hasInput;
    download.disabled = !valid || selected.length === 0;
    const announcement = !valid ? hint.textContent : `Итого ${values.total}. На гостя ${values.perGuest}.`;
    if (status.textContent !== announcement) status.textContent = announcement;
    return { valid, guestCount, values, selected };
  }

  form.addEventListener('input', render);
  form.querySelector('[data-menu-sample]').addEventListener('click', () => {
    guests.value = form.dataset.sampleGuests;
    for (const input of quantities) input.value = input.dataset.sample;
    render();
  });
  clear.addEventListener('click', () => {
    for (const input of quantities) input.value = '0';
    form.querySelector('[data-menu-sample]').focus();
    render();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const { valid, guestCount, values, selected } = render();
    if (!valid || !selected.length) return;
    const content = [
      'Случайности — предварительный расчёт меню',
      `Гостей: ${guestCount}`,
      '',
      ...selected.map(({ label, quantity, lineTotal }) => `${label} × ${quantity} — ${price(lineTotal)}`),
      '',
      `Блюда и напитки: ${values.subtotal}`,
      `Обслуживание (${servicePercent}%): ${values.service}`,
      `Итого: ${values.total}`,
      `Стоимость на гостя: ${values.perGuest}`,
      `Еда на гостя: ${values.food}`,
      `Напитки на гостя: ${values.drinks}`,
    ].join('\n');
    const href = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = href;
    link.download = 'sluchaynosti-menu.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  });

  render();
  form.hidden = false;
}
