import { createHash, randomUUID } from 'node:crypto';
import { mkdir, open, readFile, rename, rmdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';

const menu = JSON.parse(await readFile(new URL('./menu-data.json', import.meta.url), 'utf8'));
const dishes = new Map(menu.categories.flatMap(({ items }) => items.map((item) => [item.id, item])));
const maximumAddedPortions = 9999;
const maximumGuests = 150;

export class ApplicationError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function normalizedContact(payload) {
  const { phone, name = '' } = payload;
  if (typeof phone !== 'string' || phone.length > 40 || !/^\+?[\d ().-]+$/.test(phone.trim())) {
    throw new ApplicationError(400, 'Укажите действующий номер телефона.');
  }
  let digits = phone.replace(/\D/g, '');
  if (!phone.trim().startsWith('+')) {
    if (digits.length === 10) digits = `7${digits}`;
    if (digits.length === 11 && digits.startsWith('8')) digits = `7${digits.slice(1)}`;
  }
  if (digits.length < 10 || digits.length > 15 || digits.startsWith('0')) {
    throw new ApplicationError(400, 'Укажите номер телефона с кодом страны.');
  }
  if (typeof name !== 'string' || name.trim().length > 100 || /[\x00-\x1f\x7f]/.test(name)) {
    throw new ApplicationError(400, 'Укажите имя длиной до 100 символов.');
  }
  return { name: name.trim(), phone: `+${digits}` };
}

export function calculateApplication(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ApplicationError(400, 'Ожидается расчёт меню.');
  }
  const { guestCount, items } = payload;
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > maximumGuests) {
    throw new ApplicationError(400, 'Укажите количество гостей от 1 до 150.');
  }
  const contact = normalizedContact(payload);
  if (!Array.isArray(items) || items.length === 0 || items.length > dishes.size) {
    throw new ApplicationError(400, 'Проверьте список блюд.');
  }

  const tables = Math.ceil(guestCount / menu.tableSeats);
  const baseQuantities = new Map(menu.baseTable.map(({ id, quantity }) => [id, quantity * tables]));
  const quantities = new Map();
  for (const entry of items) {
    const { id, quantity } = entry ?? {};
    const dish = dishes.get(id);
    const baseQuantity = baseQuantities.get(id) ?? 0;
    if (!dish || quantities.has(id) || !Number.isInteger(quantity) || quantity <= 0) {
      throw new ApplicationError(400, 'Проверьте количество порций выбранных блюд.');
    }
    const added = quantity - baseQuantity;
    if (added < 0 || added > maximumAddedPortions || (added > 0 && added < (dish.minimum ?? 0))) {
      throw new ApplicationError(400, 'Проверьте количество порций выбранных блюд.');
    }
    quantities.set(id, quantity);
  }
  for (const id of baseQuantities.keys()) {
    if (!quantities.has(id)) throw new ApplicationError(400, 'В расчёте нет всех позиций базовой подачи.');
  }

  const lines = [...quantities].sort(([firstId], [secondId]) => firstId - secondId).map(([id, quantity]) => {
    const { name, size, unit, price } = dishes.get(id);
    const unitPriceKopecks = Math.round(price * 100);
    return { id, name, size, unit, quantity, baseQuantity: baseQuantities.get(id) ?? 0,
      unitPriceKopecks, lineTotalKopecks: unitPriceKopecks * quantity };
  });
  const baseKopecks = lines.reduce((sum, line) => sum + line.baseQuantity * line.unitPriceKopecks, 0);
  const subtotalKopecks = lines.reduce((sum, line) => sum + line.lineTotalKopecks, 0);
  const serviceKopecks = Math.round(subtotalKopecks * menu.servicePercent / 100);
  const totalKopecks = subtotalKopecks + serviceKopecks;
  return { contact, guestCount, tables, items: lines, currency: 'RUB', baseKopecks,
    extrasKopecks: subtotalKopecks - baseKopecks, subtotalKopecks, servicePercent: menu.servicePercent,
    serviceKopecks, totalKopecks, perGuestKopecks: Math.round(totalKopecks / guestCount) };
}

function hash(value) {
  return createHash('sha256').update(value).digest('hex');
}

export async function archiveApplication(archiveDir, payload, idempotencyKey) {
  if (idempotencyKey !== undefined && !/^[A-Za-z0-9._-]{8,100}$/.test(idempotencyKey)) {
    throw new ApplicationError(400, 'Некорректный ключ заявки.');
  }
  const calculation = calculateApplication(payload);
  const { contact, guestCount, items } = calculation;
  const payloadHash = hash(JSON.stringify({ contact, guestCount, items: items.map(({ id, quantity }) => [id, quantity]) }));
  const id = randomUUID();
  const archiveName = idempotencyKey ? `request-${hash(idempotencyKey)}` : id;
  const applicationDir = join(archiveDir, archiveName);
  const temporaryDir = join(archiveDir, `.${id}.tmp`);
  const temporaryPath = join(temporaryDir, 'application.json');
  const record = { version: 1, id, createdAt: new Date().toISOString(), payloadHash, ...calculation };

  await mkdir(temporaryDir, { mode: 0o700 });
  try {
    const file = await open(temporaryPath, 'wx', 0o600);
    try {
      await file.writeFile(`${JSON.stringify(record, null, 2)}\n`, 'utf8');
      await file.sync();
    } finally {
      await file.close();
    }
    try {
      // The completed card directory is published atomically and cannot replace another non-empty card.
      await rename(temporaryDir, applicationDir);
    } catch (error) {
      if (!idempotencyKey || !['EEXIST', 'ENOTEMPTY', 'EPERM'].includes(error.code)) throw error;
      const previous = JSON.parse(await readFile(join(applicationDir, 'application.json'), 'utf8'));
      if (previous.payloadHash !== payloadHash) throw new ApplicationError(409, 'Создайте новую заявку для изменённого расчёта.');
      return previous.id;
    }
    return id;
  } finally {
    await unlink(temporaryPath).catch(() => {});
    await rmdir(temporaryDir).catch(() => {});
  }
}
