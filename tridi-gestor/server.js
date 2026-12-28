/* TRIDI MX · Gestor — servidor (Node >= 22, sin dependencias; SQLite integrado)
   - Login con sesión (cookie HttpOnly) · bloqueo de 5 intentos fallidos por IP durante 15 min
   - Usuarios con perfil y módulos permitidos (admin principal definido en AUTH_USER / AUTH_PASS)
   - API JSON con permisos por módulo · subida de imágenes · respaldos diarios          */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = +process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const NOTIF_FILE = path.join(DATA_DIR, 'notifications.json');
const UPLOADS = path.join(DATA_DIR, 'uploads');
const PUBLIC = path.join(__dirname, 'public');
const PROD_UI = path.join(__dirname, 'prod-ui');
const ADMIN_USER = (process.env.AUTH_USER || '').trim().toLowerCase();
const ADMIN_PASS = process.env.AUTH_PASS || '';
const ADMIN_NAME = process.env.AUTH_NAME || 'Administrador';
const TRUST_PROXY = process.env.TRUST_PROXY !== '0';
const SESSION_MS = (+process.env.SESSION_DAYS || 7) * 864e5;
const MAX_FAILS = 5, LOCK_MS = 15 * 60 * 1000;
const MAX_BODY = 60 * 1024 * 1024, MAX_IMG = 6 * 1024 * 1024;
const MODULES = ['clientes', 'proyectos', 'actividades', 'presupuesto', 'cobranza', 'fiscal', 'correo', 'produccion', 'taller', 'inventario', 'monitor'];
const ROLES = ['admin', 'colaborador'];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };

fs.mkdirSync(path.join(DATA_DIR, 'backups'), { recursive: true });
fs.mkdirSync(UPLOADS, { recursive: true });
const readJSONFile = (f, def) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return def; } };
const store = require('./store')(DATA_DIR);
try { const nMig = store.migrateFiles(); if (nMig) console.log(`Archivos movidos de la base a disco: ${nMig}`); } catch (e) { console.error('Migración de archivos:', e.message); }
const BACKUPS = path.join(DATA_DIR, 'backups');

/* ---------- Importación única desde la versión 5.0 (archivos JSON) ---------- */
if (store.isEmpty() && (fs.existsSync(DB_FILE) || fs.existsSync(USERS_FILE))) {
  const old = readJSONFile(DB_FILE, {}), oldUsers = readJSONFile(USERS_FILE, []), oldNotifs = readJSONFile(NOTIF_FILE, {});
  store.tx(() => {
    Object.keys(old).forEach(k => store.put('db:' + k, old[k]));
    store.put('users', oldUsers); store.put('notifs', oldNotifs);
    store.put('meta:importedFromJson', new Date().toISOString());
  });
  [DB_FILE, USERS_FILE, NOTIF_FILE].forEach(f => { if (fs.existsSync(f)) fs.renameSync(f, f + '.importado'); });
  console.log(`Datos de la v5.0 importados a SQLite (${Object.keys(old).length} colecciones, ${oldUsers.length} usuarios). Los JSON quedan como *.importado`);
}
let db = store.prefix('db:');
let users = store.get('users', []);
let notifs = store.get('notifs', {});

/* Instalación nueva o con datos de demostración heredados de AGIS: estructura Clientes + Proyectos, sin demo */
(function cleanStart() {
  const changed = [];
  const onlyDemo = (db.clientes || []).length > 0 && db.clientes.every(c => c.demo) && (db.proyectos || []).every(p => p.demo);
  if (!(db.clientes || []).length || onlyDemo) {
    if ((db.schema || 1) < 2) { db.schema = 2; changed.push('schema'); }
    if (onlyDemo) { db.clientes = []; changed.push('clientes'); if ((db.proyectos || []).length) { db.proyectos = []; changed.push('proyectos'); } }
    if (!db.seeded) { db.seeded = true; changed.push('seeded'); }
  }
  if (db.board && Array.isArray(db.board.columns) && db.board.columns.some(c => (c.cards || []).some(k => k.demo))) {
    db.board.columns.forEach(c => { c.cards = (c.cards || []).filter(k => !k.demo); }); changed.push('board');
  }
  if (changed.length) { store.tx(() => changed.forEach(k => store.put('db:' + k, db[k]))); console.log('Limpieza inicial:', changed.join(', ')); }
})();

