{
  const form = document.querySelector('[data-menu-calculator]');
  const guests = form.elements.guests;
  const tableSeats = Number(form.dataset.tableSeats);
  const sampleGuests = Number(form.dataset.sampleGuests);
  const servicePercent = Number(form.dataset.service);
  const quantities = [...form.querySelectorAll('[data-menu-quantity]')];
  const sampleButton = form.querySelector('[data-menu-sample]');
  const sampleNote = form.querySelector('[data-menu-sample-note]');
  const sampleQuantities = new Set();
  const baseDishes = [...form.querySelectorAll('[data-menu-base]')].map((row) => ({
    label: row.querySelector('[data-menu-base-label]').textContent,
    price: Number(row.dataset.price),
    size: Number(row.dataset.size),
    unit: row.dataset.unit,
    quantity: Number(row.dataset.quantity),
  }));
  const tableCount = form.querySelector('[data-menu-result="tables"]');
  const baseTally = form.querySelector('[data-menu-result="baseTally"]');
  const results = Object.fromEntries([...form.querySelectorAll('.menu-layout [data-menu-result]')]
    .map((element) => [element.dataset.menuResult, element]));
  const hint = form.querySelector('[data-menu-hint]');
  const weightHint = form.querySelector('[data-menu-weight-hint]');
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

  function scaleSample() {
    if (!guests.validity.valid) return;
    for (const input of sampleQuantities) {
      input.value = Math.round(Number(input.dataset.sample) * guests.valueAsNumber / sampleGuests);
    }
  }

  function showError(field, error, message) {
    error.textContent = message;
    error.hidden = !message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  function render() {
    let extras = 0;
    let food = 0;
    let drinks = 0;
    let hasInput = false;
    const selected = [];
    const guestCount = guests.valueAsNumber;
    const guestsValid = guests.validity.valid;
    const tables = guestsValid ? Math.ceil(guestCount / tableSeats) : 0;
    let valid = guestsValid;
    const guestError = document.getElementById('menu-guests-error');
    guestError.hidden = guestsValid;
    if (guestsValid) guests.removeAttribute('aria-invalid');
    else guests.setAttribute('aria-invalid', 'true');

    let base = 0;
    const baseLines = baseDishes.map((dish) => {
      const quantity = dish.quantity * tables;
      const lineTotal = dish.price * quantity;
      base += lineTotal;
      if (dish.unit === 'г') food += dish.size * quantity;
      else if (dish.unit === 'мл') drinks += dish.size * quantity;
      return { label: dish.label, quantity, lineTotal };
    });
    tableCount.textContent = guestsValid ? tables : '—';
    baseTally.textContent = guestsValid ? price(base) : '—';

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
        extras += lineTotal;
        if (dish.unit === 'г') food += dish.size * quantity;
        else if (dish.unit === 'мл') drinks += dish.size * quantity;
        selected.push({ label: dish.label, quantity, lineTotal });
        selectedInCategory += 1;
      }
      count.textContent = selectedInCategory ? `Выбрано ${selectedInCategory}` : '';
    }

    const subtotal = base + extras;
    const service = Math.round(subtotal * servicePercent / 100);
    const total = subtotal + service;
    const foodPerGuest = food / guestCount;
    const values = {
      quick: price(total),
      total: price(total),
      subtotal: price(subtotal),
      base: price(base),
      extras: price(extras),
      service: price(service),
      perGuest: price(total / guestCount),
      food: weight.format(foodPerGuest) + ' г',
      drinks: volume.format(drinks / guestCount / 1000) + ' л',
    };
    for (const [key, element] of Object.entries(results)) {
      element.textContent = valid ? values[key] : '—';
    }
    hint.hidden = valid;
    weightHint.hidden = !valid || foodPerGuest <= 2000;
    sampleNote.hidden = sampleQuantities.size === 0;
    clear.disabled = !hasInput;
    download.disabled = !valid;
    const announcement = !valid ? hint.textContent : `Итого ${values.total}. На гостя ${values.perGuest}.${weightHint.hidden ? '' : ` ${weightHint.textContent}`}`;
    if (status.textContent !== announcement) status.textContent = announcement;
    return { valid, guestCount, tables, values, baseLines, selected };
  }

  form.addEventListener('input', (event) => {
    if (event.target === guests) scaleSample();
    else sampleQuantities.delete(event.target);
    render();
  });
  sampleButton.addEventListener('click', () => {
    if (!guests.validity.valid) {
      guests.focus();
      return;
    }
    sampleQuantities.clear();
    for (const input of quantities) {
      input.value = '0';
      if (Number(input.dataset.sample) > 0) sampleQuantities.add(input);
    }
    scaleSample();
    render();
  });
  clear.addEventListener('click', () => {
    sampleQuantities.clear();
    for (const input of quantities) input.value = '0';
    sampleButton.focus();
    render();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const { valid, guestCount, tables, values, baseLines, selected } = render();
    if (!valid) return;
    const formatLine = ({ label, quantity, lineTotal }) => `${label} × ${quantity} — ${price(lineTotal)}`;
    const content = [
      'Случайности — предварительный расчёт меню',
      `Гостей: ${guestCount}`,
      `Столов: ${tables} (до ${tableSeats} гостей за столом)`,
      '',
      'Базовая подача',
      ...baseLines.map(formatLine),
      `Базовая подача: ${values.base}`,
      ...(selected.length ? ['', 'Добавленные блюда и напитки', ...selected.map(formatLine), `Дополнительно: ${values.extras}`] : []),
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
