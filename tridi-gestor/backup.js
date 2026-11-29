/* TRIDI MX · Gestor — Respaldo diario fuera del servidor (por correo)
   - Copia consistente de la base (VACUUM INTO) comprimida .db.gz
   - Archivos nuevos desde el último respaldo (PDF, XML, comprobantes) en .tar.gz, en correos de ≤18 MB
   - Programado a diario (hora configurable, CDMX); botón «Enviar ahora» y descarga completa en Monitor
   Variables: BACKUP_EMAIL (destino; por defecto MAIL_USER) · BACKUP_HOUR (por defecto 03:00)         */
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const os = require('os');

const MAX_PART = 18 * 1024 * 1024;

/* tar (ustar) mínimo: [{name, buf, mtime}] → Buffer */
function tar(entries) {
  const out = [];
  for (const e of entries) {
    const h = Buffer.alloc(512);
    const name = Buffer.from(e.name.slice(-99));
    name.copy(h, 0);
    h.write('0000644\0', 100); h.write('0000000\0', 108); h.write('0000000\0', 116);
    h.write(e.buf.length.toString(8).padStart(11, '0') + '\0', 124);
    h.write(Math.floor((e.mtime || Date.now()) / 1000).toString(8).padStart(11, '0') + '\0', 136);
    h.write('        ', 148); h.write('0', 156); h.write('ustar\0', 257); h.write('00', 263);
    let sum = 0; for (let i = 0; i < 512; i++) sum += h[i];
    h.write(sum.toString(8).padStart(6, '0') + '\0 ', 148);
    out.push(h, e.buf, Buffer.alloc((512 - (e.buf.length % 512)) % 512));
  }
  out.push(Buffer.alloc(1024));
  return Buffer.concat(out);
}
const fmtMB = n => (n / 1048576).toFixed(n < 10485760 ? 2 : 1) + ' MB';