/* ---------- Persistencia ---------- */
function backupDaily() { try { const f = store.backup(BACKUPS); if (f) console.log('Respaldo diario:', path.basename(f)); } catch (e) { console.error('Respaldo:', e.message); } }
function persistDb(keys) {
  const ks = keys ? [].concat(keys) : Object.keys(db);
  store.tx(() => ks.forEach(k => store.put('db:' + k, db[k])));
  backupDaily();
}
function persistNotifs() { store.put('notifs', notifs); }
function persistUsers() { store.put('users', users); }
const prod = require('./prod')(store, () => db);
const mail = require('./mail')(store, () => db);
const backupMail = require('./backup')(store, mail);
const docs = require('./docimport')(store, () => db);
const receipts = require('./receipt')(store, docs);

/* ---------- Usuarios / contraseñas ---------- */
const sha = s => crypto.createHash('sha256').update(String(s)).digest();
const safeEq = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const hashPass = (pass, salt) => crypto.scryptSync(String(pass), salt, 64).toString('hex');
function findUser(username) {
  const u = String(username || '').trim().toLowerCase();
  if (!u) return null;
  if (ADMIN_USER && u === ADMIN_USER) return { username: ADMIN_USER, name: ADMIN_NAME, role: 'admin', modules: MODULES, active: true, builtin: true };
  return users.find(x => x.username === u) || null;
}
function checkPass(u, pass) {
  if (u.builtin) return !!ADMIN_PASS && safeEq(pass, ADMIN_PASS);
  return u.hash && safeEq(hashPass(pass, u.salt), u.hash);
}
const modulesOf = u => (u.role === 'admin' ? MODULES : (u.modules || []).filter(m => MODULES.includes(m)));
const can = (u, m) => u.role === 'admin' || modulesOf(u).includes(m);
const publicUser = u => ({ username: u.username, name: u.name, role: u.role, modules: modulesOf(u), active: u.active !== false, builtin: !!u.builtin, created: u.created, updated: u.updated, lastLogin: u.lastLogin });

