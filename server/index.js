import { createServer } from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDirectory = path.join(projectRoot, 'server', 'data');
const dataPath = path.join(dataDirectory, 'site-data.json');
const reportsPath = path.join(dataDirectory, 'reports.json');
const outagePdfsPath = path.join(dataDirectory, 'outage-pdfs.json');
const outagePdfDirectory = path.join(dataDirectory, 'outage-pdfs');
const distDirectory = path.join(projectRoot, 'dist');
const collections = new Set(['outages', 'maneuvers', 'services', 'news', 'stats', 'districts']);
const mimeTypes = { '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.ico': 'image/x-icon', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };

function loadEnvironment() {
  const envPath = path.join(projectRoot, '.env');
  if (!existsSync(envPath)) return;
  const source = readFile(envPath, 'utf8');
  source.then(contents => {
    for (const line of contents.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  }).catch(() => {});
  return source;
}

async function readStore() {
  await mkdir(dataDirectory, { recursive: true });
  if (!existsSync(dataPath)) {
    const initial = await readFile(path.join(projectRoot, 'db.json'), 'utf8');
    await writeFile(dataPath, initial, { flag: 'wx' }).catch(error => { if (error.code !== 'EEXIST') throw error; });
  }
  return JSON.parse(await readFile(dataPath, 'utf8'));
}

async function saveStore(nextStore) {
  const temporaryPath = `${dataPath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(nextStore, null, 2)}\n`, 'utf8');
  await rename(temporaryPath, dataPath);
}

async function readReports() {
  await mkdir(dataDirectory, { recursive: true });
  try { return JSON.parse(await readFile(reportsPath, 'utf8')); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await writeFile(reportsPath, '[]\n', { flag: 'wx' }).catch(writeError => { if (writeError.code !== 'EEXIST') throw writeError; });
    return JSON.parse(await readFile(reportsPath, 'utf8'));
  }
}

async function saveReports(reports) {
  const temporaryPath = `${reportsPath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(reports, null, 2)}\n`, 'utf8');
  await rename(temporaryPath, reportsPath);
}

async function readOutagePdfs() {
  await mkdir(dataDirectory, { recursive: true });
  try { return JSON.parse(await readFile(outagePdfsPath, 'utf8')); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await writeFile(outagePdfsPath, '[]\n', { flag: 'wx' }).catch(writeError => { if (writeError.code !== 'EEXIST') throw writeError; });
    return JSON.parse(await readFile(outagePdfsPath, 'utf8'));
  }
}

async function saveOutagePdfs(pdfs) {
  const temporaryPath = `${outagePdfsPath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(pdfs, null, 2)}\n`, 'utf8');
  await rename(temporaryPath, outagePdfsPath);
}

function validateReport(value) {
  const fields = ['district', 'fullName', 'address', 'phone', 'email', 'faultType', 'details'];
  const report = {};
  for (const field of fields) {
    if (typeof value?.[field] !== 'string' || !value[field].trim()) {
      throw Object.assign(new Error(`Completează câmpul obligatoriu „${field}”.`), { statusCode: 400 });
    }
    const maximum = field === 'details' ? 1500 : field === 'address' ? 240 : field === 'fullName' ? 140 : field === 'email' ? 254 : 100;
    const normalized = value[field].trim();
    if (normalized.length > maximum) throw Object.assign(new Error(`Câmpul „${field}” depășește limita permisă.`), { statusCode: 400 });
    report[field] = normalized;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(report.email)) throw Object.assign(new Error('Adresa de e-mail nu este validă.'), { statusCode: 400 });
  if (!/^[+0-9() .-]{7,24}$/.test(report.phone)) throw Object.assign(new Error('Numărul de telefon nu este valid.'), { statusCode: 400 });
  if (value.dataAccuracy !== true || value.privacyConsent !== true) throw Object.assign(new Error('Sunt necesare confirmările privind exactitatea și prelucrarea datelor.'), { statusCode: 400 });
  report.contractNumber = typeof value.contractNumber === 'string' ? value.contractNumber.trim().slice(0, 40) : '';
  return report;
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  response.end(JSON.stringify(payload));
}

async function readJsonBody(request, maximumBytes = 5_000_000) {
  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of request) {
    totalBytes += chunk.length;
    if (totalBytes > maximumBytes) throw Object.assign(new Error('Fișierul depășește limita de 5 MB.'), { statusCode: 413 });
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw Object.assign(new Error('Conținutul primit nu este JSON valid.'), { statusCode: 400 }); }
}

