{
  const section = document.querySelector('[data-redesign-menu]');
  const calculator = section?.querySelector('[data-menu-calculator]');
  const download = calculator?.querySelector('[data-menu-download]');
  const dialog = section?.querySelector('#menu-application');

  if (download && typeof dialog?.showModal === 'function') {
    const template = section.querySelector('[data-menu-application-actions]');
    const actions = template.content.firstElementChild.cloneNode(true);
    const open = actions.querySelector('[data-menu-application-open]');
    const result = actions.querySelector('[data-menu-application-result]');
    const unavailable = actions.querySelector('[data-menu-application-unavailable]');
    const contact = dialog.querySelector('[data-menu-application-form]');
    const send = contact.querySelector('button[type="submit"]');
    const phone = contact.elements.namedItem('phone');
    const name = contact.elements.namedItem('name');
    const title = dialog.querySelector('h3');
    const close = dialog.querySelector('[data-menu-application-close]');
    const selection = dialog.querySelector('[data-menu-application-selection]');
    const status = dialog.querySelector('[data-menu-application-status]');
    const fallbackDownload = dialog.querySelector('[data-menu-application-download]');
    const guestInput = calculator.elements.namedItem('guests');
    const tableSeats = Number(calculator.dataset.tableSeats);
    const baseItems = JSON.parse(dialog.dataset.baseItems);
    const quantities = Array.from(calculator.querySelectorAll('[data-menu-quantity]'));
    const attemptKeys = new Map();
    let requestBody;
    let sending = false;
    let saved;

    const canArchive = ['127.0.0.1', 'localhost'].includes(location.hostname);
    open.hidden = !canArchive;
    unavailable.hidden = canArchive;
    actions.toggleAttribute('data-static-preview', !canArchive);
    download.before(actions);
    result.before(download);

    function updateAvailability() {
      open.disabled = !canArchive || download.disabled || sending;
    }

    function snapshot() {
      const guestCount = guestInput.valueAsNumber;
      const tables = Math.ceil(guestCount / tableSeats);
      const items = new Map(baseItems.map(([id, quantity]) => [id, quantity * tables]));
      for (const input of quantities) {
        const quantity = input.valueAsNumber;
        if (!(quantity > 0)) continue;
        const id = Number(input.id.slice('menu-item-'.length));
        items.set(id, (items.get(id) ?? 0) + quantity);
      }
      return {
        guestCount,
        items: Array.from(items, ([id, quantity]) => ({ id, quantity })),
      };
    }

    function savedMessage(id) {
      return `Расчёт получен. Свяжемся с вами по указанному номеру, чтобы обсудить меню и детали банкета. Номер заявки: ${id}.`;
    }

    function showSaved(id) {
      contact.hidden = true;
      status.dataset.state = 'success';
      status.textContent = savedMessage(id);
      status.focus();
    }

    new MutationObserver(updateAvailability).observe(download, {
      attributes: true,
      attributeFilter: ['disabled'],
    });
    updateAvailability();

    open.addEventListener('click', () => {
      if (download.disabled || sending) return;
      requestBody = snapshot();
      const total = calculator.querySelector('[data-menu-result="total"]').textContent;
      const guestLabel = guestInput.labels[0].textContent;
      selection.textContent = `${guestLabel}: ${requestBody.guestCount}. Итого за меню: ${total}.`;
      contact.hidden = false;
      result.textContent = '';
      status.textContent = '';
      delete status.dataset.state;
      fallbackDownload.hidden = true;
      phone.setCustomValidity('');
      dialog.showModal();
      if (saved?.calculation === JSON.stringify(requestBody)) showSaved(saved.id);
      else title.focus();
    });

    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (sending) result.textContent = 'Отправляем расчёт…';
      if (open.disabled) download.focus();
      else open.focus();
    });
    fallbackDownload.addEventListener('click', () => {
      dialog.close();
      download.click();
    });
    phone.addEventListener('input', () => phone.setCustomValidity(''));

    contact.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (sending) return;
      const digits = phone.value.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15 || /[^\d+()\s-]/.test(phone.value)) {
        phone.setCustomValidity('Введите номер телефона с кодом города или страны.');
        phone.reportValidity();
        return;
      }

      sending = true;
      send.disabled = true;
      updateAvailability();
      status.textContent = 'Отправляем расчёт…';
      delete status.dataset.state;
      fallbackDownload.hidden = true;
      const calculation = JSON.stringify(requestBody);
      try {
        const payload = JSON.stringify({ ...requestBody, phone: phone.value.trim(), name: name.value.trim() });
        if (!attemptKeys.has(payload)) attemptKeys.set(payload, crypto.randomUUID());
        const response = await fetch('/api/menu-applications', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': attemptKeys.get(payload),
          },
          body: payload,
          signal: AbortSignal.timeout(15000),
        });
        if (response.status !== 201) throw new Error('Application was not confirmed');
        const { id } = await response.json();
        if (typeof id !== 'string' || id.length === 0) throw new Error('No application reference');
        saved = { id, calculation };
        if (dialog.open) showSaved(id);
        else result.textContent = savedMessage(id);
      } catch {
        const message = 'Не удалось подтвердить отправку. Попробуйте ещё раз или скачайте расчёт.';
        if (dialog.open) {
          status.dataset.state = 'error';
          status.textContent = message;
          fallbackDownload.hidden = false;
        } else {
          result.textContent = message;
        }
      } finally {
        sending = false;
        send.disabled = false;
        updateAvailability();
      }
    });
  }
}