/* ---------- Sesiones ---------- */
const sessions = new Map(); // sid -> { username, exp, saved } · espejo en SQLite
store.sessions.purge();
store.sessions.live().forEach(r => sessions.set(r.sid, { username: r.username, exp: r.exp, saved: r.exp }));
function parseCookies(req) { const o = {}; (req.headers.cookie || '').split(';').forEach(p => { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); }); return o; }
const isHttps = req => req.socket.encrypted || (TRUST_PROXY && String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https');
function setSession(req, res, sid, maxAge) {
  res.setHeader('Set-Cookie', `agis_sid=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(maxAge / 1000)}${isHttps(req) ? '; Secure' : ''}`);
}
function currentUser(req) {
  const sid = parseCookies(req).agis_sid; if (!sid) return null;
  const s = sessions.get(sid); if (!s) return null;
  if (s.exp < Date.now()) { dropSession(sid); return null; }
  const u = findUser(s.username);
  if (!u || u.active === false) { dropSession(sid); return null; }
  s.exp = Date.now() + SESSION_MS; // sesión deslizante
  if (s.exp - (s.saved || 0) > 3600e3) { s.saved = s.exp; store.sessions.save(sid, s.username, s.exp); }
  return u;
}
function addSession(sid, username, exp) { sessions.set(sid, { username, exp, saved: exp }); store.sessions.save(sid, username, exp); }
function dropSession(sid) { sessions.delete(sid); store.sessions.remove(sid); }
const killSessions = username => { for (const [k, s] of sessions) if (s.username === username) sessions.delete(k); store.sessions.removeUser(username); };

/* ---------- Bloqueo por intentos fallidos ---------- */
const fails = new Map(); // ip -> { count, first, lockedUntil }
function clientIp(req) {
  if (TRUST_PROXY && req.headers['x-forwarded-for']) { const parts = String(req.headers['x-forwarded-for']).split(',').map(s => s.trim()).filter(Boolean); if (parts.length) return parts[parts.length - 1]; }
  return req.socket.remoteAddress || 'desconocida';
}
setInterval(() => { const now = Date.now(); for (const [ip, r] of fails) if ((r.lockedUntil || 0) < now && now - r.first > LOCK_MS) fails.delete(ip); for (const [k, s] of sessions) if (s.exp < now) sessions.delete(k); store.sessions.purge(); }, 60e3).unref();

/* ---------- HTTP helpers ---------- */
function headers(req, extra = {}, frameable = false) {
  const h = {
    'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': frameable ? 'SAMEORIGIN' : 'DENY', 'Referrer-Policy': 'same-origin',
    'Content-Security-Policy': `default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; frame-src 'self'; frame-ancestors ${frameable ? "'self'" : "'none'"}; base-uri 'self'; form-action 'self'`,
    ...extra
  };
  if (isHttps(req)) h['Strict-Transport-Security'] = 'max-age=31536000';
  return h;
}
function send(req, res, code, body, type = 'application/json; charset=utf-8', extra = {}) {
  res.writeHead(code, headers(req, { 'Content-Type': type, 'Cache-Control': 'no-store', ...extra }));
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
function readBody(req, limit = MAX_BODY) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(Object.assign(new Error('demasiado grande'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null')); } catch (e) { reject(Object.assign(new Error('JSON inválido'), { code: 400 })); } });
    req.on('error', reject);
  });
}
function sameOrigin(req) {
  const o = req.headers.origin; if (!o) return true;
  try { return new URL(o).host === req.headers.host; } catch (e) { return false; }
}

/* ---------- Filtrado de datos por permisos ---------- */
function dbFor(u) {
  const out = { seeded: db.seeded, schema: db.schema || 1 };
  out.clientes = can(u, 'clientes') ? (db.clientes || []) : (db.clientes || []).map(c => ({ id: c.id, nombre: c.nombre, estatus: c.estatus }));
  if (can(u, 'actividades')) { out.board = db.board || null; out.config = db.config || null; }
  else if (can(u, 'proyectos')) { out.board = db.board || null; out.config = db.config || null; } // solo lectura para calcular avances
  if (can(u, 'presupuesto')) out.presupuestos = db.presupuestos || [];
  else if (can(u, 'proyectos')) out.presupuestos = (db.presupuestos || []).map(({ data, ...r }) => r);
  else if (can(u, 'cobranza') || can(u, 'fiscal')) out.presupuestos = (db.presupuestos || []).map(({ data, ...r }) => ({ ...r, data: data ? { obra: data.obra, rev: data.rev, personaMoral: data.personaMoral } : null }));
  if (can(u, 'proyectos') || u.role === 'admin') out.proyectos = db.proyectos || [];
  if (can(u, 'cobranza') || can(u, 'fiscal')) out.cobranza = db.cobranza || {};
  if (can(u, 'fiscal')) out.movimientos = db.movimientos || [];
  if (can(u, 'cobranza') || can(u, 'fiscal')) out.facturas = db.facturas || [];
  if (can(u, 'correo') || can(u, 'fiscal') || can(u, 'cobranza')) out.proveedores = db.proveedores || [];
  if (can(u, 'reporte')) out.reportes = db.reportes || [];
  else if (can(u, 'actividades') || can(u, 'proyectos')) out.reportes = (db.reportes || []).map(({ data, ...r }) => can(u, 'proyectos')
    ? { ...r, data: { componentes: ((data && data.componentes) || []).map(c => ({ sistema: c.sistema, estado: c.estado, observacion: c.observacion })) } } : r);
  if (['inventario', 'proyectos', 'fiscal', 'produccion'].some(m => can(u, m))) out.inventario = db.inventario || { items: [] };
  out.catalogos = db.catalogos || null;
  out.colPrefs = (db.colPrefs || {})[u.username] || null;
  return out;
}
const PUT_PERM = { clientes: 'clientes', board: 'actividades', config: 'actividades', reportes: 'admin', presupuestos: 'presupuesto', proyectos: 'proyectos', cobranza: 'cobranza', movimientos: 'fiscal', facturas: ['cobranza', 'fiscal'], proveedores: ['correo', 'fiscal', 'cobranza'], inventario: ['inventario', 'proyectos'], catalogos: 'admin', seeded: null, colPrefs: null };

/* ---------- Validación de usuarios ---------- */
function cleanUserInput(b, isNew) {
  const errs = [];
  const out = {};
  if (isNew) {
    out.username = String(b.username || '').trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,32}$/.test(out.username)) errs.push('Usuario: 3 a 32 caracteres (letras, números, punto, guion)');
    else if (findUser(out.username)) errs.push('Ese usuario ya existe');
  }
  out.name = String(b.name || '').trim().slice(0, 80);
  if (!out.name) errs.push('Escribe el nombre');
  out.role = ROLES.includes(b.role) ? b.role : 'colaborador';
  out.modules = Array.isArray(b.modules) ? b.modules.filter(m => MODULES.includes(m)) : [];
  out.active = b.active !== false;
  if (b.password || isNew) {
    if (String(b.password || '').length < 8) errs.push('La contraseña debe tener al menos 8 caracteres');
    else { out.salt = crypto.randomBytes(16).toString('hex'); out.hash = hashPass(b.password, out.salt); }
  }
  return { errs, out };
}