function validateOutages(value) {
  const entries = Array.isArray(value) ? value : value?.outages;
  if (!Array.isArray(entries)) throw Object.assign(new Error('Fișierul trebuie să conțină o listă de întreruperi sau cheia „outages”.'), { statusCode: 400 });
  if (entries.length > 5000) throw Object.assign(new Error('Sunt permise cel mult 5000 de înregistrări.'), { statusCode: 400 });
  const requiredText = ['district', 'districtKey', 'date', 'start', 'end', 'locality', 'work'];
  const normalized = entries.map((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw Object.assign(new Error(`Înregistrarea ${index + 1} nu este un obiect valid.`), { statusCode: 400 });
    for (const field of requiredText) {
      if (typeof item[field] !== 'string' || !item[field].trim() || item[field].length > 500) {
        throw Object.assign(new Error(`Înregistrarea ${index + 1}: câmpul „${field}” lipsește sau este prea lung.`), { statusCode: 400 });
      }
    }
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(item.date) ? new Date(`${item.date}T00:00:00Z`) : null;
    if (!parsedDate || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== item.date) {
      throw Object.assign(new Error(`Înregistrarea ${index + 1}: data trebuie să fie în formatul YYYY-MM-DD.`), { statusCode: 400 });
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(item.start) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.end)) {
      throw Object.assign(new Error(`Înregistrarea ${index + 1}: ora trebuie să fie în formatul HH:MM.`), { statusCode: 400 });
    }
    return {
      ...item,
      id: Number.isInteger(Number(item.id)) && Number(item.id) > 0 ? Number(item.id) : index + 1,
      district: item.district.trim(), districtKey: item.districtKey.trim(), date: item.date,
      start: item.start, end: item.end, locality: item.locality.trim(), work: item.work.trim(),
      ...(typeof item.sourceWeek === 'string' ? { sourceWeek: item.sourceWeek.trim() } : {}),
      ...(typeof item.sourceOffice === 'string' ? { sourceOffice: item.sourceOffice.trim() } : {})
    };
  });
  const ids = new Set(normalized.map(item => item.id));
  if (ids.size !== normalized.length) throw Object.assign(new Error('Fiecare întrerupere trebuie să aibă un ID unic.'), { statusCode: 400 });
  return normalized;
}

function validateManeuvers(value) {
  const entries = Array.isArray(value) ? value : value?.maneuvers;
  if (!Array.isArray(entries)) throw Object.assign(new Error('Trimite o listă de anunțuri de manevră.'), { statusCode: 400 });
  if (entries.length > 1000) throw Object.assign(new Error('Sunt permise cel mult 1000 de anunțuri.'), { statusCode: 400 });
  return entries.map((item, index) => {
    for (const field of ['district', 'districtKey', 'date', 'start', 'end', 'locality']) {
      if (typeof item?.[field] !== 'string' || !item[field].trim()) throw Object.assign(new Error(`Anunțul ${index + 1}: completează câmpul „${field}”.`), { statusCode: 400 });
    }
    const date = /^\d{4}-\d{2}-\d{2}$/.test(item.date) ? new Date(`${item.date}T00:00:00Z`) : null;
    if (!date || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== item.date) throw Object.assign(new Error(`Anunțul ${index + 1}: data trebuie să fie în formatul YYYY-MM-DD.`), { statusCode: 400 });
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(item.start) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.end) || item.start >= item.end) throw Object.assign(new Error(`Anunțul ${index + 1}: verifică intervalul orar.`), { statusCode: 400 });
    if (item.start < '01:00' || item.end > '05:00') throw Object.assign(new Error(`Anunțul ${index + 1}: întreruperile de manevră sunt programate în intervalul 01:00–05:00.`), { statusCode: 400 });
    const durationMinutes = Number(item.durationMinutes);
    if (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 30) throw Object.assign(new Error(`Anunțul ${index + 1}: durata maximă este de 30 de minute.`), { statusCode: 400 });
    if (item.locality.trim().length > 5000) throw Object.assign(new Error(`Anunțul ${index + 1}: lista localităților este prea lungă.`), { statusCode: 400 });
    return { id: Number.isInteger(Number(item.id)) && Number(item.id) > 0 ? Number(item.id) : Date.now() + index, district: item.district.trim().slice(0, 80), districtKey: item.districtKey.trim().slice(0, 80), date: item.date, start: item.start, end: item.end, durationMinutes, locality: item.locality.trim(), details: typeof item.details === 'string' ? item.details.trim().slice(0, 1000) : '' };
  });
}

