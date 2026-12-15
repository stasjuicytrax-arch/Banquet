import { createReadStream } from 'node:fs';
import { mkdir, realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { ApplicationError, archiveApplication } from './redesign-application.mjs';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const port = Number(process.argv[2] ?? 4338);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Укажите порт от 1 до 65535.');

const publicDirectories = new Set([
  'redesign', 'opening', 'prototype', 'design', 'contacts', 'corporate', 'gallery', 'menu', 'prices', 'spaces', 'stay', 'weddings',
]);
const contentTypes = new Map(Object.entries({
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}));

function includesPath(parent, child) {
  const difference = relative(parent, child);
  return difference !== '..' && !difference.startsWith(`..${sep}`) && !isAbsolute(difference);
}

const archivePath = resolve(process.env.BANQUET_ARCHIVE_DIR || join(tmpdir(), `banquet-menu-applications-${process.getuid?.() ?? 'local'}`));
if (includesPath(root, archivePath)) throw new Error('Архив заявок должен находиться за пределами проекта.');
await mkdir(archivePath, { recursive: true, mode: 0o700 });
const archiveDir = await realpath(archivePath);
if (includesPath(root, archiveDir)) throw new Error('Архив заявок должен находиться за пределами проекта.');

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

function readApplication(request) {
  const limit = 16 * 1024;
  return new Promise((resolveBody, reject) => {
    let length = 0;
    const chunks = [];
    request.on('error', reject);
    request.on('data', (chunk) => {
      length += chunk.length;
      if (length <= limit) chunks.push(chunk);
      else reject(new ApplicationError(413, 'Слишком большой расчёт.'));
    });
    request.on('end', () => {
      if (length > limit) return;
      try {
        resolveBody(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new ApplicationError(400, 'Некорректный формат расчёта.'));
      }
    });
  });
}

function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2]) || size === 0) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start <= end && start < size ? { start, end } : null;
}

async function serveFile(request, response, url) {
  const path = decodeURIComponent(url.pathname);
  const parts = path.split('/').slice(1).filter(Boolean);
  if (path.includes('\\') || parts.some((part) => part.startsWith('.') || part.includes(':') || part.includes('\0')) ||
      (parts.length > 0 && parts[0] !== 'index.html' && !publicDirectories.has(parts[0]))) {
    throw new ApplicationError(404, 'Страница не найдена.');
  }
  let file = resolve(root, ...parts);
  let info = await stat(file);
  if (info.isDirectory()) {
    if (!path.endsWith('/')) {
      response.writeHead(308, { Location: `${url.pathname}/${url.search}` });
      response.end();
      return;
    }
    file = join(file, 'index.html');
    info = await stat(file);
  }
  const actual = await realpath(file);
  const type = contentTypes.get(extname(actual).toLowerCase());
  const actualParts = relative(root, actual).split(sep);
  if (!info.isFile() || !type || !includesPath(root, actual) ||
      actualParts.some((part) => part.startsWith('.')) ||
      (actual !== join(root, 'index.html') && !publicDirectories.has(actualParts[0]))) {
    throw new ApplicationError(404, 'Страница не найдена.');
  }
  const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes' };
  const range = request.headers.range && parseRange(request.headers.range, info.size);
  if (range) {
    headers['Content-Length'] = range.end - range.start + 1;
    headers['Content-Range'] = `bytes ${range.start}-${range.end}/${info.size}`;
  } else {
    headers['Content-Length'] = info.size;
  }
  if (request.headers.range && !range) {
    response.writeHead(416, { 'Content-Range': `bytes */${info.size}` });
    response.end();
    return;
  }
  response.writeHead(range ? 206 : 200, headers);
  if (request.method === 'HEAD') response.end();
  else await pipeline(createReadStream(actual, range || undefined), response);
}

const allowedHosts = new Set([`127.0.0.1:${port}`, `localhost:${port}`]);
const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  const { host, origin } = request.headers;
  if (!allowedHosts.has(host)) return json(response, 403, { error: 'Доступен только локальный адрес.' });
  const localOrigin = `http://${host}`;
  try {
    const url = new URL(request.url, localOrigin);
    if (url.origin !== localOrigin) throw new ApplicationError(400, 'Некорректный локальный адрес.');
    if (url.pathname === '/api/menu-applications') {
      if (request.method !== 'POST') {
        response.setHeader('Allow', 'POST');
        throw new ApplicationError(405, 'Используйте POST для отправки заявки.');
      }
      if (origin && origin !== localOrigin) throw new ApplicationError(403, 'Отправьте заявку со страницы меню.');
      const type = request.headers['content-type']?.split(';')[0].trim().toLowerCase();
      if (type !== 'application/json') throw new ApplicationError(415, 'Ожидается расчёт в формате JSON.');
      const payload = await readApplication(request);
      const id = await archiveApplication(archiveDir, payload, request.headers['idempotency-key']);
      return json(response, 201, { id });
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.setHeader('Allow', 'GET, HEAD');
      throw new ApplicationError(405, 'Используйте GET или HEAD для просмотра страницы.');
    }
    await serveFile(request, response, url);
  } catch (error) {
    if (response.headersSent || response.destroyed) return;
    if (error instanceof ApplicationError) return json(response, error.status, { error: error.message });
    if ((request.method === 'GET' || request.method === 'HEAD') && (error.code === 'ENOENT' || error.code === 'ENOTDIR')) {
      return json(response, 404, { error: 'Страница не найдена.' });
    }
    if (error instanceof URIError) return json(response, 400, { error: 'Некорректный локальный адрес.' });
    json(response, 500, { error: 'Не удалось сохранить заявку или загрузить страницу. Попробуйте ещё раз.' });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Предпросмотр: http://127.0.0.1:${port}/`);
  console.log(`Архив заявок: ${archiveDir}`);
});