/* ---------- Servidor ---------- */
const server = http.createServer(async (req, res) => {
  try {
    let p;
    try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { return send(req, res, 400, { error: 'URL inválida' }); }
    const method = req.method;

    if (p.startsWith('/api/') || p.startsWith('/uploads/')) {
      if (method !== 'GET' && !sameOrigin(req)) return send(req, res, 403, { error: 'Origen no permitido' });

      if (p === '/api/health') return send(req, res, 200, { ok: true });

      if (p === '/api/login' && method === 'POST') {
        const ip = clientIp(req), now = Date.now();
        let rec = fails.get(ip);
        if (rec && rec.lockedUntil > now) {
          const mins = Math.ceil((rec.lockedUntil - now) / 60000);
          return send(req, res, 429, { error: `Demasiados intentos fallidos. Intenta de nuevo en ${mins} min.`, retryAfter: mins }, undefined, { 'Retry-After': String(mins * 60) });
        }
        const b = await readBody(req, 10 * 1024).catch(() => ({}));
        if (!ADMIN_USER || !ADMIN_PASS) console.warn('⚠ AUTH_USER / AUTH_PASS no están definidos: el administrador principal no puede entrar.');
        const u = findUser(b && b.username);
        if (u && u.active !== false && checkPass(u, (b && b.password) || '')) {
          fails.delete(ip);
          const sid = crypto.randomBytes(32).toString('hex');
          addSession(sid, u.username, now + SESSION_MS);
          setSession(req, res, sid, SESSION_MS);
          if (!u.builtin) { u.lastLogin = new Date().toISOString(); persistUsers(); }
          return send(req, res, 200, publicUser(u));
        }
        if (!rec || now - rec.first > LOCK_MS) rec = { count: 0, first: now, lockedUntil: 0 };
        rec.count++;
        let msg = 'Usuario o contraseña incorrectos.', code = 401;
        if (rec.count >= MAX_FAILS) { rec.lockedUntil = now + LOCK_MS; rec.count = 0; rec.first = now; msg = 'Demasiados intentos fallidos. Acceso bloqueado 15 min.'; code = 429; console.warn(`Bloqueo de IP ${ip} por intentos fallidos`); }
        fails.set(ip, rec);
        await new Promise(r => setTimeout(r, 400));
        return send(req, res, code, { error: msg, remaining: code === 401 ? MAX_FAILS - rec.count : 0 });
      }

      if (p === '/api/logout' && method === 'POST') {
        const sid = parseCookies(req).agis_sid; if (sid) dropSession(sid);
        setSession(req, res, '', 0);
        return send(req, res, 200, { ok: true });
      }

      const me = currentUser(req);
      if (!me) return send(req, res, 401, { error: 'Sesión no iniciada' });

      if (p === '/api/me' && method === 'GET') return send(req, res, 200, publicUser(me));
      if (await prod.handle(req, res, p, method, me, { send, readBody, can })) return;
      if (await mail.handle(req, res, p, method, me, { send, readBody, can, headers })) return;
      if (await docs.handle(req, res, p, method, me, { send, readBody, can, headers })) return;
      if (await receipts.handle(req, res, p, method, me, { send, readBody, can, headers })) return;
      if (await backupMail.handle(req, res, p, method, me, { send, readBody, can, headers })) return;
      if (p === '/api/db' && method === 'GET') return send(req, res, 200, dbFor(me));

      const m = /^\/api\/db\/([a-zA-Z]+)$/.exec(p);
      if (m && method === 'PUT') {
        const key = m[1];
        if (!(key in PUT_PERM)) return send(req, res, 400, { error: 'Colección inválida' });
        const need = PUT_PERM[key];
        if (need === 'admin' ? me.role !== 'admin' : (need && !(Array.isArray(need) ? need.some(x => can(me, x)) : can(me, need)))) return send(req, res, 403, { error: 'Sin permiso para este módulo' });
        // Una pestaña con la versión anterior de los datos no puede sobrescribir datos ya migrados
        if ((db.schema || 1) >= 2 && ['clientes', 'proyectos', 'board', 'reportes', 'presupuestos'].includes(key) && String(req.headers['x-schema'] || '1') !== String(db.schema))
          return send(req, res, 409, { error: 'Los datos se actualizaron a una nueva estructura. Recarga la página.', reload: true });
        const body = await readBody(req);
        if (key === 'colPrefs') { db.colPrefs = db.colPrefs || {}; db.colPrefs[me.username] = body; }
        else db[key] = body;
        persistDb(key);
        return send(req, res, 200, { ok: true });
      }

      /* --- Migración de estructura (solo admin): reemplaza colecciones de una sola vez con respaldo previo --- */
      if (p === '/api/migrate' && method === 'POST') {
        if (me.role !== 'admin') return send(req, res, 403, { error: 'Solo administradores' });
        const b = await readBody(req);
        if (!b || !Array.isArray(b.clientes) || !Array.isArray(b.proyectos) || !(+b.schema >= 2)) return send(req, res, 400, { error: 'Datos de migración incompletos' });
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        const bk = path.join(DATA_DIR, 'backups', `pre-migracion-${stamp}.json`);
        await fs.promises.writeFile(bk, JSON.stringify(db));
        ['clientes', 'proyectos', 'board', 'reportes', 'presupuestos'].forEach(k => { if (b[k] !== undefined) db[k] = b[k]; });
        db.schema = +b.schema; db.migratedAt = new Date().toISOString(); db.migratedBy = me.username;
        persistDb(['clientes', 'proyectos', 'board', 'reportes', 'presupuestos', 'schema', 'migratedAt', 'migratedBy']);
        console.log(`Migración a estructura ${db.schema} por ${me.username} · respaldo: ${bk}`);
        return send(req, res, 200, { ok: true, backup: path.basename(bk) });
      }

      if (p === '/api/upload' && method === 'POST') {
        if (!can(me, 'presupuesto')) return send(req, res, 403, { error: 'Sin permiso' });
        const b = await readBody(req, MAX_IMG * 1.4);
        const mm = /^data:image\/(jpeg|png);base64,([A-Za-z0-9+/=]+)$/.exec((b && b.data) || '');
        if (!mm) return send(req, res, 400, { error: 'Imagen inválida' });
        const buf = Buffer.from(mm[2], 'base64');
        if (buf.length > MAX_IMG) return send(req, res, 413, { error: 'Imagen demasiado grande' });
        const ok = mm[1] === 'png' ? buf.slice(0, 4).toString('hex') === '89504e47' : buf.slice(0, 2).toString('hex') === 'ffd8';
        if (!ok) return send(req, res, 400, { error: 'Formato no reconocido' });
        const name = crypto.randomBytes(16).toString('hex') + (mm[1] === 'png' ? '.png' : '.jpg');
        await fs.promises.writeFile(path.join(UPLOADS, name), buf);
        return send(req, res, 200, { url: 'uploads/' + name });
      }
      const up = /^\/uploads\/([a-f0-9]{32}\.(?:jpg|png))$/.exec(p);
      if (up && method === 'GET') {
        return fs.readFile(path.join(UPLOADS, up[1]), (e, buf) => {
          if (e) return send(req, res, 404, { error: 'No encontrado' });
          res.writeHead(200, headers(req, { 'Content-Type': up[1].endsWith('.png') ? 'image/png' : 'image/jpeg', 'Cache-Control': 'private, max-age=86400' }));
          res.end(buf);
        });
      }

      /* --- Directorio (cualquier usuario con sesión): para elegir a quién notificar --- */
      if (p === '/api/directory' && method === 'GET') {
        const list = [...(ADMIN_USER ? [findUser(ADMIN_USER)] : []), ...users].filter(u => u.active !== false)
          .map(u => ({ username: u.username, name: u.name, role: u.role, modules: modulesOf(u) }));
        return send(req, res, 200, { users: list });
      }

      /* --- Notificaciones --- */
      if (p === '/api/notifications' && method === 'GET') return send(req, res, 200, { items: notifs[me.username] || [] });
      if (p === '/api/notifications' && method === 'POST') {
        const b = await readBody(req, 20 * 1024) || {};
        const to = [...new Set(Array.isArray(b.to) ? b.to.map(x => String(x).toLowerCase()) : [])].slice(0, 50);
        const title = String(b.title || '').trim().slice(0, 160), body = String(b.body || '').trim().slice(0, 400);
        const link = b.link && ['card', 'budget'].includes(b.link.type) ? { type: b.link.type, id: String(b.link.id || '').slice(0, 40) } : null;
        if (!to.length || !title) return send(req, res, 400, { error: 'Faltan destinatarios o título' });
        const now = new Date().toISOString(); let sent = 0;
        to.forEach(u => {
          const t = findUser(u); if (!t || t.active === false) return;
          const list = notifs[t.username] = notifs[t.username] || [];
          list.unshift({ id: crypto.randomBytes(8).toString('hex'), title, body, link, from: me.username, fromName: me.name, created: now });
          if (list.length > 200) list.length = 200;
          sent++;
        });
        await persistNotifs();
        return send(req, res, 200, { ok: true, sent });
      }
      if (p === '/api/notifications' && method === 'DELETE') { notifs[me.username] = []; await persistNotifs(); return send(req, res, 200, { ok: true }); }
      const nm = /^\/api\/notifications\/([a-f0-9]{16})$/.exec(p);
      if (nm && method === 'DELETE') { notifs[me.username] = (notifs[me.username] || []).filter(n => n.id !== nm[1]); await persistNotifs(); return send(req, res, 200, { ok: true }); }

      /* --- Administración de usuarios (solo admin) --- */
      if (p === '/api/users' || p.startsWith('/api/users/')) {
        if (me.role !== 'admin') return send(req, res, 403, { error: 'Solo administradores' });
        if (p === '/api/users' && method === 'GET') {
          const list = [...(ADMIN_USER ? [findUser(ADMIN_USER)] : []), ...users].map(publicUser);
          return send(req, res, 200, { users: list, modules: MODULES });
        }
        if (p === '/api/users' && method === 'POST') {
          const { errs, out } = cleanUserInput(await readBody(req, 20 * 1024) || {}, true);
          if (errs.length) return send(req, res, 400, { error: errs.join('. ') });
          const u = { ...out, created: new Date().toISOString(), createdBy: me.username };
          users.push(u); await persistUsers();
          return send(req, res, 200, publicUser(u));
        }
        const um = /^\/api\/users\/([a-z0-9._-]+)$/.exec(p);
        if (um) {
          const target = findUser(um[1]);
          if (!target) return send(req, res, 404, { error: 'Usuario no encontrado' });
          if (target.builtin) return send(req, res, 400, { error: 'El administrador principal se configura en Easypanel (AUTH_USER / AUTH_PASS)' });
          if (method === 'PUT') {
            const { errs, out } = cleanUserInput(await readBody(req, 20 * 1024) || {}, false);
            if (errs.length) return send(req, res, 400, { error: errs.join('. ') });
            if (target.username === me.username && (out.role !== 'admin' || !out.active)) return send(req, res, 400, { error: 'No puedes quitarte tu propio acceso de administrador' });
            const passChanged = !!out.hash;
            Object.assign(target, out, { updated: new Date().toISOString() });
            await persistUsers();
            if (passChanged || !target.active) killSessions(target.username);
            return send(req, res, 200, publicUser(target));
          }
          if (method === 'DELETE') {
            if (target.username === me.username) return send(req, res, 400, { error: 'No puedes borrar tu propio usuario' });
            users = users.filter(x => x !== target); await persistUsers(); killSessions(target.username);
            if (notifs[target.username]) { delete notifs[target.username]; persistNotifs(); }
            return send(req, res, 200, { ok: true });
          }
        }
      }
      return send(req, res, 404, { error: 'No encontrado' });
    }

    /* ---------- Control de Producción: páginas protegidas por sesión y permiso ---------- */
    const PROD_PAGES = { '/produccion': ['index.html', 'produccion'], '/produccion/': ['index.html', 'produccion'], '/produccion/app.js': ['app.js', 'produccion'],
      '/produccion/pantalla': ['display.html', 'taller'], '/produccion/pantalla.js': ['display.js', 'taller'] };
    if (PROD_PAGES[p]) {
      const [fname, perm] = PROD_PAGES[p];
      const me = currentUser(req);
      if (!me) { res.writeHead(302, headers(req, { Location: '/?next=' + encodeURIComponent(p) })); return res.end(); }
      if (!can(me, perm)) return send(req, res, 403, `<!doctype html><meta charset="utf-8"><body style="font-family:system-ui;padding:40px;color:#1b2d4f"><h2>Sin acceso</h2><p>Tu usuario no tiene el permiso «${perm === 'taller' ? 'Pantalla del taller' : 'Control Producción'}». Pídelo a un administrador.</p>`, 'text/html; charset=utf-8');
      return fs.readFile(path.join(PROD_UI, fname), (e, buf) => {
        if (e) return send(req, res, 404, 'No encontrado', 'text/plain');
        res.writeHead(200, headers(req, { 'Content-Type': MIME[path.extname(fname)], 'Cache-Control': 'no-cache' }, true));
        res.end(buf);
      });
    }

    /* ---------- Archivos estáticos (sin datos sensibles) ---------- */
    if (method !== 'GET' && method !== 'HEAD') return send(req, res, 405, 'Método no permitido', 'text/plain');
    let file = path.normalize(path.join(PUBLIC, p === '/' ? 'index.html' : p));
    if (file !== PUBLIC && !file.startsWith(PUBLIC + path.sep)) return send(req, res, 403, 'Prohibido', 'text/plain');
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { file = path.join(PUBLIC, 'index.html'); try { st = fs.statSync(file); } catch (e) { return send(req, res, 404, 'No encontrado', 'text/plain'); } }
      // Siempre revalidar: tras un deploy el navegador toma la versión nueva de inmediato (304 si no cambió)
      const etag = '"' + st.size.toString(36) + '-' + Math.floor(st.mtimeMs).toString(36) + '"';
      const ext = path.extname(file);
      const cache = /^\.(png|jpg|webp|ico)$/.test(ext) && file.includes(path.sep + 'icons' + path.sep) ? 'public, max-age=86400' : 'no-cache';
      if (req.headers['if-none-match'] === etag) { res.writeHead(304, headers(req, { ETag: etag, 'Cache-Control': cache })); return res.end(); }
      fs.readFile(file, (e2, buf) => {
        if (e2) return send(req, res, 404, 'No encontrado', 'text/plain');
        res.writeHead(200, headers(req, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': cache, ETag: etag }));
        res.end(method === 'HEAD' ? undefined : buf);
      });
    });
  } catch (err) {
    console.error(err);
    if (!res.headersSent) send(req, res, err.code === 413 ? 413 : err.code === 400 ? 400 : 500, { error: err.code ? err.message : 'Error interno' });
  }
});

server.listen(PORT, () => {
  console.log(`TRIDI MX Gestor en http://0.0.0.0:${PORT}  ·  base de datos: ${store.file}`);
  backupDaily();
  if (!ADMIN_USER || !ADMIN_PASS) console.warn('⚠ Define AUTH_USER y AUTH_PASS en las variables de entorno para poder iniciar sesión.');
  else console.log(`Administrador principal: ${ADMIN_USER}  ·  usuarios adicionales: ${users.length}`);
  console.log(mail.status.enabled ? `Correo: ${mail.status.user}` : 'Correo: sin configurar (MAIL_USER / MAIL_PASS)');
});
