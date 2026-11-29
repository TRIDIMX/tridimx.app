/* TRIDI MX · Gestor — Lectura de comprobantes de pago (PDF del banco o captura/foto)
   - PDF con texto: lectura directa (unpdf)
   - Imagen (PNG/JPG/WEBP): OCR con Tesseract (español, corre en el servidor, sin costo)
   - Extrae monto, fecha, clave de rastreo, referencia, concepto, ordenante, beneficiario y banco
   - Guarda el original (kv doc:<id>) para descargarlo desde el pago                         */
'use strict';
const crypto = require('crypto');
const path = require('path');

const MESES = { ene: 1, enero: 1, jan: 1, feb: 2, febrero: 2, mar: 3, marzo: 3, abr: 4, abril: 4, apr: 4, may: 5, mayo: 5, jun: 6, junio: 6, jul: 7, julio: 7, ago: 8, agosto: 8, aug: 8, sep: 9, sept: 9, septiembre: 9, oct: 10, octubre: 10, nov: 11, noviembre: 11, dic: 12, diciembre: 12, dec: 12 };
const BANCOS = [['BBVA', /\bbbva|bancomer\b/i], ['Santander', /santander/i], ['Banorte', /banorte/i], ['Citibanamex', /banamex|citibanamex/i], ['HSBC', /\bhsbc\b/i], ['Scotiabank', /scotia/i], ['Inbursa', /inbursa/i], ['BanCoppel', /bancoppel|coppel/i], ['Banco Azteca', /azteca/i], ['Nu', /\bnu\s*(m[eé]xico|bank)?\b|nubank/i], ['Mercado Pago', /mercado\s*pago/i], ['Hey Banco', /hey\s*banco/i], ['BanRegio', /banregio/i], ['Afirme', /afirme/i], ['Banbajío', /baj[ií]o/i], ['STP', /\bstp\b/i], ['Spin', /\bspin\b/i], ['Klar', /\bklar\b/i], ['Banco del Bienestar', /bienestar/i]];
const pad = n => String(n).padStart(2, '0');
const IMG = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', bmp: 'image/bmp' };