module.exports = function createBackup(store, mail, TZ = 'America/Mexico_City') {
  const env = process.env;
  const getCfg = () => ({ activo: true, to: (env.BACKUP_EMAIL || env.MAIL_USER || '').trim(), hora: env.BACKUP_HOUR || '03:00', ...store.get('backup:cfg', {}) });
  const getLast = () => store.get('backup:last', null);
  const localNow = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date()).map(x => [x.type, x.value])); return { day: `${p.year}-${p.month}-${p.day}`, hm: `${p.hour}:${p.minute}` }; };
  let running = null;

  function dbSnapshot() {
    const tmp = path.join(os.tmpdir(), `tridi-snap-${Date.now()}.db`);
    store.raw.exec(`VACUUM INTO '${tmp.replace(/'/g, "''")}'`);
    const buf = fs.readFileSync(tmp); fs.unlinkSync(tmp);
    return buf;
  }
  function fileEntries(list) {
    return list.map(f => { const meta = store.get('docmeta:' + f.id, {}) || {}, safe = String(meta.nombre || 'archivo').replace(/[\/\\:*?"<>|]+/g, '_'); return { name: `files/${f.id}`, label: safe, id: f.id, size: f.size, mtime: f.mtime }; });
  }
  async function run(reason = 'programado', full = false) {
    if (running) return running;
    running = (async () => {
      const cfg = getCfg(), last = getLast(), started = Date.now(), { day } = localNow();
      if (!mail.status.enabled) throw new Error('El correo no está configurado (MAIL_USER / MAIL_PASS)');
      if (!cfg.to) throw new Error('Falta el correo de destino del respaldo');
      const dbGz = zlib.gzipSync(dbSnapshot(), { level: 9 });
      const since = full || !last || !last.ok ? 0 : last.filesUpTo || 0;
      const nuevos = fileEntries(store.filesSince(since));
      // reparte los archivos en paquetes de ≤18 MB (un archivo más grande va solo)
      const parts = []; let cur = [], curSize = 0;
      for (const f of nuevos) { if (curSize + f.size > MAX_PART && cur.length) { parts.push(cur); cur = []; curSize = 0; } cur.push(f); curSize += f.size; }
      if (cur.length) parts.push(cur);
      const sizes = store.sizes();
      const head = `Respaldo ${reason} del Gestor TRIDI MX · ${day}\n\nBase de datos: ${fmtMB(dbGz.length)} comprimida (${fmtMB(sizes.db)} sin comprimir).\nArchivos en el servidor: ${sizes.nFiles} (${fmtMB(sizes.files)}).\n${since ? `Archivos nuevos desde el respaldo anterior: ${nuevos.length}.` : `Primer respaldo / completo: se incluyen todos los archivos (${nuevos.length}).`}`;
      const restore = `\n\nCómo restaurar:\n1. Descomprime tridi-AAAA-MM-DD.db.gz y renómbralo a tridi.db.\n2. Con el contenedor detenido, cópialo al volumen /data (reemplaza tridi.db y borra tridi.db-wal / tridi.db-shm).\n3. Descomprime los .tar.gz de archivos dentro de /data (crean la carpeta files/ con los archivos; sus nombres originales están en la base).\n4. Inicia el contenedor.`;
      const subjBase = `[Respaldo TRIDI] ${day}`;
      const first = parts.length <= 1 ? parts[0] || [] : [];
      const atts = [{ filename: `tridi-${day}.db.gz`, content: dbGz }];
      if (first.length) atts.push({ filename: `tridi-${day}-archivos.tar.gz`, content: zlib.gzipSync(tar(first.map(f => ({ name: f.name, buf: fs.readFileSync(path.join(store.FILES, f.id)), mtime: f.mtime })))) });
      await mail.sendSystem({ to: cfg.to, subject: subjBase + (parts.length > 1 ? ` · base (1/${parts.length + 1})` : ''), text: head + (parts.length > 1 ? `\n\nLos archivos llegan en ${parts.length} correos aparte.` : '') + restore, attachments: atts });
      if (parts.length > 1) {
        for (let i = 0; i < parts.length; i++) {
          const gz = zlib.gzipSync(tar(parts[i].map(f => ({ name: f.name, buf: fs.readFileSync(path.join(store.FILES, f.id)), mtime: f.mtime }))));
          await mail.sendSystem({ to: cfg.to, subject: `${subjBase} · archivos (${i + 2}/${parts.length + 1})`, text: `Archivos ${i + 1} de ${parts.length} del respaldo ${day}.`, attachments: [{ filename: `tridi-${day}-archivos-${i + 1}.tar.gz`, content: gz }] });
        }
      }
      const rec = { ok: true, at: new Date().toISOString(), day, reason, to: cfg.to, dbBytes: dbGz.length, files: nuevos.length, mails: 1 + (parts.length > 1 ? parts.length : 0), ms: Date.now() - started, filesUpTo: started };
      store.put('backup:last', rec); return rec;
    })().catch(e => { const rec = { ...(getLast() || {}), ok: false, error: e.message, failedAt: new Date().toISOString(), reason }; store.put('backup:last', rec); console.error('Respaldo por correo:', e.message); throw e; })
      .finally(() => { running = null; });
    return running;
  }
  // Revisión cada 10 min: si ya pasó la hora y hoy no hay respaldo exitoso, lo envía
  function tick() {
    const cfg = getCfg(); if (!cfg.activo || !mail.status.enabled || !cfg.to) return;
    const { day, hm } = localNow(), last = getLast();
    if (hm < cfg.hora) return;
    if (last && last.day === day && last.ok) return;
    if (last && !last.ok && last.failedAt && Date.now() - Date.parse(last.failedAt) < 60 * 60 * 1000) return; // reintenta cada hora
    run('programado').catch(() => {});
  }
  setTimeout(tick, 60 * 1000); setInterval(tick, 10 * 60 * 1000);

  async function handle(req, res, p, method, me, h) {
    if (!p.startsWith('/api/backup')) return false;
    if (me.role !== 'admin') { h.send(req, res, 403, { error: 'Solo administradores' }); return true; }
    if (p === '/api/backup/status' && method === 'GET') { h.send(req, res, 200, { cfg: getCfg(), last: getLast(), sizes: store.sizes(), mail: mail.status.enabled, running: !!running }); return true; }
    if (p === '/api/backup/config' && method === 'PUT') {
      const b = (await h.readBody(req)) || {};
      const cur = store.get('backup:cfg', {});
      if (b.to !== undefined) { const to = String(b.to).trim(); if (to && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) { h.send(req, res, 400, { error: 'Correo de destino inválido' }); return true; } cur.to = to; }
      if (b.hora !== undefined) { if (!/^\d{2}:\d{2}$/.test(b.hora)) { h.send(req, res, 400, { error: 'Hora inválida' }); return true; } cur.hora = b.hora; }
      if (b.activo !== undefined) cur.activo = !!b.activo;
      store.put('backup:cfg', cur); h.send(req, res, 200, { ok: true, cfg: getCfg() }); return true;
    }
    if (p === '/api/backup/run' && method === 'POST') {
      const b = (await h.readBody(req)) || {};
      try { h.send(req, res, 200, await run('manual', !!b.full)); } catch (e) { h.send(req, res, 500, { error: e.message }); }
      return true;
    }
    if (p === '/api/backup/download' && method === 'GET') {
      const { day } = localNow();
      const entries = [{ name: `tridi-${day}.db`, buf: dbSnapshot(), mtime: Date.now() }, ...fileEntries(store.filesSince(0)).map(f => ({ name: f.name, buf: fs.readFileSync(path.join(store.FILES, f.id)), mtime: f.mtime }))];
      const gz = zlib.gzipSync(tar(entries));
      res.writeHead(200, h.headers(req, { 'Content-Type': 'application/gzip', 'Content-Disposition': `attachment; filename="tridi-respaldo-${day}.tar.gz"`, 'Content-Length': gz.length, 'Cache-Control': 'no-store' }));
      res.end(gz); return true;
    }
    h.send(req, res, 404, { error: 'No encontrado' }); return true;
  }
  return { handle, run, tar };
};