async function serveBuiltAsset(request, response, pathname) {
  if (request.method !== 'GET' || !existsSync(distDirectory)) return false;
  let requestedPath;
  try { requestedPath = decodeURIComponent(pathname); } catch { return false; }
  const candidate = path.resolve(distDirectory, `.${requestedPath === '/' ? '/index.html' : requestedPath}`);
  if (!candidate.startsWith(`${distDirectory}${path.sep}`) && candidate !== path.join(distDirectory, 'index.html')) return false;
  let assetPath = candidate;
  if (!existsSync(assetPath) || !path.extname(assetPath)) assetPath = path.join(distDirectory, 'index.html');
  try {
    const stat = await import('node:fs/promises').then(({ stat: getStat }) => getStat(assetPath));
    response.writeHead(200, { 'Content-Type': mimeTypes[path.extname(assetPath)] || 'application/octet-stream', 'Content-Length': stat.size, 'X-Content-Type-Options': 'nosniff' });
    createReadStream(assetPath).pipe(response);
    return true;
  } catch { return false; }
}

await loadEnvironment();
let store = await readStore();
let lastOutagesUpdate = store.outagesUpdatedAt || null;

const server = createServer(async (request, response) => {
  const requestUrl = new URL(request.url || '/', `http://${request.headers.host || '127.0.0.1'}`);
  const pathname = requestUrl.pathname;
  try {
    if (pathname === '/api/health' && request.method === 'GET') {
      return sendJson(response, 200, { ok: true, adminUploadEnabled: Boolean(process.env.ADMIN_API_KEY), outagesUpdatedAt: lastOutagesUpdate });
    }
    if (pathname === '/api/outages/meta' && request.method === 'GET') {
      return sendJson(response, 200, { updatedAt: lastOutagesUpdate, count: store.outages.length });
    }
    if (pathname === '/api/outage-pdfs' && request.method === 'GET') {
      const pdfs = await readOutagePdfs();
      return sendJson(response, 200, pdfs.map(({ id, district, districtKey, period, fileName, uploadedAt }) => ({ id, district, districtKey, period, fileName, uploadedAt, url: `/api/outage-pdfs/${id}` })));
    }
    const outagePdfMatch = pathname.match(/^\/api\/outage-pdfs\/([\w-]+)$/);
    if (outagePdfMatch && request.method === 'GET') {
      const pdfs = await readOutagePdfs();
      const pdf = pdfs.find(item => item.id === outagePdfMatch[1]);
      if (!pdf) return sendJson(response, 404, { error: 'Documentul PDF nu a fost găsit.' });
      const pdfPath = path.join(outagePdfDirectory, `${pdf.id}.pdf`);
      if (!existsSync(pdfPath)) return sendJson(response, 404, { error: 'Fișierul PDF nu este disponibil.' });
      response.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(pdf.fileName)}`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      createReadStream(pdfPath).pipe(response);
      return;
    }
    if (pathname === '/api/admin/outage-pdfs' && request.method === 'POST') {
      if (!process.env.ADMIN_API_KEY) return sendJson(response, 503, { error: 'Încărcarea este dezactivată. Configurează ADMIN_API_KEY în fișierul .env.' });
      const suppliedKey = (request.headers.authorization || '').replace(/^Bearer\s+/i, '');
      if (suppliedKey.length !== process.env.ADMIN_API_KEY.length || suppliedKey !== process.env.ADMIN_API_KEY) return sendJson(response, 401, { error: 'Cheia de administrare nu este corectă.' });
      const body = await readJsonBody(request, 12_000_000);
      const { district, districtKey, period, fileName, dataBase64 } = body || {};
      if (![district, districtKey, period, fileName].every(value => typeof value === 'string' && value.trim())) return sendJson(response, 400, { error: 'Completează filiala, perioada și selectează un PDF.' });
      if (typeof dataBase64 !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(dataBase64)) return sendJson(response, 400, { error: 'Fișierul PDF nu a putut fi citit.' });
      const bytes = Buffer.from(dataBase64, 'base64');
      if (bytes.length > 8 * 1024 * 1024) return sendJson(response, 413, { error: 'PDF-ul depășește limita de 8 MB.' });
      if (bytes.subarray(0, 5).toString('ascii') !== '%PDF-') return sendJson(response, 400, { error: 'Fișierul selectat nu este un PDF valid.' });
      if (!/\.pdf$/i.test(fileName) || fileName.length > 180) return sendJson(response, 400, { error: 'Numele fișierului PDF nu este valid.' });
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      await mkdir(outagePdfDirectory, { recursive: true });
      await writeFile(path.join(outagePdfDirectory, `${id}.pdf`), bytes, { flag: 'wx' });
      const pdfs = await readOutagePdfs();
      const uploadedPdf = { id, district: district.trim().slice(0, 80), districtKey: districtKey.trim().slice(0, 80), period: period.trim().slice(0, 80), fileName: path.basename(fileName).slice(0, 180), uploadedAt: new Date().toISOString() };
      pdfs.unshift(uploadedPdf);
      await saveOutagePdfs(pdfs);
      return sendJson(response, 201, { ok: true, pdf: { ...uploadedPdf, url: `/api/outage-pdfs/${id}` } });
    }
    if (pathname === '/api/reports' && request.method === 'POST') {
      const body = await readJsonBody(request, 20_000);
      const report = validateReport(body);
      const reports = await readReports();
      const savedReport = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, submittedAt: new Date().toISOString(), status: 'Nou', ...report };
      reports.unshift(savedReport);
      await saveReports(reports);
      return sendJson(response, 201, { ok: true, id: savedReport.id, submittedAt: savedReport.submittedAt });
    }
    if (pathname === '/api/admin/outages' && request.method === 'PUT') {
      if (!process.env.ADMIN_API_KEY) return sendJson(response, 503, { error: 'Încărcarea este dezactivată. Configurează ADMIN_API_KEY în fișierul .env.' });
      const suppliedKey = (request.headers.authorization || '').replace(/^Bearer\s+/i, '');
      if (suppliedKey.length !== process.env.ADMIN_API_KEY.length || suppliedKey !== process.env.ADMIN_API_KEY) return sendJson(response, 401, { error: 'Cheia de administrare nu este corectă.' });
      const body = await readJsonBody(request);
      const outages = validateOutages(body);
      lastOutagesUpdate = new Date().toISOString();
      store = { ...store, outages, outagesUpdatedAt: lastOutagesUpdate };
      await saveStore(store);
      return sendJson(response, 200, { ok: true, count: outages.length, updatedAt: lastOutagesUpdate });
    }
    if (pathname === '/api/admin/maneuvers' && request.method === 'PUT') {
      if (!process.env.ADMIN_API_KEY) return sendJson(response, 503, { error: 'Administrarea este dezactivată. Configurează ADMIN_API_KEY în fișierul .env.' });
      const suppliedKey = (request.headers.authorization || '').replace(/^Bearer\s+/i, '');
      if (suppliedKey.length !== process.env.ADMIN_API_KEY.length || suppliedKey !== process.env.ADMIN_API_KEY) return sendJson(response, 401, { error: 'Cheia de administrare nu este corectă.' });
      const maneuvers = validateManeuvers(await readJsonBody(request));
      const maneuversUpdatedAt = new Date().toISOString();
      store = { ...store, maneuvers, maneuversUpdatedAt };
      await saveStore(store);
      return sendJson(response, 200, { ok: true, count: maneuvers.length, updatedAt: maneuversUpdatedAt });
    }
    if (pathname === '/api/admin/reports' && request.method === 'GET') {
      if (!process.env.ADMIN_API_KEY) return sendJson(response, 503, { error: 'Accesul administrativ este dezactivat. Configurează ADMIN_API_KEY în fișierul .env.' });
      const suppliedKey = (request.headers.authorization || '').replace(/^Bearer\s+/i, '');
      if (suppliedKey.length !== process.env.ADMIN_API_KEY.length || suppliedKey !== process.env.ADMIN_API_KEY) return sendJson(response, 401, { error: 'Cheia de administrare nu este corectă.' });
      return sendJson(response, 200, await readReports());
    }
    if (pathname.startsWith('/api/')) {
      const collection = pathname.slice('/api/'.length);
      if (request.method !== 'GET') return sendJson(response, 405, { error: 'Metodă nepermisă.' });
      if (!collections.has(collection)) return sendJson(response, 404, { error: 'Resursa solicitată nu există.' });
      return sendJson(response, 200, Array.isArray(store[collection]) ? store[collection] : []);
    }
    if (pathname.startsWith('/api/')) return sendJson(response, 404, { error: 'Resursa solicitată nu există.' });
    if (await serveBuiltAsset(request, response, pathname)) return;
    sendJson(response, 404, { error: 'Pagina solicitată nu a fost găsită.' });
  } catch (error) {
    sendJson(response, error.statusCode || 500, { error: error.message || 'A apărut o eroare internă.' });
  }
});

const port = Number(process.env.API_PORT || 8787);
server.listen(port, '127.0.0.1', () => console.log(`[api] Backend RED-Nord pornit la http://127.0.0.1:${port}`));