/* Monto: acepta 40,082.17 · 40082.17 · 40.082,17 · $ 40 082.17 (OCR) */
function money(s) {
  const out = [];
  const re = /(?:\$|mxn|m\.?n\.?)?\s*(\d{1,3}(?:[,.\s]\d{3})+|\d+)([.,]\d{2})(?!\d|\s*%)/gi;
  let m;
  while ((m = re.exec(s))) {
    const ent = m[1].replace(/[,.\s]/g, ''), n = parseFloat(ent + '.' + m[2].slice(1));
    if (isFinite(n)) out.push({ n: Math.round(n * 100) / 100, idx: m.index, cur: /\$|mxn|m\.?n/i.test(m[0]) });
  }
  return out;
}
function fecha(s) {
  let m = /(\d{1,2})\s*[\/.-]\s*(\d{1,2})\s*[\/.-]\s*(\d{4}|\d{2})\b/.exec(s);
  if (m) { let [, d, mo, y] = m; if (y.length === 2) y = '20' + y; if (+mo > 12 && +d <= 12) [d, mo] = [mo, d]; if (+mo >= 1 && +mo <= 12 && +d >= 1 && +d <= 31) return `${y}-${pad(mo)}-${pad(d)}`; }
  m = /(\d{4})-(\d{2})-(\d{2})/.exec(s); if (m) return m[0];
  m = /(\d{1,2})\s*(?:de\s+)?([a-záéíóú]{3,10})\.?\s*(?:de\s+|del\s+)?(\d{4})/i.exec(s);
  if (m) { const mo = MESES[m[2].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')] || MESES[m[2].toLowerCase().slice(0, 3)]; if (mo) return `${m[3]}-${pad(mo)}-${pad(m[1])}`; }
  return '';
}

/* Valor de una etiqueta: lo que sigue en el mismo renglón, o el siguiente renglón */
function valAfter(lines, re, ok = v => !!v) {
  for (let i = 0; i < lines.length; i++) {
    const m = re.exec(lines[i]); if (!m) continue;
    const rest = lines[i].slice(m.index + m[0].length).replace(/^[\s:.\-–]+/, '').trim();
    if (ok(rest)) return rest;
    for (let j = i + 1; j < Math.min(lines.length, i + 3); j++) { const v = lines[j].trim(); if (v && ok(v)) return v; }
  }
  return '';
}

function parseReceipt(text) {
  const lines = String(text).split(/\r?\n/).map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const all = lines.join('\n');
  const r = { monto: null, fecha: '', rastreo: '', referencia: '', concepto: '', ordenante: '', beneficiario: '', banco: '', cuentaDestino: '', folioOp: '', moneda: /\b(usd|d[oó]lares)\b/i.test(all) ? 'USD' : 'MXN' };
  // Monto: etiqueta conocida → el mayor con $ → el mayor
  const BAD = /comisi[oó]n|\biva\b|saldo|disponible|l[ií]mite|cashback|propina/i;
  const LBL = /importe|monto|cantidad|total|pagaste|enviaste|transferiste|abono|dep[oó]sito/i;
  const cands = [];
  lines.forEach((l, i) => {
    if (BAD.test(l)) return;
    const ms = money(l); if (!ms.length) return;
    const lab = LBL.test(l) || (i > 0 && LBL.test(lines[i - 1]) && !BAD.test(lines[i - 1]) && !money(lines[i - 1]).length);
    ms.forEach(x => cands.push({ ...x, lab, solo: l.replace(/[^\d]/g, '').length <= String(Math.round(x.n * 100)).length + 1 }));
  });
  const pick = cands.filter(c => c.lab).sort((a, b) => b.n - a.n)[0] || cands.filter(c => c.cur || c.solo).sort((a, b) => b.n - a.n)[0] || cands.sort((a, b) => b.n - a.n)[0];
  if (pick) r.monto = pick.n;
  // Fecha
  const fl = valAfter(lines, /fecha(?:\s+y\s+hora)?(?:\s+de\s+(?:operaci[oó]n|aplicaci[oó]n|pago|env[ií]o|transferencia))?/i, v => !!fecha(v));
  r.fecha = fecha(fl) || (lines.map(fecha).find(Boolean) || '');
  // Clave de rastreo / referencia / folio
  const tok = v => (/([A-Z0-9]{8,32})/i.exec(v.replace(/\s/g, '')) || [])[1] || '';
  r.rastreo = tok(valAfter(lines, /clave\s+de\s+rastreo|rastreo/i, v => /[A-Z0-9]{8,}/i.test(v.replace(/\s/g, '')))).toUpperCase();
  r.referencia = (/\d{1,10}/.exec(valAfter(lines, /referencia(?:\s+num[eé]rica)?/i, v => /^\D{0,3}\d{1,10}\b/.test(v))) || [''])[0];
  r.folioOp = (/[A-Z0-9]{6,20}/i.exec(valAfter(lines, /folio(?:\s+de\s+(?:operaci[oó]n|internet))?|n[uú]mero\s+de\s+(?:operaci[oó]n|autorizaci[oó]n)|autorizaci[oó]n/i, v => /[A-Z0-9]{6,}/i.test(v))) || [''])[0];
  r.concepto = valAfter(lines, /concepto(?:\s+de\s+pago)?|motivo|descripci[oó]n/i, v => v.length > 1 && !/^(clave|referencia|fecha)/i.test(v)).slice(0, 120);
  const isName = v => /[A-ZÁÉÍÓÚÑ]{2,}/i.test(v) && !/\d{4,}/.test(v) && !/^(cuenta|clabe|banco|bbva|santander|banorte|tarjeta)\b/i.test(v) && v.replace(/[^a-záéíóúñ]/gi, '').length >= 5;
  r.ordenante = valAfter(lines, /ordenante|nombre\s+del\s+ordenante|remitente|cuenta\s+de\s+origen|de\s+la\s+cuenta|enviado\s+por|titular\s+de\s+origen/i, isName).replace(/^(nombre)\s*/i, '').slice(0, 100);
  r.beneficiario = valAfter(lines, /beneficiario|cuenta\s+destino|destinatario|para\b/i, isName).slice(0, 100);
  const cl = /\b(\d{18})\b/.exec(all.replace(/(\d)\s(?=\d)/g, '$1')); if (cl) r.cuentaDestino = cl[1];
  else { const t = /[•*·x]\s?(\d{4})\b/i.exec(all); if (t) r.cuentaDestino = '•' + t[1]; }
  const b = BANCOS.find(([, re]) => re.test(lines.slice(0, 6).join(' '))) || BANCOS.find(([, re]) => re.test(all)); if (b) r.banco = b[0];
  r.refs = [...new Set([...(all.toUpperCase().match(/\b[A-Z]{2,4}-\d{6}-PRO-\d{3}(?:-REV\.?\s?\d+)?\b/g) || []), ...(all.toUpperCase().match(/\bPRY-\d{6}-\d{2,3}\b/g) || [])].map(x => x.replace(/\s/g, '')))];
  const fac = /factura\s*(?:no\.?|n[uú]m\.?|#|folio)?\s*([A-Z]{0,4}-?\d{1,8})\b/i.exec(r.concepto || all); if (fac && !/^(PRY|PRO)/i.test(fac[1])) r.refs.push('FAC:' + fac[1].toUpperCase().replace(/^[A-Z]+-?/, m => m.replace('-', '')));
  r.texto = lines.slice(0, 60).join('\n');
  return r;
}

module.exports = function createReceipts(store, docs) {
  let worker = null, idle = null, busy = Promise.resolve();
  async function ocr(buf) {
    const { createWorker } = require('tesseract.js');
    if (!worker) worker = createWorker('spa', 1, { langPath: path.join(path.dirname(require.resolve('@tesseract.js-data/spa')), '4.0.0_best_int'), gzip: true, cacheMethod: 'none' });
    const w = await worker;
    clearTimeout(idle); idle = setTimeout(() => { const ww = worker; worker = null; ww && ww.then(x => x.terminate()).catch(() => {}); }, 5 * 60 * 1000);
    const job = busy.then(() => w.recognize(buf)); busy = job.catch(() => {});
    const { data } = await job;
    return data.text || '';
  }
  async function analyze(buf, filename) {
    const ext = (/\.([a-z0-9]+)$/i.exec(filename || '') || [])[1] || '';
    const isPdf = buf.slice(0, 5).toString() === '%PDF-';
    const isImg = !isPdf && (IMG[ext.toLowerCase()] || /^\x89PNG|^\xff\xd8\xff|^RIFF/.test(buf.slice(0, 4).toString('latin1')));
    if (/^heic|heif$/i.test(ext)) throw Object.assign(new Error('Formato HEIC (iPhone) no soportado: toma captura de pantalla o compártelo como JPG/PNG'), { code: 400 });
    if (!isPdf && !isImg) throw Object.assign(new Error('Sube un PDF o una imagen (PNG / JPG)'), { code: 400 });
    let text = '', fuente = '';
    if (isPdf) {
      const lines = await docs.pdfLines(buf); text = lines.join('\n'); fuente = 'pdf';
      if (text.replace(/\s/g, '').length < 20) throw Object.assign(new Error('El PDF no tiene texto (escaneado). Sube una captura de pantalla del comprobante.'), { code: 422 });
    } else { text = await ocr(buf); fuente = 'ocr'; }
    const r = parseReceipt(text); r.fuente = fuente;
    const id = crypto.randomBytes(9).toString('hex');
    const mime = isPdf ? 'application/pdf' : (IMG[ext.toLowerCase()] || 'image/png');
    store.put('doc:' + id, { nombre: String(filename || 'comprobante').slice(0, 140), mime, data: buf.toString('base64'), at: new Date().toISOString() });
    r.docId = id; r.archivo = filename;
    return r;
  }
  async function handle(req, res, p, method, me, h) {
    if (p !== '/api/import/receipt' || method !== 'POST') return false;
    if (!['cobranza', 'fiscal'].some(x => h.can(me, x))) { h.send(req, res, 403, { error: 'Sin permiso' }); return true; }
    const b = (await h.readBody(req, 16 * 1024 * 1024)) || {};
    const buf = Buffer.from(String(b.data || ''), 'base64');
    if (!buf.length) { h.send(req, res, 400, { error: 'Archivo vacío' }); return true; }
    if (buf.length > 10 * 1024 * 1024) { h.send(req, res, 413, { error: 'El archivo no debe pasar de 10 MB' }); return true; }
    try { h.send(req, res, 200, await analyze(buf, String(b.filename || ''))); }
    catch (e) { h.send(req, res, e.code || 500, { error: e.code ? e.message : 'No se pudo leer el comprobante: ' + e.message }); }
    return true;
  }
  return { handle, analyze, parseReceipt };
};
module.exports.parseReceipt = parseReceipt;
