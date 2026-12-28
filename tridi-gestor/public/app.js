/* TRIDI MX · Gestor (base: dashboard AGIS) v1 (Home, Clientes, Actividades, Reporte Visita) */
'use strict';

/* ================= Utilidades ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
const MXN = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const MES_L = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const localISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayISO = () => localISO(new Date());
function parseD(v) { if (!v) return null; const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); return m ? new Date(+m[1], m[2] - 1, +m[3]) : new Date(v); }
function fmtDate(v) { const d = parseD(v); return d && !isNaN(d) ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : '—'; }
function fmtShort(v) { const d = parseD(v); return d && !isNaN(d) ? `${pad(d.getDate())} ${MES[d.getMonth()]}` : ''; }
function fmtLong(v) { const d = parseD(v); return d && !isNaN(d) ? `${pad(d.getDate())} ${MES[d.getMonth()]} ${d.getFullYear()}` : ''; }
const initials = s => String(s || '?').replace(/^(ing|arq|lic|sr|sra)\.?\s+/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const debounce = (fn, ms = 300) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const hashColor = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return ['#1b2d4f', '#4f46e5', '#0f8a7a', '#2ec4a5', '#be3a5a', '#2563eb', '#7c3aed', '#c2410c'][h % 8]; };

const I = (p, extra = '') => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}>${p}</svg>`;
const ICON = {
  share: I('<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>'),
  box: I('<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>'),
  users: I('<path d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1"/><circle cx="9.5" cy="7.5" r="3.5"/><path d="M21 19v-1a4 4 0 0 0-3-3.87M15.5 4.13a3.5 3.5 0 0 1 0 6.75"/>'),
  kanban: I('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 7v7M12 7v4M16 7v9"/>'),
  report: I('<path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1z"/><path d="M16 5h1.5A1.5 1.5 0 0 1 19 6.5v13a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-13A1.5 1.5 0 0 1 6.5 5H8"/><path d="m9 13 2 2 4-4M9 18h6"/>'),
  folder: I('<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H9l2 2h8.5A1.5 1.5 0 0 1 21 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/>'),
  pulse: I('<path d="M3 12h4l2.5-6 5 12L17 12h4"/>'),
  search: I('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  cal: I('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  filter: I('<path d="M4 6h16M7 12h10M10 18h4"/>'),
  download: I('<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  x: I('<path d="M6 6l12 12M18 6 6 18"/>'),
  edit: I('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
  trash: I('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>'),
  more: I('<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>'),
  left: I('<path d="M19 12H5m0 0 6-6m-6 6 6 6"/>'),
  right: I('<path d="M5 12h14m0 0-6-6m6 6-6 6"/>'),
  up: I('<path d="m6 15 6-6 6 6"/>'),
  down: I('<path d="m6 9 6 6 6-6"/>'),
  pin: I('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>'),
  building: I('<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18M8 8h3M8 12h3M8 16h3"/>'),
  pdf: I('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
  save: I('<path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8V3M7 21v-7h10v7"/>'),
  reset: I('<path d="M4 4v6h6"/><path d="M20 12a8 8 0 0 0-14.9-4L4 10m16 10v-6h-6m6 2a8 8 0 0 1-14.9 0"/>'),
  copy: I('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'),
  open: I('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  inbox: I('<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>'),
  vdots: I('<circle cx="12" cy="5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="19" r="1.3" fill="currentColor"/>'),
  link: I('<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>'),
  unlink: I('<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1M4 4l16 16"/>'),
  shield: I('<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>'),
  columns: I('<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M9.5 4v16M14.5 4v16"/>'),
  camera: I('<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.5-2h5L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.5"/>'),
  logout: I('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>'),
  swap: I('<path d="M7 7h12m0 0-3-3m3 3-3 3M17 17H5m0 0 3-3m-3 3 3 3"/>'),
  lock: I('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  eye: I('<path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"/><circle cx="12" cy="12" r="3"/>'),
  key: I('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>'),
  home: I('<path d="M4 11 12 4l8 7"/><path d="M6 9.5V19a1 1 0 0 0 1 1h3.5v-5h3v5H17a1 1 0 0 0 1-1V9.5"/>'),
  bell: I('<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9z"/><path d="M10 19a2 2 0 0 0 4 0"/>'),
  wa: I('<path d="M4.5 19.5l1.2-3.6A8 8 0 1 1 8.6 18.6z"/><path d="M9.2 8.6c.3 1.9 2.4 4.4 4.6 5.1l1.1-1.1 1.6.8c-.2 1-.9 1.7-1.9 1.6-3.2-.4-6-3.4-6.3-6.4-.1-1 .6-1.7 1.6-1.9l.8 1.6z"/>'),
  truck: I('<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.7"/><circle cx="17" cy="17.5" r="1.7"/>'),
  wallet: I('<path d="M3 7a2 2 0 0 1 2-2h12v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16" cy="14.5" r="1.2"/>'),
  receipt: I('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
  printer: I('<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 7h8v6H8z"/><path d="M12 13v3M9 18h6"/>'),
  cash: I('<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>'),
  check: I('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  wand: I('<path d="m4 20 10-10M15 4v3M13.5 5.5h3M19 9v2M18 10h2M18 3v1.5M17.25 3.75h1.5"/>')
};

/* ================= Catálogos ================= */
const ESTATUS = [
  { k: 'prospecto', l: 'Prospecto', tab: 'Prospectos' },
  { k: 'curso', l: 'En curso', tab: 'En curso' },
  { k: 'adicionales', l: 'Con adicionales', tab: 'Con Adicionales' },
  { k: 'cerrado', l: 'Cerrado', tab: 'Cerrado' }
];
const ORIGENES = ['Recomendación', 'Cliente recurrente', 'WhatsApp', 'Mercado Libre', 'Tienda en línea (Shopify)', 'Sitio web', 'Redes sociales', 'Expo / evento', 'Otro'];
const SERVICIOS = ['Impresión 3D FDM', 'Impresión 3D resina', 'Grabado láser UV', 'Corte / grabado CO2', 'Impresión DTF UV', 'Artículos promocionales', 'Modelado 3D', 'Escaneo 3D', 'Diseño gráfico', 'Envío'];
const RFC_RE = /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/;
const RFC_GENERICOS = ['XAXX010101000', 'XEXX010101000'];
const REGIMENES = [
  { k: '601', l: 'General de Ley Personas Morales' }, { k: '603', l: 'Personas Morales con Fines no Lucrativos' },
  { k: '605', l: 'Sueldos y Salarios' }, { k: '606', l: 'Arrendamiento' }, { k: '612', l: 'Personas Físicas con Actividades Empresariales y Profesionales' },
  { k: '616', l: 'Sin obligaciones fiscales' }, { k: '621', l: 'Incorporación Fiscal' }, { k: '625', l: 'Plataformas Tecnológicas' },
  { k: '626', l: 'Régimen Simplificado de Confianza (RESICO)' }
];
/* Teléfono con liga a WhatsApp (México: 10 dígitos → +52) */
const waNumber = t => { let d = String(t || '').replace(/\D/g, ''); if (d.length === 10) d = '52' + d; else if (d.length === 12 && d.startsWith('52')) {} else if (d.length === 13 && d.startsWith('521')) d = '52' + d.slice(3); return d.length >= 11 ? d : ''; };
const telLink = t => { if (!t) return '—'; const n = waNumber(t); return n ? `<a class="wa-link" href="https://wa.me/${n}" target="_blank" rel="noopener" title="Enviar WhatsApp" data-nopen>${ICON.wa}${esc(t)}</a>` : esc(t); };
const clientLabel = c => `${c.nombre}${c.rfc ? ' · ' + c.rfc : ''}`;
const svcClass = s => 'c' + (Math.max(0, SERVICIOS.indexOf(s)) % 10);
const TIPOS = [
  { k: 'Diseño / modelado', c: '#2563eb' }, { k: 'Impresión 3D', c: '#1a8f79' }, { k: 'Grabado / corte láser', c: '#f26522' },
  { k: 'DTF UV', c: '#7c3aed' }, { k: 'Post-proceso / armado', c: '#b7791f' }, { k: 'Reunión con cliente', c: '#4f46e5' },
  { k: 'Compra de insumos', c: '#475569' }, { k: 'Entrega', c: '#15803d' }
];
const tipoColor = k => (TIPOS.find(t => t.k === k) || { c: '#94a3b8' }).c;
const PALETTE = [
  { k: 'none', l: 'Sin color', dot: '#cbd5e1', bg: '', bd: '' },
  { k: 'gris', l: 'Gris', dot: '#94a3b8', bg: '#eef1f5', bd: '#dce1e9' },
  { k: 'azul', l: 'Azul', dot: '#2563eb', bg: '#e4edfc', bd: '#c3d5f6' },
  { k: 'turquesa', l: 'Turquesa', dot: '#0f8a7a', bg: '#dff3ef', bd: '#b9e2da' },
  { k: 'verde', l: 'Verde', dot: '#15803d', bg: '#e2f3e8', bd: '#bfe1ca' },
  { k: 'ambar', l: 'Ámbar', dot: '#b7791f', bg: '#fbefd9', bd: '#eed6a8' },
  { k: 'naranja', l: 'Naranja', dot: '#c2410c', bg: '#fde7dc', bd: '#f4c8b1' },
  { k: 'rojo', l: 'Rojo', dot: '#be1e1e', bg: '#fbe2e2', bd: '#efc0c0' },
  { k: 'rosa', l: 'Rosa', dot: '#be3a5a', bg: '#fbe3eb', bd: '#f0c1d0' },
  { k: 'morado', l: 'Morado', dot: '#7c3aed', bg: '#ede5fd', bd: '#d4c5f7' },
  { k: 'marino', l: 'Marino', dot: '#1b2d4f', bg: '#e1e6ee', bd: '#c3cbd8' }
];
const pal = k => PALETTE.find(p => p.k === k) || (k && k[0] === '#' ? (PALETTE.find(p => p.dot.toLowerCase() === k.toLowerCase()) || PALETTE[1]) : PALETTE[0]);
const tintStyle = k => { const p = pal(k); return p.bg ? `--pbg:${p.bg};--pbd:${p.bd}` : ''; };
const COL_DEFAULTS = ['gris', 'azul', 'ambar', 'verde', 'morado', 'turquesa', 'rosa', 'marino'];

/* ================= Sesión / API ================= */
const ALL_MODS = ['clientes', 'proyectos', 'actividades', 'correo', 'presupuesto', 'cobranza', 'fiscal', 'produccion', 'taller', 'inventario', 'monitor'];
const MOD_LABEL = { clientes: 'Clientes', proyectos: 'Proyectos', actividades: 'Actividades', correo: 'Correo', presupuesto: 'Presupuesto', cobranza: 'Cobranza', fiscal: 'Fiscal', produccion: 'Control Producción', taller: 'Pantalla del taller', inventario: 'Inventario', monitor: 'Monitor' };
let ME = null;
const isAdmin = () => !!ME && ME.role === 'admin';
const can = m => !!ME && (ME.role === 'admin' || (ME.modules || []).includes(m));
const ROLE_LABEL = { admin: 'Administrador', colaborador: 'Colaborador' };

/* Solo para la vista previa sin servidor: usuarios en este navegador (sin seguridad real) */
const LocalAuth = {
  key: 'agis-local-users', skey: 'agis-local-session',
  admin: { username: 'admin', name: 'Administrador', role: 'admin', active: true, builtin: true },
  all() { try { const l = JSON.parse(localStorage.getItem(this.key) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return this._mem || []; } },
  saveAll(l) { this._mem = l; try { localStorage.setItem(this.key, JSON.stringify(l)); } catch (e) {} },
  find(u) { u = String(u || '').trim().toLowerCase(); return u === 'admin' ? this.admin : this.all().find(x => x.username === u); },
  pub(u) { const { pass, ...r } = u; return { ...r, modules: u.role === 'admin' ? ALL_MODS : (u.modules || []) }; },
  current() { let s = null; try { s = localStorage.getItem(this.skey); } catch (e) {} if (s === null) s = 'admin'; const u = s && this.find(s); return u && u.active !== false ? this.pub(u) : null; },
  async login(u, p) {
    const x = this.find(u);
    if (!x || x.active === false || (x.builtin ? p !== 'admin' : x.pass !== p)) throw Object.assign(new Error('Usuario o contraseña incorrectos.'), { status: 401 });
    try { localStorage.setItem(this.skey, x.username); } catch (e) {}
    return this.pub(x);
  },
  async logout() { try { localStorage.setItem(this.skey, ''); } catch (e) {} },
  async list() { return { users: [this.admin, ...this.all()].map(u => this.pub(u)), modules: ALL_MODS }; },
  validate(b, isNew) {
    if (isNew && !/^[a-z0-9._-]{3,32}$/.test(b.username || '')) throw new Error('Usuario: 3 a 32 caracteres (letras, números, punto, guion)');
    if (isNew && this.find(b.username)) throw new Error('Ese usuario ya existe');
    if (!String(b.name || '').trim()) throw new Error('Escribe el nombre');
    if ((isNew || b.password) && String(b.password || '').length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres');
  },
  async create(b) { b.username = String(b.username || '').trim().toLowerCase(); this.validate(b, true); const l = this.all(); const u = { username: b.username, name: b.name.trim(), role: b.role, modules: b.modules, active: b.active !== false, pass: b.password, created: new Date().toISOString() }; l.push(u); this.saveAll(l); return this.pub(u); },
  async update(name, b) { this.validate(b, false); const l = this.all(); const u = l.find(x => x.username === name); if (!u) throw new Error('Usuario no encontrado'); Object.assign(u, { name: b.name.trim(), role: b.role, modules: b.modules, active: b.active !== false, updated: new Date().toISOString() }); if (b.password) u.pass = b.password; this.saveAll(l); return this.pub(u); },
  async remove(name) { if (ME && name === ME.username) throw new Error('No puedes borrar tu propio usuario'); this.saveAll(this.all().filter(x => x.username !== name)); }
};

const Api = {
  mode: 'local',
  async req(method, url, body) {
    const opt = { method, credentials: 'same-origin', cache: 'no-store', headers: { 'X-Schema': String((Store.data && Store.data.schema) || 1) } };
    if (body !== undefined) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
    const r = await fetch(url, opt);
    const data = (r.headers.get('content-type') || '').includes('json') ? await r.json().catch(() => null) : null;
    if (r.status === 401 && url !== 'api/login') sessionExpired();
    if (r.status === 409 && data && data.reload) { toast('La información se actualizó a una nueva estructura. Recargando…', true); setTimeout(() => location.reload(), 1800); }
    if (!r.ok) throw Object.assign(new Error((data && data.error) || `Error ${r.status}`), { status: r.status, data });
    return data;
  },
  async detect() {
    try {
      const r = await fetch('api/me', { credentials: 'same-origin', cache: 'no-store' });
      if (!(r.headers.get('content-type') || '').includes('json')) throw 0;
      this.mode = 'api';
      return r.ok ? await r.json() : null;
    } catch (e) { this.mode = 'local'; return LocalAuth.current(); }
  },
  login(u, p) { return this.mode === 'api' ? this.req('POST', 'api/login', { username: u, password: p }) : LocalAuth.login(u, p); },
  logout() { return this.mode === 'api' ? this.req('POST', 'api/logout', {}).catch(() => {}) : LocalAuth.logout(); },
  users: {
    list: () => Api.mode === 'api' ? Api.req('GET', 'api/users') : LocalAuth.list(),
    create: b => Api.mode === 'api' ? Api.req('POST', 'api/users', b) : LocalAuth.create(b),
    update: (n, b) => Api.mode === 'api' ? Api.req('PUT', 'api/users/' + encodeURIComponent(n), b) : LocalAuth.update(n, b),
    remove: n => Api.mode === 'api' ? Api.req('DELETE', 'api/users/' + encodeURIComponent(n)) : LocalAuth.remove(n)
  },
  async upload(dataURL) { if (this.mode !== 'api') return dataURL; return (await this.req('POST', 'api/upload', { data: dataURL })).url; }
};
/* Notificaciones en modo vista previa (este navegador) */
const LocalNotif = {
  key: 'agis-local-notifs',
  all() { try { return JSON.parse(localStorage.getItem(this.key) || '{}') || {}; } catch (e) { return this._m || {}; } },
  save(o) { this._m = o; try { localStorage.setItem(this.key, JSON.stringify(o)); } catch (e) {} },
  list() { return { items: this.all()[ME.username] || [] }; },
  send(b) { const o = this.all(), now = new Date().toISOString(); b.to.forEach(u => { (o[u] = o[u] || []).unshift({ id: uid().padEnd(16, '0').slice(0, 16), title: b.title, body: b.body, link: b.link, from: ME.username, fromName: ME.name, created: now }); }); this.save(o); return { ok: true, sent: b.to.length }; },
  remove(id) { const o = this.all(); o[ME.username] = (o[ME.username] || []).filter(n => n.id !== id); this.save(o); },
  clear() { const o = this.all(); o[ME.username] = []; this.save(o); }
};
Api.notif = {
  list: () => Api.mode === 'api' ? Api.req('GET', 'api/notifications') : Promise.resolve(LocalNotif.list()),
  send: b => Api.mode === 'api' ? Api.req('POST', 'api/notifications', b) : Promise.resolve(LocalNotif.send(b)),
  remove: id => Api.mode === 'api' ? Api.req('DELETE', 'api/notifications/' + id) : Promise.resolve(LocalNotif.remove(id)),
  clear: () => Api.mode === 'api' ? Api.req('DELETE', 'api/notifications') : Promise.resolve(LocalNotif.clear())
};
Api.directory = async () => {
  if (Api.mode === 'api') return (await Api.req('GET', 'api/directory')).users;
  return (await LocalAuth.list()).users.filter(u => u.active !== false);
};
let expiredShown = false;
function sessionExpired() {
  if (!ME || expiredShown) return;
  expiredShown = true; ME = null; stopNotifs();
  modalStack.slice().forEach(c => c());
  showLogin('Tu sesión terminó. Vuelve a iniciar sesión.');
}

/* ================= Almacenamiento ================= */
const Store = {
  mode: 'memory',
  data: { clientes: [], board: null, reportes: [], config: null },
  async init() {
    this.data = { clientes: [], board: null, reportes: [], presupuestos: [], config: null, colPrefs: null };
    if (Api.mode === 'api') {
      Object.assign(this.data, await Api.req('GET', 'api/db'));
      this.mode = 'api';
    } else {
      try { const s = localStorage.getItem('agis-db'); if (s) Object.assign(this.data, JSON.parse(s)); this.mode = 'local'; }
      catch (_) { this.mode = 'memory'; }
    }
    if (!this.data.config) this.data.config = { equipo: [] };
    if (!Array.isArray(this.data.clientes)) this.data.clientes = [];
    if (!Array.isArray(this.data.reportes)) this.data.reportes = [];
    if (!Array.isArray(this.data.presupuestos)) this.data.presupuestos = [];
    if (!Array.isArray(this.data.proyectos)) this.data.proyectos = [];
    if (!this.data.cobranza || typeof this.data.cobranza !== 'object') this.data.cobranza = {};
    if (!Array.isArray(this.data.movimientos)) this.data.movimientos = [];
    if (!Array.isArray(this.data.proveedores)) this.data.proveedores = [];
    if (!Array.isArray(this.data.facturas)) this.data.facturas = [];
    if (!this.data.catalogos) this.data.catalogos = { secciones: [...SECCIONES_DEF], unidades: [...UNIDADES_DEF] };
    if (!this.data.board) { this.data.board = seedBoard(); if (can('actividades')) this.save('board'); }
    if (!this.data.seeded && !this.data.clientes.length && can('clientes')) {
      this.data.clientes = seedClientes(); this.data.seeded = true; this.save('seeded');
      if (isAdmin()) { // instalación nueva: se crea directamente con la estructura Clientes + Proyectos
        const plan = planMigration(this.data);
        try { await applyMigration(plan, true); } catch (e) { this.save('clientes'); }
      } else this.save('clientes');
    }
    const b = $('#syncBadge');
    b.className = 'sync ' + this.mode;
    b.textContent = this.mode === 'api' ? 'Servidor' : this.mode === 'local' ? 'Vista previa' : 'Sin guardar';
    b.title = this.mode === 'api' ? 'Datos guardados en el servidor' : this.mode === 'local' ? 'Datos guardados solo en este navegador' : 'Los datos se pierden al cerrar';
  },
  async reload() {
    if (this.mode !== 'api') return;
    const fresh = await Api.req('GET', 'api/db');
    ['clientes', 'board', 'reportes', 'presupuestos', 'proyectos', 'config', 'catalogos', 'cobranza', 'movimientos', 'proveedores', 'facturas', 'inventario'].forEach(k => { if (fresh[k] !== undefined && fresh[k] !== null) this.data[k] = fresh[k]; });
  },
  save(key) {
    const need = { clientes: 'clientes', board: 'actividades', config: 'actividades', reportes: 'reporte', presupuestos: 'presupuesto', proyectos: 'proyectos', cobranza: 'cobranza', movimientos: 'fiscal', facturas: ['cobranza', 'fiscal'], proveedores: ['correo', 'fiscal', 'cobranza'], inventario: ['inventario', 'proyectos'] }[key];
    if (need && !(Array.isArray(need) ? need.some(x => can(x)) : can(need))) return;
    if (key === 'catalogos' && !isAdmin()) return;
    if (this.mode === 'api') {
      Api.req('PUT', 'api/db/' + key, this.data[key]).catch(e => { if (e.status !== 401) toast(e.status === 403 ? 'Sin permiso para guardar en este módulo' : 'No se pudo guardar en el servidor', true); });
    } else if (this.mode === 'local') {
      try { localStorage.setItem('agis-db', JSON.stringify(this.data)); } catch (e) { toast('Almacenamiento local lleno', true); }
    }
  },
  saveAll() { ['clientes', 'board', 'reportes', 'config', 'seeded', 'colPrefs'].forEach(k => this.save(k)); }
};

function seedBoard() {
  return {
    columns: [
      { id: uid(), name: 'Por hacer', color: 'gris', cards: [] },
      { id: uid(), name: 'En producción', color: 'azul', cards: [] },
      { id: uid(), name: 'Listo para entrega', color: 'ambar', cards: [] },
      { id: uid(), name: 'Entregado', color: 'verde', done: true, cards: [] }
    ]
  };
}
function seedClientes() {
  const names = [
    ['Residencia Bosques de las Lomas', 'curso', 'Arquitecto / Diseñador', ['Automatización', 'Iluminación', 'Audio multizona'], 185000],
    ['Departamento Polanco 4B', 'adicionales', 'Recomendación', ['CCTV', 'Control de acceso', 'Redes / WiFi'], 42500],
    ['Casa Interlomas', 'prospecto', 'Cliente recurrente', ['Home Theater'], 0],
    ['Hotel TRU Aeropuerto by Hilton', 'cerrado', 'Constructora', ['Telefonía IP', 'Redes / WiFi'], 0],
    ['Residencia Lomas de Chapultepec', 'curso', 'Desarrollador', ['Automatización', 'Cortinas motorizadas', 'Alarmas'], 96800],
    ['Penthouse Santa Fe', 'prospecto', 'Recomendación', ['Audio multizona', 'Iluminación'], 0],
    ['Oficinas Corporativo Reforma', 'adicionales', 'Sitio web', ['CCTV', 'Detección de incendio', 'Control de acceso'], 73200],
    ['Casa Tecamachalco', 'curso', 'Arquitecto / Diseñador', ['Automatización', 'Home Theater', 'Eléctrico'], 251000]
  ];
  const base = new Date();
  return names.map(([n, e, o, s, saldo], i) => {
    const c = new Date(base); c.setDate(c.getDate() - (i * 9 + 3));
    const m = new Date(c); m.setDate(m.getDate() + Math.min(i * 3 + 1, i * 9 + 2));
    const id = `${pad(c.getDate())}${pad(c.getMonth() + 1)}${String(c.getFullYear()).slice(-2)}-01`;
    const ct = [['Rafael Abiad', '55 1234 5678'], ['Moisés Cohen', '55 2345 6789'], ['Rafael Abiad', '55 1234 5678'], ['', ''], ['Sara Mizrahi', '55 3456 7890'], ['Moisés Cohen', '55 2345 6789'], ['', ''], ['Daniel Btesh', '55 4567 8901']][i];
    return { id, nombre: n, estatus: e, origen: o, servicios: s, saldo, telefono: ct[1], email: '', contacto: ct[0], direccion: '', notas: '', creado: c.toISOString(), modificado: m.toISOString(), demo: true };
  });
}

/* ================= UI genérica ================= */
function toast(msg, err) {
  const t = document.createElement('div'); t.className = 'toast' + (err ? ' err' : ''); t.textContent = msg;
  $('#toasts').appendChild(t); setTimeout(() => t.remove(), 2800);
}
const modalStack = [];
function openModal({ title, body, foot = '', size = '', onMount, onClose }) {
  const ov = document.createElement('div'); ov.className = 'modal-ov';
  ov.innerHTML = `<div class="modal ${size}" role="dialog" aria-modal="true"><div class="mh"><h3>${esc(title)}</h3><button class="icon-btn" data-x aria-label="Cerrar">${ICON.x}</button></div><div class="mb">${body}</div><div class="mf">${foot}</div></div>`;
  document.body.appendChild(ov);
  requestAnimationFrame(() => ov.classList.add('in'));
  let closed = false;
  const close = () => { if (closed) return; closed = true; if (onClose) onClose(); ov.classList.remove('in'); modalStack.splice(modalStack.indexOf(close), 1); setTimeout(() => ov.remove(), 180); };
  modalStack.push(close);
  ov.addEventListener('pointerdown', e => { ov._down = e.target === ov; });
  ov.addEventListener('click', e => { if ((e.target === ov && ov._down) || e.target.closest('[data-x]')) close(); });
  const m = ov.querySelector('.modal');
  if (onMount) onMount(m, close);
  setTimeout(() => { const f = m.querySelector('[autofocus]'); if (f && matchMedia('(hover:hover)').matches) f.focus(); }, 60);
  return close;
}
function confirmDialog(title, msg, ok = 'Eliminar', danger = true) {
  return new Promise(res => {
    let val = false;
    openModal({
      title, size: 'narrow', body: `<p>${msg}</p>`,
      foot: `<button class="btn" data-x>Cancelar</button><button class="btn ${danger ? 'danger solid' : 'primary'}" data-ok>${esc(ok)}</button>`,
      onClose: () => res(val),
      onMount(m, close) { m.querySelector('[data-ok]').onclick = () => { val = true; close(); }; }
    });
  });
}
function promptDialog(title, label, value = '') {
  return new Promise(res => {
    let val = null;
    openModal({
      title, size: 'narrow', onClose: () => res(val),
      body: `<div class="field"><label>${esc(label)}</label><input class="input" id="pv" value="${esc(value)}" autofocus></div>`,
      foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-ok>Guardar</button>`,
      onMount(m, close) {
        const inp = m.querySelector('#pv');
        const ok = () => { const v = inp.value.trim(); if (!v) { inp.classList.add('invalid'); return; } val = v; close(); };
        m.querySelector('[data-ok]').onclick = ok;
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
      }
    });
  });
}
let popClose = null;
function popMenu(anchor, items) {
  if (popClose) popClose();
  const m = document.createElement('div'); m.className = 'popmenu';
  items.forEach(it => {
    if (it === '-') { m.appendChild(document.createElement('hr')); return; }
    if (it.header) { const h = document.createElement('div'); h.className = 'pm-head'; h.innerHTML = it.header; m.appendChild(h); return; }
    const b = document.createElement('button');
    b.innerHTML = (it.icon ? ICON[it.icon] : '') + esc(it.label);
    if (it.danger) b.className = 'danger';
    if (it.disabled) b.disabled = true, b.style.opacity = .45;
    b.onclick = e => { e.stopPropagation(); close(); it.run(); };
    m.appendChild(b);
  });
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  let left = Math.min(r.right - m.offsetWidth, innerWidth - m.offsetWidth - 8); left = Math.max(8, left);
  let top = r.bottom + 6; if (top + m.offsetHeight > innerHeight - 8) top = Math.max(8, r.top - m.offsetHeight - 6);
  m.style.left = left + 'px'; m.style.top = top + 'px';
  const out = e => { if (!m.contains(e.target)) close(); };
  function close() { m.remove(); document.removeEventListener('pointerdown', out, true); popClose = null; }
  setTimeout(() => document.addEventListener('pointerdown', out, true), 0);
  popClose = close;
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (popClose) popClose(); else if (modalStack.length) modalStack[modalStack.length - 1](); }
});
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
/* En iPhone/iPad las descargas sacan al usuario de la app (pantalla negra al volver): se abren en el visor interno con Compartir/Guardar */
function savePDF(doc, name) { if (IS_IOS) return fileViewer(doc.output('blob'), name); doc.save(name); }
function download(filename, blob) {
  if (IS_IOS && typeof fileViewer === 'function') return fileViewer(blob, filename);
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}

/* ================= Shell / Home ================= */
const MODULES = [
  { k: 'clientes', t: 'Clientes', s: 'Cartera y saldos', icon: 'users', hue: 'h-indigo', render: renderClientes },
  { k: 'actividades', t: 'Actividades', s: 'Equipo en campo', icon: 'kanban', hue: 'h-teal', render: renderActividades },
  { k: 'correo', t: 'Correo', s: 'Bandeja por cliente', icon: 'inbox', hue: 'h-indigo', render: renderCorreo },
  { k: 'presupuesto', t: 'Presupuesto', s: 'Propuestas comerciales', icon: 'cash', hue: 'h-green', render: renderPresupuesto },
  { k: 'proyectos', t: 'Proyectos', s: 'Avance y seguimiento', icon: 'folder', hue: 'h-slate', render: renderProyectos },
  { k: 'cobranza', t: 'Cobranza', s: 'Pagos, anticipos y saldos', icon: 'wallet', hue: 'h-amber', render: renderCobranza },
  { k: 'fiscal', t: 'Fiscal', s: 'IVA, retenciones e ISR RESICO', icon: 'receipt', hue: 'h-indigo', render: renderFiscal },
  { k: 'produccion', t: 'Control Producción', s: 'Ocupación de impresoras', icon: 'printer', hue: 'h-teal', render: renderProduccion },
  { k: 'taller', t: 'Pantalla del taller', s: 'Vista TV', icon: 'eye', hue: 'h-slate', render: renderTaller },
  { k: 'inventario', t: 'Inventario', s: 'Insumos y existencias', icon: 'box', hue: 'h-amber', render: renderInventario },
  { k: 'monitor', t: 'Monitor', s: 'Tiempo real', icon: 'pulse', hue: 'h-rose', adminOnly: true, render: renderMonitor },
  { k: 'usuarios', t: 'Usuarios', s: 'Accesos y perfiles', icon: 'shield', hue: 'h-navy', adminOnly: true, render: renderUsuarios }
];
const allowed = m => m.adminOnly ? isAdmin() : can(m.k);
let current = null;
/* ---------- Barra lateral ---------- */
const NAV_GROUPS = [
  { t: null, items: ['__home'] },
  { t: 'Operación', items: ['clientes', 'proyectos', 'actividades', 'correo'] },
  { t: 'Finanzas', items: ['presupuesto', 'cobranza', 'fiscal'] },
  { t: 'Taller', items: ['produccion', 'taller', 'inventario'] },
  { t: 'Administración', items: ['monitor', 'usuarios'] }
];
const isMobile = () => matchMedia('(max-width: 760px)').matches;
function buildBand() { // nombre conservado: construye la barra lateral
  const item = k => {
    if (k === '__home') return `<button class="sb-item" data-mod="__home" data-tip="Inicio"><span class="sb-ico">${ICON.home}</span><span class="sb-lbl">Inicio</span></button>`;
    const m = MODULES.find(x => x.k === k);
    return m && allowed(m) ? `<button class="sb-item" data-mod="${m.k}" data-tip="${esc(m.t)}"><span class="sb-ico">${ICON[m.icon]}</span><span class="sb-lbl">${esc(m.t)}</span></button>` : '';
  };
  $('#sbNav').innerHTML = NAV_GROUPS.map(g => {
    const html = g.items.map(item).join('');
    return html ? `<div class="sb-group">${g.t ? `<div class="sb-gt"><span>${esc(g.t)}</span></div>` : ''}${html}</div>` : '';
  }).join('');
  markActive(); cobBadge(); budBadge(); prospBadge(); if (can('inventario')) loadUsage().then(invBadge);
  if (can('correo')) fetch('/api/mail/groups', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).then(g => { if (g) mailBadge(g.unread); }).catch(() => {});
  if (window._sbBound) return; window._sbBound = true;
  $('#sbNav').addEventListener('click', e => {
    const b = e.target.closest('.sb-item'); if (!b) return;
    const k = b.dataset.mod;
    if (k === 'proyectos') PS.view = 'list';
    closeDrawer();
    go(k === '__home' ? null : k);
  });
  $('#sbToggle').onclick = () => { if (isMobile()) closeDrawer(); else setCollapsed(!document.body.classList.contains('sb-collapsed')); };
  $('#sbScrim').onclick = closeDrawer;
  $('#sbLogo').onclick = e => { e.preventDefault(); closeDrawer(); go(null); };
}
function markActive() { $$('.sb-item[data-mod]').forEach(b => b.classList.toggle('active', b.dataset.mod === (current || '__home'))); }
function setCollapsed(v) {
  document.body.classList.toggle('sb-collapsed', v);
  const t = $('#sbToggle'); t.setAttribute('aria-label', v ? 'Expandir menú' : 'Contraer menú'); t.querySelector('.sb-lbl').textContent = v ? 'Expandir menú' : 'Contraer menú';
  try { localStorage.setItem('agis-sb-collapsed', v ? '1' : '0'); } catch (e) {}
}
function openDrawer() { document.body.classList.add('sb-open'); }
function closeDrawer() { document.body.classList.remove('sb-open'); }
function toggleSidebar() { if (isMobile()) document.body.classList.toggle('sb-open'); else setCollapsed(!document.body.classList.contains('sb-collapsed')); }
function setBand() {}      // compatibilidad: la cinta superior se reemplazó por la barra lateral
function setMenuMode() {}
function go(k, opts = {}) {
  if (!ME) return;
  if (current === 'presupuesto' && k !== 'presupuesto' && !opts.force && budgetDirty()) return guardBudget(() => go(k, { ...opts, force: true }));
  if (k === 'presupuesto' && current !== 'presupuesto' && !opts.keepBudget) { PB = newBudget(); snapBudget(); }
  let m = MODULES.find(x => x.k === k && !x.soon);
  if (m && !allowed(m)) { toast('No tienes acceso a ese módulo', true); m = null; }
  if (!m || m.k !== 'monitor') { document.body.classList.remove('tv'); clearInterval(monTimer); }
  $('#stage').classList.toggle('wide', !!m && m.k === 'actividades');
  $('#stage').classList.toggle('xwide', !!m && ['monitor', 'produccion', 'correo', 'fiscal'].includes(m.k));
  if (m && m.k === 'proyectos' && current !== 'proyectos' && !opts.keepView) { /* conserva la vista */ }
  if (popClose) popClose();
  if (!m) {
    current = null; markActive();
    $('#crumb').textContent = '';
    renderLanding($('#stage'));
    if (location.hash) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
    return;
  }
  current = k; markActive();
  $('#crumb').textContent = m.t;
  m.render($('#stage'));
  if (location.hash.slice(1) !== k) { try { history.replaceState(null, '', '#' + k); } catch (e) { location.hash = k; } }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ================= LANDING · Búsqueda global ================= */
function migrateData() {
  let changed = false;
  let pchanged = false;
  (Store.data.proyectos || []).forEach(p => {
    if (!Array.isArray(p.servicios)) return;
    p.sistemas = p.sistemas || [];
    p.servicios.forEach(sv => { if (!p.sistemas.some(x => normKey(x.nombre) === normKey(sv))) p.sistemas.push({ id: uid(), nombre: sv, avanceManual: null }); });
    delete p.servicios; pchanged = true;
  });
  if (pchanged && can('proyectos')) Store.save('proyectos');
  Store.data.board.columns.forEach(c => {
    if (c.color && c.color[0] === '#') { c.color = pal(c.color).k; changed = true; }
    c.cards.forEach(k => { if (!Array.isArray(k.reportIds)) { k.reportIds = k.reporteId ? [k.reporteId] : []; delete k.reporteId; } });
  });
  if (changed) Store.save('board');
}
function searchIndex(q) {
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const hit = hay => { const h = norm(hay); return terms.every(t => h.includes(t)); };
  const out = [];
  if (can('clientes')) Store.data.clientes.forEach(c => {
    if (isSchema2()) {
      const ps = projectsOf(c.id), sal = saldoOf(c.id);
      if (hit([c.nombre, c.id, c.rfc, c.razonSocial, c.email, c.telefono, ps.map(p => p.nombre).join(' ')].join(' ')))
        out.push({ type: 'cliente', id: c.id, title: c.nombre, sub: `${c.rfc ? c.rfc + " · " : ""}${ps.length} proyecto${ps.length === 1 ? '' : 's'}${sal > 0 ? ' · Saldo ' + fmtSaldo(clientSaldo(c.id)) : ''}${c.porCompletar ? ' · Por completar' : ''}` });
    } else if (hit([c.nombre, c.id, c.contacto, c.origen, c.email, c.telefono, c.direccion, (c.servicios || []).join(' ')].join(' ')))
      out.push({ type: 'cliente', id: c.id, title: c.nombre, sub: `${c.id} · ${ESTATUS.find(s => s.k === c.estatus)?.l || ''}${+c.saldo > 0 ? ' · Saldo ' + MXN.format(c.saldo) : ''}` });
  });
  if (can('actividades')) Store.data.board.columns.forEach(col => col.cards.forEach(k => {
    const cn = clientName(k.clienteId) || k.clienteTxt;
    if (hit([k.title, cn, k.tipo, (k.responsables || []).join(' '), k.direccion, k.notas, col.name].join(' ')))
      out.push({ type: 'actividad', id: k.id, title: k.title, sub: [col.name, k.tipo, cn, k.fecha ? fmtDate(k.fecha) : ''].filter(Boolean).join(' · ') });
  }));
  if (can('proyectos')) Store.data.proyectos.forEach(p => {
    if (hit([p.nombre, p.codigo, p.clienteNombre, p.obra, p.direccion, p.origen, (p.sistemas || []).map(x => x.nombre).join(' ')].join(' ')))
      out.push({ type: 'proyecto', id: p.id, title: p.nombre, sub: `${p.codigo} · ${p.clienteNombre || ''} · ${projProgress(p).value}% · ${(PEST.find(x => x.k === p.estatus) || {}).l || ''}` });
  });
  if (can('presupuesto')) Store.data.presupuestos.forEach(b => {
    if (hit([b.folio, b.clienteNombre, b.titulo, b.data && b.data.obra].join(' ')))
      out.push({ type: 'presupuesto', id: b.id, title: `${b.folio || 'Sin folio'} — ${b.titulo || ''}`, sub: `${fmtDate(b.fecha)} · ${b.clienteNombre || ''} · $${AGIS_money(b.total)} ${b.moneda || ''}` });
  });
  if (false) Store.data.reportes.forEach(r => {
    if (hit([r.folio, r.codigo, r.asunto, r.tipo, r.data?.descripcion].join(' ')))
      out.push({ type: 'reporte', id: r.id, title: `${r.folio || 'Sin folio'} — ${r.asunto || r.tipo}`, sub: `${fmtDate(r.fecha)} · ${r.codigo || ''}` });
  });
  return out;
}
const G_META = {
  cliente: { label: 'Clientes', icon: 'users', bg: '#eef0ff', fg: '#4f46e5' },
  actividad: { label: 'Actividades', icon: 'kanban', bg: '#e9faf6', fg: '#0f8a7a' },
  reporte: { label: 'Reportes de visita', icon: 'pdf', bg: '#fde8eb', fg: '#c0001a' },
  presupuesto: { label: 'Presupuestos', icon: 'cash', bg: '#e9f7ef', fg: '#15803d' },
  proyecto: { label: 'Proyectos', icon: 'folder', bg: '#eef1f6', fg: '#1b2d4f' }
};
function renderLanding(stage) {
  stage.innerHTML = `
  <section class="landing">
    <img class="landing-mark" alt="TRIDI MX" src="${window.AGIS_LOGOS ? (AGIS_LOGOS.full || AGIS_LOGOS.mark) : ''}">
    ${(() => { if (!can('cobranza')) return ''; const v = cobOverdue(); if (!v.length) return ''; const tot = v.reduce((a, s) => a + s.saldo, 0); return `<button class="land-alert" data-golate>${ICON.wallet}<span><b>${v.length} cuenta${v.length > 1 ? 's' : ''} vencida${v.length > 1 ? 's' : ''}</b> · $${AGIS_money(tot)} por cobrar</span>${ICON.right}</button>`; })()}
    <div class="gsearch-wrap" id="gWrap">
      <div class="gsearch">${ICON.search}
        <input id="gInput" type="search" placeholder="¿Qué estás buscando?" autocomplete="off" aria-label="Buscar">
        <button class="icon-btn clr" id="gClear" aria-label="Limpiar">${ICON.x}</button><kbd>/</kbd>
      </div>
      <div class="gresults" id="gRes" role="listbox"></div>
    </div>
  </section>`;
  const la = stage.querySelector('[data-golate]'); if (la) la.onclick = () => { CB.tab = 'vencidas'; go('cobranza'); };
  const inp = $('#gInput'), wrap = $('#gWrap'), res = $('#gRes');
  let items = [], sel = -1;
  const hl = (t, q) => { let h = esc(t); q.trim().split(/\s+/).filter(x => x.length > 1).forEach(w => { const re = new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'); h = h.replace(re, '<mark>$1</mark>'); }); return h; };
  function draw() {
    const q = inp.value;
    wrap.classList.toggle('has', !!q);
    if (!q.trim()) { wrap.classList.remove('open'); items = []; return; }
    items = searchIndex(q).slice(0, 30); sel = items.length ? 0 : -1;
    let html = '', last = '';
    items.forEach((it, i) => {
      const m = G_META[it.type];
      if (it.type !== last) { html += `<div class="ggroup">${m.label}</div>`; last = it.type; }
      html += `<button class="gitem ${i === sel ? 'on' : ''}" data-i="${i}"><span class="gi" style="background:${m.bg};color:${m.fg}">${ICON[m.icon]}</span><span class="gt"><b>${hl(it.title, q)}</b><small>${esc(it.sub)}</small></span></button>`;
    });
    res.innerHTML = html || `<div class="gempty">Sin coincidencias para “${esc(q)}”.</div>`;
    wrap.classList.add('open');
  }
  function mark() { $$('.gitem', res).forEach((b, i) => b.classList.toggle('on', i === sel)); $$('.gitem', res)[sel]?.scrollIntoView({ block: 'nearest' }); }
  inp.addEventListener('input', draw);
  inp.addEventListener('focus', () => { if (inp.value.trim()) draw(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); sel = (sel + 1) % items.length; mark(); }
    else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); sel = (sel - 1 + items.length) % items.length; mark(); }
    else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); openResult(items[sel]); }
    else if (e.key === 'Escape') { if (inp.value) { inp.value = ''; draw(); e.stopPropagation(); } else inp.blur(); }
  });
  res.addEventListener('click', e => { const b = e.target.closest('.gitem'); if (b) openResult(items[+b.dataset.i]); });
  $('#gClear').onclick = () => { inp.value = ''; draw(); inp.focus(); };
  document.addEventListener('pointerdown', function out(e) { if (!document.body.contains(wrap)) { document.removeEventListener('pointerdown', out); return; } if (!wrap.contains(e.target)) wrap.classList.remove('open'); });
  if (matchMedia('(hover:hover)').matches) setTimeout(() => inp.focus(), 50);
}
function openResult(it) {
  if (!it) return;
  if (current === 'presupuesto' && budgetDirty() && it.type !== 'presupuesto') return guardBudget(() => openResult(it));
  if (it.type === 'cliente') { go('clientes'); const c = Store.data.clientes.find(x => x.id === it.id); if (c) (isSchema2() ? clientForm2 : clientForm)(c); }
  else if (it.type === 'actividad') { go('actividades'); const { col, card } = findCard(it.id); if (card) cardForm(card, col.id); }
  else if (it.type === 'reporte') openReport(it.id);
  else if (it.type === 'presupuesto') openBudget(it.id);
  else if (it.type === 'proyecto') openProject(it.id);
}

/* ================= ESTRUCTURA v2: Clientes (personas) + Proyectos ================= */
const isSchema2 = () => ((Store.data && Store.data.schema) || 1) >= 2;
const projectsOf = cid => Store.data.proyectos.filter(p => p.clienteId === cid);
/* Saldo pendiente = suma de los presupuestos vinculados a los proyectos (separado por moneda) */
/* Estado de cobro del proyecto: presupuestos (Cobranza o facturas ligadas) + facturas emitidas sueltas + facturas importadas en el proyecto sin registrar */
function projCobro(p) {
  const items = [], facs = Store.data.facturas || [];
  const buds = projBudgets(p);
  const budIds = new Set(buds.map(b => b.id));
  buds.forEach(b => {
    const st = cobState(b.id), fl = facs.filter(f => f.presupuestoId === b.id && f.tipo !== 'recibida' && f.estado !== 'cancelada');
    if (st) { if (st.estado === 'cancelado') return; items.push({ k: 'bud', id: b.id, l: b.folio || 'Presupuesto', total: st.total, pagado: st.pagado, moneda: st.moneda, estado: st.estado, src: 'En Cobranza' }); return; }
    const total = r2(b.total), pagado = r2(Math.min(total, fl.reduce((a, f) => a + facPaid(f), 0)));
    items.push({ k: 'bud', id: b.id, l: b.folio || 'Presupuesto', total, pagado, moneda: b.moneda || 'MXN', estado: pagado >= total - 0.009 ? 'pagado' : pagado > 0 ? 'parcial' : 'pendiente', src: fl.length ? `${fl.length} factura${fl.length > 1 ? 's' : ''} ligada${fl.length > 1 ? 's' : ''}` : 'No está en Cobranza' });
  });
  const uuids = new Set(facs.map(f => String(f.uuid || '').toUpperCase()).filter(Boolean));
  facs.filter(f => f.proyectoId === p.id && f.tipo !== 'recibida' && f.estado !== 'cancelada' && !(f.presupuestoId && budIds.has(f.presupuestoId))).forEach(f => {
    const total = r2(f.total), pagado = Math.min(total, facPaid(f));
    items.push({ k: 'fac', id: f.id, l: 'Factura ' + (f.folio || (f.uuid || '').slice(0, 8)), total, pagado, moneda: f.moneda || 'MXN', estado: pagado >= total - 0.009 ? 'pagado' : pagado > 0 ? 'parcial' : 'pendiente', src: 'Facturas' });
  });
  (p.documentos || []).filter(dc => /factura/i.test(dc.tipo || '') && !/recibida/i.test(dc.tipo || '') && dc.total != null && !(dc.uuid && uuids.has(String(dc.uuid).toUpperCase()))).forEach(dc => {
    items.push({ k: 'doc', id: dc.id, l: 'Factura ' + (dc.folio || (dc.uuid || '').slice(0, 8) || dc.nombre), total: r2(dc.total), pagado: 0, moneda: dc.moneda || 'MXN', estado: 'pendiente', src: 'Sin registrar en Facturas', doc: dc });
  });
  const t = { MXN: 0, USD: 0, n: items.length, items, total: 0, pagado: 0 };
  items.forEach(x => { const s = Math.max(0, r2(x.total - x.pagado)); t[x.moneda === 'USD' ? 'USD' : 'MXN'] += s; t.total += x.total; t.pagado += x.pagado; });
  t.estado = !items.length ? 'none' : items.some(x => x.estado === 'vencido') ? 'vencido' : t.MXN + t.USD <= 0.009 ? 'pagado' : t.pagado > 0 ? 'parcial' : 'pendiente';
  return t;
}
const projSaldo = p => projCobro(p);
/* Registrar en Facturas una factura que se importó dentro del proyecto */
async function registerProjFactura(p, dc, onDone) {
  try {
    toast('Leyendo factura…');
    const res = await fetch('/api/docs/' + encodeURIComponent(dc.id), { credentials: 'same-origin' });
    if (!res.ok) throw new Error('No se encontró el archivo original');
    const blob = await res.blob(), r = await analyzeFile(new File([blob], dc.nombre || 'factura.xml', { type: blob.type }));
    r.forceProyectoId = p.id; r.forceClienteId = p.clienteId || '';
    facturaReview(r, onDone);
  } catch (e) { toast(e.message, true); }
}
function clientSaldo(cid) { const t = { MXN: 0, USD: 0, n: 0 }; projectsOf(cid).forEach(p => { const x = projSaldo(p); t.MXN += x.MXN; t.USD += x.USD; t.n += x.n; }); return t; }
const fmtSaldo = t => (t.USD && !t.MXN ? `US$${AGIS_money(t.USD)}` : MXN.format(t.MXN) + (t.USD ? ` + US$${AGIS_money(t.USD)}` : ''));
const saldoOf = cid => { const t = clientSaldo(cid); return t.MXN + t.USD; };
/* Panel flotante genérico (listas al hacer clic) */
function popPanel(anchor, html, onClick) {
  if (popClose) popClose();
  const m = document.createElement('div'); m.className = 'popmenu pop-panel'; m.innerHTML = html;
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  let left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8));
  let top = r.bottom + 6; if (top + m.offsetHeight > innerHeight - 8) top = Math.max(8, r.top - m.offsetHeight - 6);
  m.style.left = left + 'px'; m.style.top = top + 'px';
  const out = e => { if (!m.contains(e.target)) close(); };
  function close() { m.remove(); document.removeEventListener('pointerdown', out, true); popClose = null; }
  m.addEventListener('click', e => { e.stopPropagation(); onClick && onClick(e, close); });
  setTimeout(() => document.addEventListener('pointerdown', out, true), 0);
  popClose = close;
}
function projectsPopover(anchor, cid) {
  const ps = projectsOf(cid), c = Store.data.clientes.find(x => x.id === cid);
  popPanel(anchor, `<div class="pm-head"><b>Proyectos de ${esc(c ? c.nombre : '')}</b><small>${ps.length} proyecto${ps.length === 1 ? '' : 's'}</small></div>
    ${ps.map(p => `<button class="pp-item" data-gop="${p.id}"><i style="background:${pestOf(p.estatus).c}"></i><span><b>${esc(p.nombre)}</b><small>${esc(p.codigo)} · ${esc(pestOf(p.estatus).l)} · ${projProgress(p).value}%</small></span>${ICON.right}</button>`).join('') || '<p class="meta-line" style="padding:8px 10px;margin:0">Sin proyectos.</p>'}
    ${can('proyectos') && c ? `<hr><button class="pp-item pp-new" data-newp="${esc(cid)}">${ICON.plus}<span><b>Nuevo proyecto para este cliente</b></span></button>` : ''}`,
    (e, close) => {
      const g = e.target.closest('[data-gop]'); if (g) { close(); if (can('proyectos')) openProject(g.dataset.gop); else toast('No tienes acceso a Proyectos', true); return; }
      const n = e.target.closest('[data-newp]'); if (n) { close(); newProjectFor(c); }
    });
}
function saldoPopover(anchor, cid) {
  const ps = projectsOf(cid), t = clientSaldo(cid);
  popPanel(anchor, `<div class="pm-head"><b>Desglose de saldo</b><small>Suma de presupuestos vinculados · Cobranza llegará en una próxima versión</small></div>
    ${ps.map(p => { const x = projSaldo(p); return `<button class="pp-item" data-gop="${p.id}"><span><b>${esc(p.nombre)}</b><small>${x.n} presupuesto${x.n === 1 ? '' : 's'}</small></span><b class="pp-amt ${x.MXN || x.USD ? '' : 'zero'}">${fmtSaldo(x)}</b></button>`; }).join('') || '<p class="meta-line" style="padding:8px 10px;margin:0">Sin proyectos.</p>'}
    <hr><div class="pp-total"><span>Total</span><b>${fmtSaldo(t)}</b></div>`,
    (e, close) => { const g = e.target.closest('[data-gop]'); if (g) { close(); if (can('proyectos')) openProject(g.dataset.gop); } });
}
const normKey = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();
const EST_MAP = { prospecto: 'prospecto', curso: 'en_curso', adicionales: 'adicionales', cerrado: 'cerrado' };

/* Calcula la migración sin tocar los datos actuales (vista previa) */
function planMigration(src) {
  const D = JSON.parse(JSON.stringify({ clientes: src.clientes || [], proyectos: src.proyectos || [], board: src.board || { columns: [] }, reportes: src.reportes || [], presupuestos: src.presupuestos || [] }));
  const legacy = D.clientes, originales = D.proyectos.slice();
  const clients = [], byKey = {}, remap = {}, projOf = {}, nuevos = [], reutilizados = [];
  const used = new Set(D.proyectos.map(p => p.codigo));
  legacy.forEach(r => {
    const key = normKey(r.contacto);
    let c = key ? byKey[key] : null;
    if (!c) {
      c = { id: r.id, nombre: String(r.contacto || '').trim() || r.nombre, telefono: r.telefono || '', email: r.email || '', notas: '', creado: r.creado, modificado: r.modificado, porCompletar: !key, migradoDe: [r.id], demo: !!r.demo };
      if (key) byKey[key] = c;
      clients.push(c);
    } else {
      c.migradoDe.push(r.id);
      if (r.telefono && !c.telefono) c.telefono = r.telefono; else if (r.telefono && r.telefono !== c.telefono && !c.notas.includes(r.telefono)) c.notas += (c.notas ? '\n' : '') + 'Otro teléfono: ' + r.telefono;
      if (r.email && !c.email) c.email = r.email; else if (r.email && r.email !== c.email && !c.notas.includes(r.email)) c.notas += (c.notas ? '\n' : '') + 'Otro correo: ' + r.email;
      if (r.creado && r.creado < c.creado) c.creado = r.creado;
      if (r.modificado && r.modificado > c.modificado) c.modificado = r.modificado;
      c.demo = c.demo && !!r.demo;
    }
    remap[r.id] = c.id;
    const extra = { origen: r.origen || '', servicios: r.servicios || [], saldo: +r.saldo || 0, direccion: r.direccion || '' };
    const ex = originales.find(p => p.clienteId === r.id && !projOf[r.id] && !reutilizados.includes(p));
    if (ex) {
      Object.assign(ex, { clienteId: c.id, clienteNombre: c.nombre, legacyClientId: r.id, origen: ex.origen || extra.origen, servicios: (ex.servicios && ex.servicios.length) ? ex.servicios : extra.servicios, saldo: ex.saldo !== undefined ? ex.saldo : extra.saldo, direccion: ex.direccion || extra.direccion });
      if (r.notas && !String(ex.notas || '').includes(r.notas)) ex.notas = (ex.notas ? ex.notas + '\n' : '') + r.notas;
      projOf[r.id] = ex.id; reutilizados.push(ex);
    } else {
      let code = 'PRY-' + r.id, n = 1;
      while (used.has(code)) code = `PRY-${r.id}-${++n}`;
      used.add(code);
      const p = { id: uid(), codigo: code, nombre: r.nombre, clienteId: c.id, clienteNombre: c.nombre, obra: '', ...extra, estatus: EST_MAP[r.estatus] || 'por_iniciar', responsable: '', equipo: [], fechaInicio: '', fechaFin: '', fechaFinBase: '', notas: r.notas || '', sistemas: [], presupuestoIds: [], reprogramaciones: [], resueltas: [], avanceManual: null, created: r.creado, updated: r.modificado, legacyClientId: r.id, demo: !!r.demo };
      D.proyectos.push(p); projOf[r.id] = p.id; nuevos.push(p);
    }
  });
  const nameOf = id => (clients.find(c => c.id === id) || {}).nombre || '';
  originales.forEach(p => { if (p.clienteId && remap[p.clienteId] && !reutilizados.includes(p)) { p.clienteId = remap[p.clienteId]; p.clienteNombre = nameOf(p.clienteId); } });
  let cards = 0, reps = 0, buds = 0;
  D.board.columns.forEach(col => col.cards.forEach(k => {
    if (k.clienteId && remap[k.clienteId]) { if (!k.proyectoId) k.proyectoId = projOf[k.clienteId]; k.clienteId = remap[k.clienteId]; cards++; }
  }));
  D.reportes.forEach(r => { const d = r.data; if (d && d.clienteId && remap[d.clienteId]) { if (!d.proyectoId) d.proyectoId = projOf[d.clienteId]; d.clienteId = remap[d.clienteId]; reps++; } });
  D.presupuestos.forEach(b => {
    const old = b.clienteId || (b.data && b.data.clienteId);
    if (!old || !remap[old]) return;
    b.clienteId = remap[old]; b.clienteNombre = nameOf(b.clienteId);
    if (b.data) { b.data.clienteId = b.clienteId; b.data.clienteNombre = b.clienteNombre; }
    if (!b.proyectoId || !D.proyectos.some(p => p.id === b.proyectoId)) b.proyectoId = projOf[old];
    const pj = D.proyectos.find(p => p.id === b.proyectoId);
    if (pj && !(pj.presupuestoIds || []).includes(b.id)) (pj.presupuestoIds = pj.presupuestoIds || []).push(b.id);
    buds++;
  });
  return {
    data: { ...D, clientes: clients, schema: 2 },
    stats: { registros: legacy.length, clientes: clients.length, nuevos, reutilizados, unidos: clients.filter(c => c.migradoDe.length > 1), porCompletar: clients.filter(c => c.porCompletar), cards, reps, buds }
  };
}
async function applyMigration(plan, silent) {
  const d = plan.data;
  if (Store.mode === 'api') await Api.req('POST', 'api/migrate', d);
  ['clientes', 'proyectos', 'board', 'reportes', 'presupuestos'].forEach(k => { Store.data[k] = d[k]; });
  Store.data.schema = 2;
  if (Store.mode !== 'api') { try { localStorage.setItem('agis-db', JSON.stringify(Store.data)); } catch (e) {} }
  if (!silent) toast('Migración aplicada');
}
function downloadBackup() {
  const snap = { exportado: new Date().toISOString(), por: ME.username, clientes: Store.data.clientes, proyectos: Store.data.proyectos, board: Store.data.board, reportes: Store.data.reportes, presupuestos: Store.data.presupuestos };
  download(`respaldo-agis-${todayISO()}.json`, new Blob([JSON.stringify(snap, null, 1)], { type: 'application/json' }));
  toast('Descargando respaldo');
}
function migrationWizard() {
  if (!isAdmin()) return;
  const plan = planMigration(Store.data), st = plan.stats;
  const estL = k => (PEST.find(x => x.k === k) || {}).l || k;
  openModal({
    title: 'Separar Clientes y Proyectos', size: 'wide',
    body: `
      <p>Cada registro actual se divide en un <b>cliente</b> (la persona: contacto principal, teléfono y correo) y un <b>proyecto</b> (nombre, estatus, origen, dirección, servicios, saldo y notas). Revisa la vista previa antes de aplicar.</p>
      <div class="mig-stats">
        <div><b>${st.registros}</b><span>registros actuales</span></div>
        <div><b>${st.clientes}</b><span>clientes</span></div>
        <div><b>${st.nuevos.length + st.reutilizados.length}</b><span>proyectos</span></div>
        <div class="${st.porCompletar.length ? 'warn' : ''}"><b>${st.porCompletar.length}</b><span>por completar</span></div>
      </div>
      ${st.unidos.length ? `<h4 class="mig-h">Se unen en un solo cliente (mismo contacto)</h4><div class="mig-list">${st.unidos.map(c => `<div><b>${esc(c.nombre)}</b><span>${c.migradoDe.map(id => esc((Store.data.clientes.find(x => x.id === id) || {}).nombre || id)).join(' · ')}</span></div>`).join('')}</div>` : ''}
      ${st.porCompletar.length ? `<h4 class="mig-h">Sin contacto principal → nombre provisional, marcados "Por completar"</h4><div class="mig-list">${st.porCompletar.map(c => `<div><b>${esc(c.nombre)}</b><span>${esc(c.id)}</span></div>`).join('')}</div>` : ''}
      <h4 class="mig-h">Proyectos resultantes</h4>
      <div class="table-wrap"><div class="table-scroll" style="max-height:260px;overflow:auto"><table class="dt mig-dt"><thead><tr><th>Proyecto</th><th>Cliente</th><th>Estatus</th><th>Origen</th><th class="r">Saldo</th></tr></thead><tbody>
        ${[...st.reutilizados.map(p => ({ p, r: true })), ...st.nuevos.map(p => ({ p }))].map(({ p, r }) => `<tr><td><b>${esc(p.nombre)}</b><small class="meta-line" style="display:block">${esc(p.codigo)}${r ? ' · ya existía, se completa' : ''}</small></td><td>${esc(p.clienteNombre)}</td><td>${esc(estL(p.estatus))}</td><td>${esc(p.origen || '—')}</td><td class="money">${MXN.format(+p.saldo || 0)}</td></tr>`).join('')}
      </tbody></table></div></div>
      <p class="meta-line" style="margin-top:4px">Se re-ligan ${st.cards} actividades, ${st.reps} reportes y ${st.buds} presupuestos al cliente y a su proyecto. ${Store.mode === 'api' ? 'El servidor guarda un respaldo automático antes de aplicar.' : ''}</p>`,
    foot: `<button class="btn left" data-bk>${ICON.download}Descargar respaldo</button><button class="btn" data-x>Cancelar</button><button class="btn primary" data-go>${ICON.check}Aplicar migración</button>`,
    onMount(m, close) {
      m.querySelector('[data-bk]').onclick = downloadBackup;
      m.querySelector('[data-go]').onclick = async () => {
        if (!await confirmDialog('Aplicar migración', `Se crearán ${st.clientes} clientes y ${st.nuevos.length} proyectos nuevos. ¿Continuar?`, 'Aplicar', false)) return;
        const btn = m.querySelector('[data-go]'); btn.disabled = true; btn.lastChild.textContent = 'Aplicando…';
        try { await applyMigration(planMigration(Store.data)); close(); renderClientes($('#stage')); }
        catch (e) { toast('No se pudo aplicar: ' + e.message, true); btn.disabled = false; btn.lastChild.textContent = 'Aplicar migración'; }
      };
    }
  });
}

function renderClientes(stage) {
  if (isSchema2()) return renderClientes2(stage);
  renderClientesLegacy(stage);
  const panel = $('#clientes');
  if (panel) {
    const b = document.createElement('div');
    b.className = 'mig-banner';
    b.innerHTML = isAdmin()
      ? `${ICON.swap}<div><b>Separar Clientes y Proyectos</b><span>Esta lista mezcla clientes y proyectos. Revisa la vista previa y aplica la nueva estructura.</span></div><button class="btn primary" data-mig>Revisar migración</button>`
      : `${ICON.swap}<div><b>Estructura en revisión</b><span>Un administrador separará pronto los clientes de sus proyectos.</span></div>`;
    panel.prepend(b);
    b.querySelector('[data-mig]')?.addEventListener('click', migrationWizard);
  }
}

/* ---------- Clientes v2 ---------- */
const CS2 = { tab: 'all', q: '', page: 1, sel: new Set(), sort: 'nombre', dir: 1, origen: '', servicio: '', saldo: false, from: '', to: '' };
const projChips = cid => { const ps = projectsOf(cid); return ps.length ? `<div class="chips">${ps.slice(0, 3).map(p => `<span class="chip pchipx" style="--sc:${pestOf(p.estatus).c}"><i></i>${esc(p.nombre)}</span>`).join('')}${ps.length > 3 ? `<span class="chip">+${ps.length - 3}</span>` : ''}</div>` : '<span class="meta-line">Sin proyectos</span>'; };
const CLIENT2_COLS = [
  { k: 'rfc', l: 'RFC', sort: true, def: true, w: 140, render: c => c.rfc ? `<span class="mono">${esc(c.rfc)}</span>${c.rfc.length === 12 ? ' <small class="meta-line">PM</small>' : ''}` : '<span class="meta-line">—</span>' },
  { k: 'razonSocial', l: 'Razón social', sort: true, w: 220, render: c => c.razonSocial ? `<span class="clip">${esc(c.razonSocial)}</span>` : '<span class="meta-line">—</span>' },
  { k: 'telefono', l: 'Teléfono', def: true, w: 150, render: c => telLink(c.telefono) },
  { k: 'email', l: 'Correo', sort: true, def: true, w: 190, render: c => esc(c.email || '—') },
  { k: 'proyectos', l: 'Proyectos', def: true, w: 280, cls: () => 'svc', render: c => `<button class="cell-btn" data-projs="${esc(c.id)}" title="Ver proyectos">${projChips(c.id)}</button>` },
  { k: 'saldo', l: 'Saldo pendiente', sort: true, def: true, right: true, w: 150, cls: c => 'money ' + (saldoOf(c.id) > 0 ? '' : 'zero'), render: c => `<button class="cell-btn saldo-btn" data-saldo="${esc(c.id)}" title="Ver desglose por proyecto">${fmtSaldo(clientSaldo(c.id))}</button>` },
  { k: 'creado', l: 'Creado el', sort: true, w: 120, render: c => fmtDate(c.creado) },
  { k: 'modificado', l: 'Última modificación', sort: true, def: true, w: 150, render: c => fmtDate(c.modificado) },
  { k: 'notas', l: 'Notas', w: 220, render: c => `<span class="clip">${esc(c.notas || '—')}</span>` }
];
function visibleCols2() {
  const pref = Store.data.colPrefs && Array.isArray(Store.data.colPrefs.clientes2) ? Store.data.colPrefs.clientes2 : CLIENT2_COLS.filter(c => c.def).map(c => c.k);
  return CLIENT2_COLS.filter(c => pref.includes(c.k));
}
const CTABS2 = [
  { k: 'all', l: 'Todos', f: () => true },
  { k: 'prospecto', l: 'Prospectos', f: c => projectsOf(c.id).some(p => p.estatus === 'prospecto') },
  { k: 'curso', l: 'En curso', f: c => projectsOf(c.id).some(p => ['en_curso', 'por_iniciar', 'pausado'].includes(p.estatus)) },
  { k: 'adicionales', l: 'Con Adicionales', f: c => projectsOf(c.id).some(p => p.estatus === 'adicionales') },
  { k: 'cerrado', l: 'Cerrado', f: c => { const ps = projectsOf(c.id); return ps.length > 0 && ps.every(p => p.estatus === 'cerrado'); } },
  { k: 'pend', l: 'Por completar', f: c => !!c.porCompletar }
];
function clientFiltered2(ignoreTab) {
  const q = normKey(CS2.q);
  const tf = (CTABS2.find(t => t.k === CS2.tab) || CTABS2[0]).f;
  let list = Store.data.clientes.filter(c => {
    if (!ignoreTab && !tf(c)) return false;
    const ps = projectsOf(c.id);
    if (q && !normKey([c.nombre, c.id, c.telefono, c.email, c.notas, ps.map(p => p.nombre + ' ' + p.codigo).join(' ')].join(' ')).includes(q)) return false;
    if (CS2.origen && !ps.some(p => p.origen === CS2.origen)) return false;
    if (CS2.servicio && !ps.some(p => (p.sistemas || []).some(x => normKey(x.nombre) === normKey(CS2.servicio)))) return false;
    if (CS2.saldo && !(saldoOf(c.id) > 0)) return false;
    const cd = c.creado ? localISO(new Date(c.creado)) : '';
    if (CS2.from && cd < CS2.from) return false;
    if (CS2.to && cd > CS2.to) return false;
    return true;
  });
  const k = CS2.sort, dir = CS2.dir;
  list.sort((a, b) => { let va = k === 'saldo' ? saldoOf(a.id) : String(a[k] || '').toLowerCase(), vb = k === 'saldo' ? saldoOf(b.id) : String(b[k] || '').toLowerCase(); return va < vb ? -dir : va > vb ? dir : 0; });
  return list;
}
function renderClientes2(stage) {
  CS2.sel.clear();
  stage.innerHTML = `
  <section class="panel" id="clientes2">
    <div class="view-head">
      <div><h1>Clientes</h1><p>Información de clientes y sus servicios contratados.</p></div>
      <div class="actions"><button class="btn" data-act="export">${ICON.download}Exportar</button><button class="btn primary" data-act="new">${ICON.plus}Crear nuevo</button></div>
    </div>
    <div class="tabs" id="c2Tabs"></div>
    <div class="toolbar">
      <div class="search">${ICON.search}<input class="input" id="c2Search" placeholder="Buscar cliente, teléfono, correo o proyecto…" value="${esc(CS2.q)}"></div>
      <span class="spacer"></span><span id="c2Demo"></span>
      <div class="pop-anchor"><button class="btn" data-act="cols">${ICON.columns}Columnas</button>
        <div class="dropdown hidden" id="c2Cols"><h4>Columnas visibles</h4><div class="colchecks" id="c2ColChecks"></div></div></div>
      <div class="pop-anchor"><button class="btn" data-act="filters">${ICON.filter}Filtros <span id="c2FCount"></span></button>
        <div class="dropdown hidden" id="c2Filters"><h4>Filtrar</h4><div style="display:flex;flex-direction:column;gap:12px">
          <div class="grid2"><div class="field"><label>Creado desde</label><input type="date" class="input" id="c2From" value="${esc(CS2.from)}"></div><div class="field"><label>Hasta</label><input type="date" class="input" id="c2To" value="${esc(CS2.to)}"></div></div>
          <div class="field"><label>Origen (de sus proyectos)</label><select class="input" id="c2Origen"><option value="">Todos</option>${ORIGENES.map(o => `<option ${CS2.origen === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>
          <div class="field"><label>Sistema (de sus proyectos)</label><select class="input" id="c2Serv"><option value="">Todos</option>${catList('sistemas').map(o => `<option ${CS2.servicio === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>
          <label style="display:flex;align-items:center;gap:8px;font-weight:600;font-size:13px"><input type="checkbox" id="c2Saldo" ${CS2.saldo ? 'checked' : ''} style="width:17px;height:17px;accent-color:var(--navy)"> Solo con saldo pendiente</label>
          <button class="btn sm ghost" data-act="fclear" style="align-self:flex-start">Limpiar filtros</button>
        </div></div></div>
    </div>
    <div id="c2Bulk"></div>
    <div class="table-wrap"><div class="table-scroll"><table class="dt"><thead id="c2Head"></thead><tbody id="c2Body"></tbody></table></div><div class="pager" id="c2Pager"></div></div>
  </section>`;
  const root = $('#clientes2');
  $('#c2Search').addEventListener('input', debounce(e => { CS2.q = e.target.value; CS2.page = 1; refreshClientes2(); }, 160));
  root.addEventListener('change', e => {
    const id = e.target.id;
    if (id === 'c2Origen') CS2.origen = e.target.value; else if (id === 'c2Serv') CS2.servicio = e.target.value; else if (id === 'c2Saldo') CS2.saldo = e.target.checked;
    else if (id === 'c2From') CS2.from = e.target.value; else if (id === 'c2To') CS2.to = e.target.value;
    else if (e.target.closest('#c2ColChecks')) { Store.data.colPrefs = { ...(Store.data.colPrefs || {}), clientes2: CLIENT2_COLS.map(c => c.k).filter(k => $$('#c2ColChecks input:checked').some(i => i.value === k)) }; Store.save('colPrefs'); }
    else if (id === 'ck2All') { pageRows2().forEach(c => e.target.checked ? CS2.sel.add(c.id) : CS2.sel.delete(c.id)); }
    else if (e.target.closest('tr[data-id]')) { const cid = e.target.closest('tr').dataset.id; e.target.checked ? CS2.sel.add(cid) : CS2.sel.delete(cid); }
    else return;
    CS2.page = 1; refreshClientes2();
  });
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'new') return clientForm2();
    if (a === 'export') return exportClientes2();
    if (a === 'cols' || a === 'filters') {
      const id = a === 'cols' ? 'c2Cols' : 'c2Filters', other = a === 'cols' ? 'c2Filters' : 'c2Cols';
      $('#' + other).classList.add('hidden');
      if (a === 'cols') { const vis = visibleCols2().map(c => c.k); $('#c2ColChecks').innerHTML = `<label class="colcheck fixed"><input type="checkbox" checked disabled> Nombre</label>` + CLIENT2_COLS.map(c => `<label class="colcheck"><input type="checkbox" value="${c.k}" ${vis.includes(c.k) ? 'checked' : ''}> ${esc(c.l)}</label>`).join(''); }
      $('#' + id).classList.toggle('hidden'); return;
    }
    if (a === 'fclear') { Object.assign(CS2, { origen: '', servicio: '', saldo: false, from: '', to: '' }); renderClientes2($('#stage')); return; }
    const pj = e.target.closest('[data-projs]'); if (pj) { e.stopPropagation(); return projectsPopover(pj, pj.dataset.projs); }
    const sd = e.target.closest('[data-saldo]'); if (sd) { e.stopPropagation(); return saldoPopover(sd, sd.dataset.saldo); }
    if (a === 'bulk-del') return bulkDelete2();
    if (a === 'bulk-clear') { CS2.sel.clear(); refreshClientes2(); return; }
    if (a === 'clear-demo') return clearDemo();
    const tab = e.target.closest('[data-tab]'); if (tab) { CS2.tab = tab.dataset.tab; CS2.page = 1; refreshClientes2(); return; }
    const th = e.target.closest('th[data-sort]'); if (th) { const k = th.dataset.sort; if (CS2.sort === k) CS2.dir *= -1; else { CS2.sort = k; CS2.dir = k === 'nombre' ? 1 : -1; } refreshClientes2(); return; }
    const pg = e.target.closest('[data-pg]'); if (pg) { CS2.page = +pg.dataset.pg; refreshClientes2(); return; }
    const more = e.target.closest('[data-more]');
    if (more) { const c = Store.data.clientes.find(x => x.id === more.dataset.more); return popMenu(more, [{ label: 'Editar', icon: 'edit', run: () => clientForm2(c) }, ...(can('proyectos') ? [{ label: 'Nuevo proyecto', icon: 'folder', run: () => newProjectFor(c) }] : []), '-', { label: 'Eliminar', icon: 'trash', danger: true, run: () => deleteClient2(c) }]); }
    if (e.target.closest('input[type=checkbox]')) return;
    if (e.target.closest('[data-nopen]')) return;
    const tr = e.target.closest('tr[data-id]'); if (tr) clientForm2(Store.data.clientes.find(x => x.id === tr.dataset.id));
  });
  document.addEventListener('pointerdown', function out(ev) { if (!document.body.contains(root)) { document.removeEventListener('pointerdown', out, true); return; } $$('#clientes2 .dropdown:not(.hidden)').forEach(dd => { if (!dd.parentElement.contains(ev.target)) dd.classList.add('hidden'); }); }, true);
  refreshClientes2();
}
const pageRows2 = () => clientFiltered2().slice((CS2.page - 1) * PAGE, CS2.page * PAGE);
function refreshClientes2() {
  if (!$('#clientes2')) return;
  const all = clientFiltered2(true);
  $('#c2Tabs').innerHTML = CTABS2.map(t => `<button class="tab ${CS2.tab === t.k ? 'on' : ''}" data-tab="${t.k}">${t.l} <span class="badge">${pad(all.filter(t.f).length)}</span></button>`).join('');
  const hasDemo = Store.data.clientes.some(c => c.demo) || Store.data.proyectos.some(p => p.demo);
  $('#c2Demo').innerHTML = hasDemo && can('actividades') && can('proyectos') ? `<span class="demo-note">Datos de ejemplo <button class="btn sm ghost" data-act="clear-demo">Limpiar</button></span>` : '';
  const fc = (CS2.origen ? 1 : 0) + (CS2.servicio ? 1 : 0) + (CS2.saldo ? 1 : 0) + (CS2.from || CS2.to ? 1 : 0);
  $('#c2FCount').innerHTML = fc ? `<span class="dot-count">${fc}</span>` : '';
  const cols = visibleCols2();
  $('#c2Head').innerHTML = `<tr><th class="ck"><input type="checkbox" id="ck2All" aria-label="Seleccionar todos"></th><th class="sortable" data-sort="nombre">Nombre<span class="arr"></span></th>${cols.map(c => `<th class="${c.sort ? 'sortable' : ''} ${c.right ? 'r' : ''}" ${c.sort ? `data-sort="${c.k}"` : ''}>${esc(c.l)}${c.sort ? '<span class="arr"></span>' : ''}</th>`).join('')}<th style="width:44px"></th></tr>`;
  $('#clientes2 table.dt').style.minWidth = Math.max(640, 320 + cols.reduce((a, c) => a + (c.w || 150), 0)) + 'px';
  $$('#clientes2 th[data-sort]').forEach(th => { const on = th.dataset.sort === CS2.sort; th.classList.toggle('sorted', on); th.querySelector('.arr').textContent = on ? (CS2.dir > 0 ? '↑' : '↓') : '↕'; });
  const list = clientFiltered2(), pages = Math.max(1, Math.ceil(list.length / PAGE));
  if (CS2.page > pages) CS2.page = pages;
  const rows = pageRows2();
  $('#c2Body').innerHTML = rows.length ? rows.map(c => { const n = projectsOf(c.id).length; return `
    <tr data-id="${esc(c.id)}" class="${CS2.sel.has(c.id) ? 'sel' : ''}">
      <td class="ck"><input type="checkbox" ${CS2.sel.has(c.id) ? 'checked' : ''} aria-label="Seleccionar"></td>
      <td><div class="cname"><b>${esc(c.nombre)}</b><small>${c.porCompletar ? '<span class="pend-badge">Por completar</span>' : `${n} proyecto${n === 1 ? '' : 's'}`}</small></div></td>
      ${cols.map(col => `<td data-l="${esc(col.l)}" class="${col.cls ? col.cls(c) : ''}">${col.render(c)}</td>`).join('')}
      <td class="act"><button class="icon-btn" data-more="${esc(c.id)}" aria-label="Acciones">${ICON.more}</button></td>
    </tr>`; }).join('') : `<tr><td colspan="${cols.length + 3}"><div class="empty">${ICON.inbox}<b>Sin resultados</b>${Store.data.clientes.length ? 'Ajusta la búsqueda o los filtros.' : 'Registra tu primer cliente con “Crear nuevo”.'}</div></td></tr>`;
  const ck = $('#ck2All'), ids = rows.map(c => c.id);
  ck.checked = ids.length > 0 && ids.every(id => CS2.sel.has(id)); ck.indeterminate = !ck.checked && ids.some(id => CS2.sel.has(id));
  $('#c2Bulk').innerHTML = CS2.sel.size ? `<div class="bulkbar">${CS2.sel.size} seleccionado${CS2.sel.size > 1 ? 's' : ''}<span style="flex:1"></span><button class="btn sm" data-act="export">${ICON.download}Exportar</button><button class="btn sm danger" data-act="bulk-del">${ICON.trash}Eliminar</button><button class="icon-btn" data-act="bulk-clear">${ICON.x}</button></div>` : '';
  const p = CS2.page; let html = '';
  for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - p) <= 1) html += `<button class="pg ${i === p ? 'on' : ''}" data-pg="${i}">${i}</button>`;
  $('#c2Pager').innerHTML = `<button class="btn sm" data-pg="${p - 1}" ${p <= 1 ? 'disabled' : ''}>${ICON.left}Anterior</button><div class="pages">${html}</div><button class="btn sm" data-pg="${p + 1}" ${p >= pages ? 'disabled' : ''}>Siguiente${ICON.right}</button>`;
}
function newProjectFor(c) {
  if (!can('proyectos')) return;
  go('proyectos');
  projectForm(null, { clienteId: c.id });
}
function clientForm2(c) {
  const isNew = !c;
  c = c ? { ...c } : { nombre: '', telefono: '', email: '', notas: '', porCompletar: false };
  const ps = isNew ? [] : projectsOf(c.id);
  openModal({
    title: isNew ? 'Nuevo cliente' : 'Editar cliente', size: 'wide',
    body: `${!isNew ? `<div class="meta-line">Creado ${fmtDate(c.creado)} · Modificado ${fmtDate(c.modificado)}</div>` : ''}
      ${c.porCompletar ? `<div class="pend-box">${ICON.edit}<span>${(c.pendientes || []).length ? `<b>Faltan datos:</b> ${esc(c.pendientes.join(', '))}. Edita el cliente para completarlos.` : 'Este cliente se creó con un nombre provisional durante la migración. Escribe el nombre real del contacto.'}</span></div>` : ''}
      <div class="grid2">
        <div class="field"><label>Nombre del cliente / contacto <span class="req">*</span></label><input class="input" name="nombre" value="${esc(c.nombre)}" placeholder="Persona o empresa" autofocus></div>
        <div class="field"><label>RFC <small class="meta-line">(12 = persona moral · 13 = persona física)</small></label><input class="input mono" name="rfc" value="${esc(c.rfc || '')}" maxlength="13" placeholder="XAXX010101000" style="text-transform:uppercase"></div>
        <div class="field"><label>Razón social <small class="meta-line">(como aparece en su constancia)</small></label><input class="input" name="razonSocial" value="${esc(c.razonSocial || '')}"></div>
        <div class="field"><label>Régimen fiscal</label><select class="input" name="regimen"><option value="">—</option>${REGIMENES.map(r => `<option value="${r.k}" ${c.regimen === r.k ? 'selected' : ''}>${r.k} · ${esc(r.l)}</option>`).join('')}</select></div>
        <div class="field"><label>C.P. fiscal</label><input class="input mono" name="cp" value="${esc(c.cp || '')}" maxlength="5" inputmode="numeric"></div>
        <div class="field"><label>Teléfono${waNumber(c.telefono) ? ` <a class="wa-link sm" href="https://wa.me/${waNumber(c.telefono)}" target="_blank" rel="noopener">${ICON.wa}WhatsApp</a>` : ''}</label><input class="input" name="telefono" type="tel" value="${esc(c.telefono)}" placeholder="10 dígitos"></div>
        <div class="field"><label>Correo</label><input class="input" name="email" type="email" value="${esc(c.email)}"></div>
        <div class="field span2"><label>Notas</label><textarea class="input" name="notas" rows="3">${esc(c.notas)}</textarea></div>
        ${!isNew ? `<div class="field span2"><label>Proyectos (${ps.length})</label><div class="plinks">${ps.map(p => `<div class="plink" data-openp="${p.id}">${ICON.folder}<span><b>${esc(p.nombre)}</b><small>${esc(p.codigo)} · ${esc(pestOf(p.estatus).l)}${projSaldo(p).n ? ' · Saldo ' + fmtSaldo(projSaldo(p)) : ''}</small></span>${ICON.right}</div>`).join('') || '<span class="meta-line">Sin proyectos.</span>'}</div>
          ${can('proyectos') ? `<button type="button" class="btn sm" data-newp style="align-self:flex-start;margin-top:6px">${ICON.plus}Nuevo proyecto para este cliente</button>` : ''}</div>` : ''}
      </div>`,
    foot: `${!isNew ? `<button class="btn danger left" data-del>${ICON.trash}Eliminar</button>` : ''}<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}Guardar</button>`,
    onMount(m, close) {
      const f = n => m.querySelector(`[name=${n}]`);
      m.addEventListener('click', e => {
        const op = e.target.closest('[data-openp]'); if (op && can('proyectos')) { close(); openProject(op.dataset.openp); }
        if (e.target.closest('[data-newp]')) { close(); newProjectFor(c); }
      });
      m.querySelector('[data-del]')?.addEventListener('click', () => { close(); deleteClient2(c); });
      m.querySelector('[data-save]').onclick = () => {
        const nombre = f('nombre').value.trim(), cid = isNew ? nextClientId() : c.id;
        const rfc = f('rfc').value.trim().toUpperCase().replace(/\s+/g, ''), cp = f('cp').value.trim();
        if (!nombre) { f('nombre').classList.add('invalid'); f('nombre').focus(); return; }
        if (rfc && !RFC_RE.test(rfc)) { f('rfc').classList.add('invalid'); f('rfc').focus(); return toast('RFC con formato inválido', true); }
        if (rfc && !RFC_GENERICOS.includes(rfc) && Store.data.clientes.some(x => (x.rfc || '') === rfc && x.id !== c.id)) { f('rfc').classList.add('invalid'); return toast(`El RFC ${rfc} ya está registrado en otro cliente`, true); }
        if (cp && !/^\d{5}$/.test(cp)) { f('cp').classList.add('invalid'); return toast('El C.P. debe tener 5 dígitos', true); }
        const now = new Date().toISOString();
        const rec = { nombre, rfc, razonSocial: f('razonSocial').value.trim(), regimen: f('regimen').value, cp, telefono: f('telefono').value.trim(), email: f('email').value.trim(), notas: f('notas').value.trim(), modificado: now, porCompletar: false, demo: false };
        const stillMissing = CLI_FIELDS.filter(x => !String(rec[x.k] || '').trim()).map(x => x.l);
        if (c.pendientes && stillMissing.length) { rec.porCompletar = true; rec.pendientes = stillMissing; } else rec.pendientes = [];
        if (isNew) { Store.data.clientes.unshift({ id: cid, creado: now, ...rec }); toast('Cliente registrado'); }
        else {
          const i = Store.data.clientes.findIndex(x => x.id === c.id);
          Store.data.clientes[i] = { ...Store.data.clientes[i], ...rec, id: cid };
          relinkClient2(c.id, cid, nombre);
          toast('Cambios guardados');
        }
        Store.save('clientes'); close(); refreshClientes2();
      };
    }
  });
}
/* Mantiene nombre e ID del cliente al día en proyectos, actividades, reportes y presupuestos */
function relinkClient2(oldId, newId, nombre) {
  let p = false, b = false, r = false, bd = false;
  Store.data.proyectos.forEach(x => { if (x.clienteId === oldId) { x.clienteId = newId; x.clienteNombre = nombre; p = true; } });
  Store.data.presupuestos.forEach(x => { if (x.clienteId === oldId) { x.clienteId = newId; x.clienteNombre = nombre; if (x.data) { x.data.clienteId = newId; x.data.clienteNombre = nombre; } bd = true; } });
  if (oldId !== newId) {
    Store.data.board.columns.forEach(col => col.cards.forEach(k => { if (k.clienteId === oldId) { k.clienteId = newId; b = true; } }));
    Store.data.reportes.forEach(x => { if (x.data && x.data.clienteId === oldId) { x.data.clienteId = newId; r = true; } });
  }
  if (p) Store.save('proyectos'); if (bd) Store.save('presupuestos'); if (b) Store.save('board'); if (r) Store.save('reportes');
}
async function deleteClient2(c) {
  const n = projectsOf(c.id).length;
  if (n) return toast(`${c.nombre} tiene ${n} proyecto${n > 1 ? 's' : ''}. Elimínalos o cámbialos de cliente primero.`, true);
  if (!await confirmDialog('Eliminar cliente', `¿Eliminar <b>${esc(c.nombre)}</b> (${esc(c.id)})?`)) return;
  Store.data.clientes = Store.data.clientes.filter(x => x.id !== c.id); CS2.sel.delete(c.id);
  Store.save('clientes'); refreshClientes2(); toast('Cliente eliminado');
}
async function bulkDelete2() {
  const sel = Store.data.clientes.filter(c => CS2.sel.has(c.id)), conP = sel.filter(c => projectsOf(c.id).length);
  const del = sel.filter(c => !projectsOf(c.id).length);
  if (!del.length) return toast('Los seleccionados tienen proyectos; no se pueden eliminar', true);
  if (!await confirmDialog('Eliminar clientes', `¿Eliminar ${del.length} cliente${del.length > 1 ? 's' : ''}?${conP.length ? ` ${conP.length} con proyectos se conservan.` : ''}`)) return;
  const ids = new Set(del.map(c => c.id));
  Store.data.clientes = Store.data.clientes.filter(c => !ids.has(c.id)); CS2.sel.clear();
  Store.save('clientes'); refreshClientes2();
}
function exportClientes2() {
  const list = CS2.sel.size ? Store.data.clientes.filter(c => CS2.sel.has(c.id)) : clientFiltered2();
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const head = ['ID', 'Nombre', 'Teléfono', 'Correo', 'Proyectos', 'Saldo pendiente', 'Creado el', 'Última modificación', 'Por completar', 'Notas'];
  const rows = list.map(c => [c.id, c.nombre, c.telefono, c.email, projectsOf(c.id).map(p => p.nombre).join(' | '), saldoOf(c.id).toFixed(2), fmtDate(c.creado), fmtDate(c.modificado), c.porCompletar ? 'Sí' : '', c.notas].map(q).join(','));
  download(`clientes_${todayISO()}.csv`, new Blob(['﻿' + [head.map(q).join(','), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  toast(`Exportando ${list.length} cliente${list.length !== 1 ? 's' : ''}`);
}

/* ================= CLIENTES ================= */
const statusPill = k => `<span class="spill sp-${esc(k)}"><i class="sdot s-${esc(k)}"></i>${esc(ESTATUS.find(s => s.k === k)?.l || 'Sin estatus')}</span>`;
const svcChips = c => `<div class="chips">${(c.servicios || []).map(s => `<span class="chip ${svcClass(s)}">${esc(s)}</span>`).join('') || '<span class="meta-line">—</span>'}</div>`;
const CLIENT_COLS = [
  { k: 'id', l: 'ID', sort: true, w: 110, render: c => `<span class="mono">${esc(c.id)}</span>` },
  { k: 'estatus', l: 'Estatus', sort: true, w: 140, render: c => statusPill(c.estatus) },
  { k: 'creado', l: 'Creado el', sort: true, def: true, w: 120, render: c => fmtDate(c.creado) },
  { k: 'modificado', l: 'Última modificación', sort: true, def: true, w: 150, render: c => fmtDate(c.modificado) },
  { k: 'origen', l: 'Origen', sort: true, def: true, w: 150, render: c => esc(c.origen || '—') },
  { k: 'contacto', l: 'Contacto principal', sort: true, w: 160, render: c => esc(c.contacto || '—') },
  { k: 'telefono', l: 'Teléfono', w: 130, render: c => esc(c.telefono || '—') },
  { k: 'email', l: 'Correo', sort: true, w: 190, render: c => esc(c.email || '—') },
  { k: 'direccion', l: 'Dirección', w: 220, render: c => `<span class="clip">${esc(c.direccion || '—')}</span>` },
  { k: 'servicios', l: 'Servicios contratados', def: true, w: 240, cls: () => 'svc', render: svcChips },
  { k: 'saldo', l: 'Saldo pendiente', sort: true, def: true, right: true, w: 140, cls: c => 'money ' + (+c.saldo > 0 ? '' : 'zero'), render: c => MXN.format(+c.saldo || 0) },
  { k: 'notas', l: 'Notas', w: 220, render: c => `<span class="clip">${esc(c.notas || '—')}</span>` }
];
function visibleCols() {
  const pref = Store.data.colPrefs && Array.isArray(Store.data.colPrefs.clientes) ? Store.data.colPrefs.clientes : CLIENT_COLS.filter(c => c.def).map(c => c.k);
  return CLIENT_COLS.filter(c => pref.includes(c.k));
}
function setVisibleCols(keys) {
  Store.data.colPrefs = { ...(Store.data.colPrefs || {}), clientes: CLIENT_COLS.map(c => c.k).filter(k => keys.includes(k)) };
  Store.save('colPrefs');
}
function drawColChecks() {
  const vis = visibleCols().map(c => c.k);
  $('#colChecks').innerHTML = `<label class="colcheck fixed"><input type="checkbox" checked disabled> Nombre y estatus</label>` +
    CLIENT_COLS.map(c => `<label class="colcheck"><input type="checkbox" value="${c.k}" ${vis.includes(c.k) ? 'checked' : ''}> ${esc(c.l)}</label>`).join('');
}
const CS = { tab: 'all', q: '', from: '', to: '', origen: '', servicio: '', saldo: false, page: 1, sel: new Set(), sort: 'creado', dir: -1, showFilters: false, showDates: false };
const PAGE = 10;

function nextClientId() {
  const d = new Date();
  const pre = `${pad(d.getDate())}${pad(d.getMonth() + 1)}${String(d.getFullYear()).slice(-2)}`;
  const max = Store.data.clientes.filter(c => c.id.startsWith(pre + '-')).reduce((a, c) => Math.max(a, parseInt(c.id.split('-')[1], 10) || 0), 0);
  return `${pre}-${pad(max + 1)}`;
}
function clientFiltered(ignoreTab) {
  const q = CS.q.trim().toLowerCase();
  let list = Store.data.clientes.filter(c => {
    if (!ignoreTab && CS.tab !== 'all' && c.estatus !== CS.tab) return false;
    if (q && ![c.nombre, c.id, c.origen, c.email, c.telefono, c.contacto, (c.servicios || []).join(' ')].join(' ').toLowerCase().includes(q)) return false;
    const cd = localISO(new Date(c.creado));
    if (CS.from && cd < CS.from) return false;
    if (CS.to && cd > CS.to) return false;
    if (CS.origen && c.origen !== CS.origen) return false;
    if (CS.servicio && !(c.servicios || []).includes(CS.servicio)) return false;
    if (CS.saldo && !(+c.saldo > 0)) return false;
    return true;
  });
  const k = CS.sort, dir = CS.dir;
  list.sort((a, b) => {
    let va = a[k], vb = b[k];
    if (k === 'saldo') { va = +va || 0; vb = +vb || 0; }
    else if (k === 'servicios') { va = (va || []).length; vb = (vb || []).length; }
    else { va = String(va || '').toLowerCase(); vb = String(vb || '').toLowerCase(); }
    return va < vb ? -dir : va > vb ? dir : 0;
  });
  return list;
}
function renderClientesLegacy(stage) {
  CS.sel.clear(); CS.page = 1;
  stage.innerHTML = `
  <section class="panel" id="clientes">
    <div class="view-head">
      <div><h1>Clientes</h1><p>Consulta y administra la información de los clientes de Arquitechtura.</p></div>
      <div class="actions">
        <button class="btn" data-act="export">${ICON.download}Exportar</button>
        <button class="btn primary" data-act="new">${ICON.plus}Crear nuevo</button>
      </div>
    </div>
    <div class="tabs" id="cTabs"></div>
    <div class="toolbar">
      <div class="search">${ICON.search}<input class="input" id="cSearch" placeholder="Buscar clientes, ID, servicio…" value="${esc(CS.q)}"></div>
      <span class="spacer"></span>
      <span id="demoNote"></span>
      <div class="pop-anchor">
        <button class="btn" data-act="cols">${ICON.columns}Columnas</button>
        <div class="dropdown hidden" id="colsDd">
          <h4>Columnas visibles</h4>
          <div class="colchecks" id="colChecks"></div>
          <div style="display:flex;justify-content:space-between;gap:8px;margin-top:12px"><button class="btn sm ghost" data-act="colreset">Restablecer</button><button class="btn sm primary" data-act="colclose">Listo</button></div>
        </div>
      </div>
      <div class="pop-anchor">
        <button class="btn" data-act="dates">${ICON.cal}<span id="dateLbl"></span></button>
        <div class="dropdown hidden" id="dateDd">
          <h4>Rango de fechas de creación</h4>
          <div class="grid2">
            <div class="field"><label>Desde</label><input type="date" class="input" id="dFrom"></div>
            <div class="field"><label>Hasta</label><input type="date" class="input" id="dTo"></div>
          </div>
          <div class="presets">
            <button class="chip-btn" data-preset="month">Este mes</button>
            <button class="chip-btn" data-preset="30">Últimos 30 días</button>
            <button class="chip-btn" data-preset="90">Últimos 90 días</button>
            <button class="chip-btn" data-preset="year">Este año</button>
            <button class="chip-btn" data-preset="clear">Todas</button>
          </div>
        </div>
      </div>
      <div class="pop-anchor">
        <button class="btn" data-act="filters">${ICON.filter}Filtros <span id="fCount"></span></button>
        <div class="dropdown hidden" id="filterDd">
          <h4>Filtrar tabla</h4>
          <div style="display:flex;flex-direction:column;gap:12px">
            <div class="field"><label>Origen</label><select class="input" id="fOrigen"><option value="">Todos</option>${ORIGENES.map(o => `<option>${esc(o)}</option>`).join('')}</select></div>
            <div class="field"><label>Servicio contratado</label><select class="input" id="fServ"><option value="">Todos</option>${SERVICIOS.map(o => `<option>${esc(o)}</option>`).join('')}</select></div>
            <label style="display:flex;align-items:center;gap:8px;font-weight:600;font-size:13px"><input type="checkbox" id="fSaldo" style="width:17px;height:17px;accent-color:var(--navy)"> Solo con saldo pendiente</label>
            <div style="display:flex;justify-content:space-between;gap:8px"><button class="btn sm ghost" data-act="fclear">Limpiar filtros</button><button class="btn sm primary" data-act="fclose">Aplicar</button></div>
          </div>
        </div>
      </div>
    </div>
    <div id="bulk"></div>
    <div class="table-wrap"><div class="table-scroll"><table class="dt">
      <thead id="cHead"></thead>
      <tbody id="cBody"></tbody>
    </table></div><div class="pager" id="cPager"></div></div>
  </section>`;
  const root = $('#clientes');
  $('#fOrigen').value = CS.origen; $('#fServ').value = CS.servicio; $('#fSaldo').checked = CS.saldo;
  $('#dFrom').value = CS.from; $('#dTo').value = CS.to;

  $('#cSearch').addEventListener('input', debounce(e => { CS.q = e.target.value; CS.page = 1; refreshClientes(); }, 180));
  $('#fOrigen').onchange = e => { CS.origen = e.target.value; CS.page = 1; refreshClientes(); };
  $('#fServ').onchange = e => { CS.servicio = e.target.value; CS.page = 1; refreshClientes(); };
  $('#fSaldo').onchange = e => { CS.saldo = e.target.checked; CS.page = 1; refreshClientes(); };
  $('#dFrom').onchange = e => { CS.from = e.target.value; CS.page = 1; refreshClientes(); };
  $('#dTo').onchange = e => { CS.to = e.target.value; CS.page = 1; refreshClientes(); };
  root.addEventListener('change', e => {
    if (e.target.id !== 'ckAll') return;
    const ids = pageSlice(clientFiltered()).map(c => c.id);
    ids.forEach(id => e.target.checked ? CS.sel.add(id) : CS.sel.delete(id));
    refreshClientes();
  });

  root.addEventListener('click', e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'new') return clientForm();
    if (act === 'export') return exportClientes();
    if (act === 'dates' || act === 'filters' || act === 'cols') {
      const id = { dates: 'dateDd', filters: 'filterDd', cols: 'colsDd' }[act];
      ['dateDd', 'filterDd', 'colsDd'].forEach(d => { if (d !== id) $('#' + d).classList.add('hidden'); });
      if (act === 'cols') drawColChecks();
      $('#' + id).classList.toggle('hidden'); return;
    }
    if (act === 'colclose') { $('#colsDd').classList.add('hidden'); return; }
    if (act === 'colreset') { setVisibleCols(CLIENT_COLS.filter(c => c.def).map(c => c.k)); drawColChecks(); refreshClientes(); return; }
    if (act === 'fclose') { $('#filterDd').classList.add('hidden'); return; }
    if (act === 'fclear') { CS.origen = CS.servicio = ''; CS.saldo = false; $('#fOrigen').value = ''; $('#fServ').value = ''; $('#fSaldo').checked = false; CS.page = 1; refreshClientes(); return; }
    if (act === 'bulk-del') return bulkDelete();
    if (act === 'bulk-clear') { CS.sel.clear(); refreshClientes(); return; }
    if (act === 'clear-demo') return clearDemo();
    const preset = e.target.closest('[data-preset]')?.dataset.preset;
    if (preset) {
      const t = new Date();
      if (preset === 'clear') CS.from = CS.to = '';
      else if (preset === 'month') { CS.from = localISO(new Date(t.getFullYear(), t.getMonth(), 1)); CS.to = todayISO(); }
      else if (preset === 'year') { CS.from = `${t.getFullYear()}-01-01`; CS.to = todayISO(); }
      else { const f = new Date(t); f.setDate(f.getDate() - +preset); CS.from = localISO(f); CS.to = todayISO(); }
      $('#dFrom').value = CS.from; $('#dTo').value = CS.to; CS.page = 1;
      $('#dateDd').classList.add('hidden'); refreshClientes(); return;
    }
    const tab = e.target.closest('[data-tab]');
    if (tab) { CS.tab = tab.dataset.tab; CS.page = 1; refreshClientes(); return; }
    const th = e.target.closest('th[data-sort]');
    if (th) { const k = th.dataset.sort; if (CS.sort === k) CS.dir *= -1; else { CS.sort = k; CS.dir = k === 'nombre' || k === 'origen' ? 1 : -1; } refreshClientes(); return; }
    const pg = e.target.closest('[data-pg]');
    if (pg) { CS.page = +pg.dataset.pg; refreshClientes(); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const more = e.target.closest('[data-more]');
    if (more) {
      const c = Store.data.clientes.find(x => x.id === more.dataset.more);
      popMenu(more, [
        { label: 'Editar', icon: 'edit', run: () => clientForm(c) },
        { label: 'Duplicar', icon: 'copy', run: () => clientForm({ ...c, id: null, nombre: c.nombre + ' (copia)' }, true) },
        '-',
        { label: 'Eliminar', icon: 'trash', danger: true, run: () => deleteClient(c) }
      ]);
      return;
    }
    if (e.target.closest('input[type=checkbox]')) return;
    const tr = e.target.closest('tr[data-id]');
    if (tr) clientForm(Store.data.clientes.find(x => x.id === tr.dataset.id));
  });
  root.addEventListener('change', e => {
    if (e.target.closest('#colChecks')) {
      setVisibleCols($$('#colChecks input:checked').map(i => i.value)); refreshClientes(); return;
    }
    const ck = e.target.closest('tr[data-id] input[type=checkbox]');
    if (ck) { const id = ck.closest('tr').dataset.id; ck.checked ? CS.sel.add(id) : CS.sel.delete(id); refreshClientes(); }
  });
  if (!window._ddBound) { document.addEventListener('pointerdown', closeDdOutside, true); window._ddBound = true; }
  refreshClientes();
}
function closeDdOutside(e) {
  if (current !== 'clientes') return;
  $$('#clientes .dropdown:not(.hidden)').forEach(dd => { if (!dd.parentElement.contains(e.target)) dd.classList.add('hidden'); });
}
const pageSlice = list => list.slice((CS.page - 1) * PAGE, CS.page * PAGE);

function refreshClientes() {
  if (current !== 'clientes' && !$('#clientes')) return;
  const all = clientFiltered(true);
  const counts = { all: all.length }; ESTATUS.forEach(s => counts[s.k] = all.filter(c => c.estatus === s.k).length);
  $('#cTabs').innerHTML = [{ k: 'all', tab: 'Todos' }, ...ESTATUS].map(s =>
    `<button class="tab ${CS.tab === s.k ? 'on' : ''}" data-tab="${s.k}">${esc(s.tab)} <span class="badge">${pad(counts[s.k])}</span></button>`).join('');
  $('#dateLbl').textContent = CS.from || CS.to ? `${fmtLong(CS.from) || '…'} – ${fmtLong(CS.to) || 'hoy'}` : 'Todas las fechas';
  const fc = (CS.origen ? 1 : 0) + (CS.servicio ? 1 : 0) + (CS.saldo ? 1 : 0);
  $('#fCount').innerHTML = fc ? `<span class="dot-count">${fc}</span>` : '';
  const hasDemo = Store.data.clientes.some(c => c.demo) || Store.data.board.columns.some(col => col.cards.some(k => k.demo));
  $('#demoNote').innerHTML = hasDemo ? `<span class="demo-note">Datos de ejemplo <button class="btn sm ghost" data-act="clear-demo">Limpiar</button></span>` : '';
  const cols = visibleCols();
  $('#cHead').innerHTML = `<tr><th class="ck"><input type="checkbox" id="ckAll" aria-label="Seleccionar todos"></th>
    <th class="sortable" data-sort="nombre">Nombre<span class="arr"></span></th>
    ${cols.map(c => `<th class="${c.sort ? 'sortable' : ''} ${c.right ? 'r' : ''}" ${c.sort ? `data-sort="${c.k}"` : ''}>${esc(c.l)}${c.sort ? '<span class="arr"></span>' : ''}</th>`).join('')}
    <th style="width:44px"></th></tr>`;
  $('#clientes table.dt').style.minWidth = Math.max(640, 320 + cols.reduce((a, c) => a + (c.w || 150), 0)) + 'px';
  $$('#clientes th[data-sort]').forEach(th => {
    const on = th.dataset.sort === CS.sort; th.classList.toggle('sorted', on);
    th.querySelector('.arr').textContent = on ? (CS.dir > 0 ? '↑' : '↓') : '↕';
  });

  const list = clientFiltered();
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  if (CS.page > pages) CS.page = pages;
  const rows = pageSlice(list);
  $('#cBody').innerHTML = rows.length ? rows.map(c => `
    <tr data-id="${esc(c.id)}" class="${CS.sel.has(c.id) ? 'sel' : ''}">
      <td class="ck"><input type="checkbox" ${CS.sel.has(c.id) ? 'checked' : ''} aria-label="Seleccionar"></td>
      <td><div class="cname"><b>${esc(c.nombre)}</b><small>${statusPill(c.estatus)}</small></div></td>
      ${cols.map(col => `<td data-l="${esc(col.l)}" class="${col.cls ? col.cls(c) : ''}">${col.render(c)}</td>`).join('')}
      <td class="act"><button class="icon-btn" data-more="${esc(c.id)}" aria-label="Acciones">${ICON.more}</button></td>
    </tr>`).join('')
    : `<tr><td colspan="${cols.length + 3}"><div class="empty">${ICON.inbox}<b>Sin resultados</b>${Store.data.clientes.length ? 'Ajusta la búsqueda o los filtros.' : 'Registra tu primer cliente con “Crear nuevo”.'}</div></td></tr>`;

  const ids = rows.map(c => c.id);
  const ckAll = $('#ckAll');
  ckAll.checked = ids.length > 0 && ids.every(id => CS.sel.has(id));
  ckAll.indeterminate = !ckAll.checked && ids.some(id => CS.sel.has(id));

  $('#bulk').innerHTML = CS.sel.size ? `<div class="bulkbar">${CS.sel.size} seleccionado${CS.sel.size > 1 ? 's' : ''}<span style="flex:1"></span>
    <button class="btn sm" data-act="export">${ICON.download}Exportar</button>
    <button class="btn sm danger" data-act="bulk-del">${ICON.trash}Eliminar</button>
    <button class="icon-btn" data-act="bulk-clear" aria-label="Quitar selección">${ICON.x}</button></div>` : '';

  // paginación
  const p = CS.page, nums = [];
  for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - p) <= 1 || (p <= 3 && i <= 4) || (p >= pages - 2 && i >= pages - 3)) nums.push(i);
  let html = '', prev = 0;
  nums.forEach(n => { if (n - prev > 1) html += `<span class="pg dots">…</span>`; html += `<button class="pg ${n === p ? 'on' : ''}" data-pg="${n}">${n}</button>`; prev = n; });
  $('#cPager').innerHTML = `
    <button class="btn sm" data-pg="${p - 1}" ${p <= 1 ? 'disabled' : ''}>${ICON.left}Anterior</button>
    <div class="pages">${html}</div>
    <button class="btn sm" data-pg="${p + 1}" ${p >= pages ? 'disabled' : ''}>Siguiente${ICON.right}</button>`;
}

function clientForm(c, isCopy) {
  const isNew = !c || isCopy;
  c = c ? { ...c } : { estatus: 'prospecto', origen: '', servicios: [], saldo: 0 };
  const sel = new Set(c.servicios || []);
  openModal({
    title: isNew ? 'Nuevo cliente' : 'Editar cliente', size: 'wide',
    body: `
      ${!isNew ? `<div class="meta-line">Creado ${fmtDate(c.creado)} · Modificado ${fmtDate(c.modificado)}</div>` : ''}
      <div class="grid2">
        <div class="field"><label>ID del cliente <span class="req">*</span></label><input class="input mono" name="cid" value="${esc(isNew ? nextClientId() : c.id)}" maxlength="30" autocapitalize="characters" spellcheck="false"><small class="meta-line">${isNew ? 'Generado con la fecha de hoy (ddmmaa-##); puedes cambiarlo.' : 'Puedes editarlo; se actualiza en actividades y reportes.'}</small></div>
        <div class="field"><label>Nombre / Proyecto <span class="req">*</span></label><input class="input" name="nombre" value="${esc(c.nombre)}" placeholder="Ej. Residencia Bosques de las Lomas" autofocus></div>
        <div class="field"><label>Estatus</label><select class="input" name="estatus">${ESTATUS.map(s => `<option value="${s.k}" ${c.estatus === s.k ? 'selected' : ''}>${s.l}</option>`).join('')}</select></div>
        <div class="field"><label>Origen</label><select class="input" name="origen"><option value="">Seleccionar…</option>${ORIGENES.map(o => `<option ${c.origen === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>
        <div class="field"><label>Contacto principal</label><input class="input" name="contacto" value="${esc(c.contacto)}" placeholder="Nombre de quien atiende"></div>
        <div class="field"><label>Teléfono</label><input class="input" name="telefono" type="tel" value="${esc(c.telefono)}"></div>
        <div class="field"><label>Correo</label><input class="input" name="email" type="email" value="${esc(c.email)}"></div>
        <div class="field"><label>Saldo pendiente (MXN)</label><input class="input" name="saldo" type="number" min="0" step="0.01" inputmode="decimal" value="${+c.saldo || 0}"></div>
        <div class="field span2"><label>Dirección del proyecto</label><input class="input" name="direccion" value="${esc(c.direccion)}"></div>
        <div class="field span2"><label>Servicios contratados</label><div class="toggle-chips" id="svcChips">${SERVICIOS.map(s => `<button type="button" class="tchip ${sel.has(s) ? 'on' : ''}" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>
        <div class="field span2"><label>Notas</label><textarea class="input" name="notas" placeholder="Preferencias, accesos, horarios, contacto de la administración…">${esc(c.notas)}</textarea></div>
      </div>`,
    foot: `${!isNew ? `<button class="btn danger left" data-del>${ICON.trash}Eliminar</button>` : ''}<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}Guardar</button>`,
    onMount(m, close) {
      m.querySelector('#svcChips').onclick = e => { const b = e.target.closest('.tchip'); if (!b) return; b.classList.toggle('on'); sel.has(b.dataset.s) ? sel.delete(b.dataset.s) : sel.add(b.dataset.s); };
      m.querySelector('[data-del]')?.addEventListener('click', async () => { close(); deleteClient(c); });
      m.querySelector('[data-save]').onclick = () => {
        const f = n => m.querySelector(`[name=${n}]`);
        const nombre = f('nombre').value.trim();
        if (!nombre) { f('nombre').classList.add('invalid'); f('nombre').focus(); return; }
        const cid = f('cid').value.trim();
        if (!cid) { f('cid').classList.add('invalid'); f('cid').focus(); toast('El ID no puede quedar vacío', true); return; }
        if (Store.data.clientes.some(x => x.id.toLowerCase() === cid.toLowerCase() && (isNew || x.id !== c.id))) { f('cid').classList.add('invalid'); f('cid').focus(); toast(`El ID ${cid} ya está asignado a otro cliente`, true); return; }
        const now = new Date().toISOString();
        const rec = {
          nombre, estatus: f('estatus').value, origen: f('origen').value, contacto: f('contacto').value.trim(),
          telefono: f('telefono').value.trim(), email: f('email').value.trim(), saldo: Math.max(0, parseFloat(f('saldo').value) || 0),
          direccion: f('direccion').value.trim(), servicios: SERVICIOS.filter(s => sel.has(s)), notas: f('notas').value.trim(), modificado: now
        };
        if (isNew) { Store.data.clientes.unshift({ id: cid, creado: now, ...rec }); toast('Cliente registrado'); }
        else {
          const i = Store.data.clientes.findIndex(x => x.id === c.id);
          Store.data.clientes[i] = { ...Store.data.clientes[i], ...rec, id: cid, demo: false };
          if (cid !== c.id) renameClientRefs(c.id, cid);
          toast('Cambios guardados');
        }
        Store.save('clientes'); close(); refreshClientes();
      };
    }
  });
}
function renameClientRefs(oldId, newId) {
  let b = false, r = false;
  Store.data.board.columns.forEach(col => col.cards.forEach(k => { if (k.clienteId === oldId) { k.clienteId = newId; b = true; } }));
  Store.data.reportes.forEach(x => { if (x.data && x.data.clienteId === oldId) { x.data.clienteId = newId; r = true; } });
  if (CS.sel.delete(oldId)) CS.sel.add(newId);
  if (b) Store.save('board'); if (r) Store.save('reportes');
}
async function deleteClient(c) {
  if (!await confirmDialog('Eliminar cliente', `¿Eliminar <b>${esc(c.nombre)}</b> (${esc(c.id)})? Esta acción no se puede deshacer.`)) return;
  Store.data.clientes = Store.data.clientes.filter(x => x.id !== c.id); CS.sel.delete(c.id);
  Store.save('clientes'); refreshClientes(); toast('Cliente eliminado');
}
async function bulkDelete() {
  const n = CS.sel.size;
  if (!await confirmDialog('Eliminar clientes', `¿Eliminar ${n} cliente${n > 1 ? 's' : ''} seleccionado${n > 1 ? 's' : ''}? Esta acción no se puede deshacer.`)) return;
  Store.data.clientes = Store.data.clientes.filter(x => !CS.sel.has(x.id)); CS.sel.clear();
  Store.save('clientes'); refreshClientes(); toast(`${n} eliminado${n > 1 ? 's' : ''}`);
}
async function clearDemo() {
  if (!await confirmDialog('Limpiar datos de ejemplo', 'Se eliminarán los clientes y actividades de ejemplo. Lo que hayas capturado o editado se conserva.', 'Limpiar')) return;
  Store.data.clientes = Store.data.clientes.filter(c => !c.demo);
  Store.data.board.columns.forEach(col => col.cards = col.cards.filter(k => !k.demo));
  Store.data.proyectos = Store.data.proyectos.filter(p => !p.demo);
  Store.save('clientes'); Store.save('board'); Store.save('proyectos'); isSchema2() ? refreshClientes2() : refreshClientes(); toast('Datos de ejemplo eliminados');
}
function exportClientes() {
  const list = CS.sel.size ? Store.data.clientes.filter(c => CS.sel.has(c.id)) : clientFiltered();
  const head = ['ID', 'Nombre', 'Estatus', 'Creado el', 'Última modificación', 'Origen', 'Servicios contratados', 'Saldo pendiente', 'Contacto', 'Teléfono', 'Correo', 'Dirección', 'Notas'];
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = list.map(c => [c.id, c.nombre, ESTATUS.find(s => s.k === c.estatus)?.l, fmtDate(c.creado), fmtDate(c.modificado), c.origen, (c.servicios || []).join(', '), (+c.saldo || 0).toFixed(2), c.contacto, c.telefono, c.email, c.direccion, c.notas].map(q).join(','));
  download(`clientes_${todayISO()}.csv`, new Blob(['﻿' + [head.map(q).join(','), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  toast(`Exportando ${list.length} cliente${list.length !== 1 ? 's' : ''}`);
}

/* ================= ACTIVIDADES (Kanban) ================= */
const AS = { q: '', resp: '', tipo: '' };
function renderActividades(stage) {
  stage.innerHTML = `
  <section class="panel board-panel" id="actividades">
    <div class="view-head">
      <div><h1>Actividades</h1><p>Visitas técnicas, levantamientos, instalaciones y reuniones del equipo de integraciones.</p></div>
      <div class="actions"><button class="btn" data-act="addcol">${ICON.plus}Columna</button><button class="btn primary" data-act="newcard">${ICON.plus}Nueva actividad</button></div>
    </div>
    <div class="toolbar">
      <div class="search">${ICON.search}<input class="input" id="aSearch" placeholder="Buscar actividad o cliente…" value="${esc(AS.q)}"></div>
      <select class="input" id="aResp" style="width:auto;min-width:160px"><option value="">Todo el equipo</option>${teamNames().map(p => `<option ${AS.resp === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>
      <select class="input" id="aTipo" style="width:auto;min-width:170px"><option value="">Todos los tipos</option>${TIPOS.map(t => `<option ${AS.tipo === t.k ? 'selected' : ''}>${esc(t.k)}</option>`).join('')}</select>
    </div>
    <div class="board" id="board"></div>
  </section>`;
  const root = $('#actividades');
  $('#aSearch').addEventListener('input', debounce(e => { AS.q = e.target.value; drawBoard(); }, 150));
  $('#aResp').onchange = e => { AS.resp = e.target.value; drawBoard(); };
  $('#aTipo').onchange = e => { AS.tipo = e.target.value; drawBoard(); };
  root.addEventListener('click', e => {
    if (dragJustEnded) return;
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'addcol') return addColumn();
    if (act === 'newcard') return cardForm(null, Store.data.board.columns[0]?.id);
    const add = e.target.closest('[data-addcard]'); if (add) return cardForm(null, add.dataset.addcard);
    const cm = e.target.closest('[data-colmenu]'); if (cm) return colMenu(cm, cm.dataset.colmenu);
    const ct = e.target.closest('[data-rename]'); if (ct) return renameColumn(ct.dataset.rename);
    const ring = e.target.closest('[data-ring]');
    if (ring) { const id = ring.closest('.kcard').dataset.id, { card: k } = findCard(id); setCardDone(id, !k.done); return; }
    const card = e.target.closest('.kcard'); if (card) { const { col, card: k } = findCard(card.dataset.id); cardForm(k, col.id); }
  });
  initDnD($('#board'));
  drawBoard();
}
function findCard(id) { for (const col of Store.data.board.columns) { const card = col.cards.find(k => k.id === id); if (card) return { col, card }; } return {}; }
function cardVisible(k) {
  if (AS.resp && !(k.responsables || []).includes(AS.resp)) return false;
  if (AS.tipo && k.tipo !== AS.tipo) return false;
  const q = AS.q.trim().toLowerCase();
  if (q && ![k.title, k.clienteTxt, clientName(k.clienteId), k.notas, k.direccion].join(' ').toLowerCase().includes(q)) return false;
  return true;
}
const clientName = id => Store.data.clientes.find(c => c.id === id)?.nombre || '';
function drawBoard() {
  const b = $('#board');
  if (!b) { if (current === 'proyectos' && $('#proyecto, #proyectos')) renderProyectos($('#stage')); return; }
  const sl = b.scrollLeft, today = todayISO();
  b.innerHTML = Store.data.board.columns.map(col => {
    const cards = col.cards.filter(cardVisible);
    const ct = tintStyle(col.color);
    return `<div class="kcol ${ct ? 'tinted' : ''}" data-col="${col.id}" style="${ct}">
      <div class="khead"><h3><span class="t" data-rename="${col.id}" title="Clic para renombrar">${esc(col.name)}</span><span class="badge">${col.cards.length}</span></h3>
        <button class="icon-btn" data-colmenu="${col.id}" aria-label="Opciones de columna">${ICON.more}</button></div>
      <div class="klist">${cards.map(k => {
        const cname = clientName(k.clienteId) || k.clienteTxt;
        const late = !col.done && !k.done && k.fecha && k.fecha < today;
        const kt = tintStyle(k.color);
        const reps = (k.reportIds || []).map(id => Store.data.reportes.find(r => r.id === id)).filter(Boolean);
        const isDone = !!(k.done || col.done);
        return `<article class="kcard ${isDone ? 'done' : ''} ${kt ? 'tinted' : ''}" data-id="${k.id}" style="${kt}">
          <div class="kt"><button class="ring" data-ring aria-label="${isDone ? 'Desmarcar como lista' : 'Marcar como lista'}" title="${isDone ? 'Lista' : 'Marcar como lista'}">${ICON.check}</button><b>${esc(k.title)}</b></div>
          ${cname ? `<div class="kclient">${ICON.building}${esc(cname)}</div>` : ''}
          <div class="kmeta">
            ${k.tipo ? `<span class="ktag"><i style="background:${tipoColor(k.tipo)}"></i>${esc(k.tipo)}</span>` : ''}
            ${k.fecha ? `<span class="ktag ${late ? 'late' : ''}">${ICON.cal}${fmtShort(k.fecha)}${k.hora ? ' · ' + esc(k.hora) : ''}</span>` : ''}
            ${k.proyectoId && projById(k.proyectoId) ? `<span class="ktag proj" title="${esc(projById(k.proyectoId).nombre)}">${ICON.folder}${esc(projById(k.proyectoId).codigo)}</span>` : ''}
            ${reps.length ? `<span class="ktag rep" title="${esc(reps.map(r => r.folio).join(', '))}">${ICON.pdf}${reps.length > 1 ? reps.length + ' reportes' : esc(reps[0].folio || 'Reporte')}</span>` : ''}
            <span class="kpeople">${(k.responsables || []).slice(0, 3).map(p => `<span style="background:${hashColor(p)}" title="${esc(p)}">${esc(initials(p))}</span>`).join('')}</span>
          </div></article>`;
      }).join('')}</div>
      <button class="kadd" data-addcard="${col.id}">${ICON.plus}Nueva actividad</button>
    </div>`;
  }).join('') + `<button class="kcol-add" data-act="addcol">${ICON.plus}Agregar columna</button>`;
  b.scrollLeft = sl;
}

/* Drag & drop con Pointer Events (mouse, touch, pluma) */
let dragJustEnded = false;
function initDnD(board) {
  board.addEventListener('pointerdown', e => {
    const card = e.target.closest('.kcard');
    if (!card || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const sx = e.clientX, sy = e.clientY, touch = e.pointerType !== 'mouse';
    let dragging = false, timer = null, ghost, ph, offX, offY, lx = sx, ly = sy, raf = null;
    const id = card.dataset.id;
    if (touch) timer = setTimeout(() => start(lx, ly), 300);

    function start(x, y) {
      dragging = true;
      const r = card.getBoundingClientRect(); offX = x - r.left; offY = y - r.top;
      ghost = card.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r.width + 'px';
      document.body.appendChild(ghost);
      ph = document.createElement('div'); ph.className = 'kph'; ph.style.height = r.height + 'px';
      card.after(ph); card.style.display = 'none'; card.classList.add('dragging');
      document.body.classList.add('dragging');
      try { navigator.vibrate && navigator.vibrate(12); } catch (_) {}
      move(x, y); autoScroll();
    }
    function move(x, y) {
      ghost.style.transform = `translate(${x - offX}px,${y - offY}px) rotate(1.5deg)`;
      const el = document.elementFromPoint(x, y);
      const list = el && el.closest('.kcol')?.querySelector('.klist');
      if (!list) return;
      let before = null;
      for (const c of list.querySelectorAll('.kcard:not(.dragging)')) { const r = c.getBoundingClientRect(); if (y < r.top + r.height / 2) { before = c; break; } }
      if (before) { if (ph.nextSibling !== before) list.insertBefore(ph, before); }
      else if (list.lastElementChild !== ph) list.appendChild(ph);
    }
    function autoScroll() {
      if (!dragging) return;
      const r = board.getBoundingClientRect(), edge = 60;
      if (lx < r.left + edge) board.scrollLeft -= 12; else if (lx > r.right - edge) board.scrollLeft += 12;
      const list = ph.parentElement;
      if (list) { const lr = list.getBoundingClientRect(); if (ly < lr.top + 40) list.scrollTop -= 10; else if (ly > lr.bottom - 40) list.scrollTop += 10; }
      raf = requestAnimationFrame(autoScroll);
    }
    function onMove(ev) {
      lx = ev.clientX; ly = ev.clientY;
      if (!dragging) {
        const dist = Math.hypot(lx - sx, ly - sy);
        if (touch) { if (dist > 8) cleanup(); }
        else if (dist > 5) start(lx, ly);
        return;
      }
      ev.preventDefault(); move(lx, ly);
    }
    function onTouchMove(ev) { if (dragging) ev.preventDefault(); }
    function onUp() {
      if (dragging) {
        const list = ph.parentElement, toColId = list.closest('.kcol').dataset.col;
        // índice real considerando tarjetas ocultas por filtros
        const prevCard = ph.previousElementSibling?.closest('.kcard');
        const { col: from } = findCard(id);
        const k = from.cards.splice(from.cards.findIndex(x => x.id === id), 1)[0];
        const to = Store.data.board.columns.find(c => c.id === toColId);
        let idx = 0;
        if (prevCard) idx = to.cards.findIndex(x => x.id === prevCard.dataset.id) + 1;
        to.cards.splice(idx, 0, k);
        if (from.id !== to.id) { k.demo = false; k.movedAt = new Date().toISOString(); }
        Store.save('board');
        if (to.done && !k.done) setTimeout(() => setCardDone(k.id, true, { noMove: true }), 0);
        dragJustEnded = true; setTimeout(() => dragJustEnded = false, 50);
        if (from.id !== to.id) toast(`Movida a “${to.name}”`);
      }
      cleanup(true);
    }
    function cleanup(redraw) {
      clearTimeout(timer); cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onCancel);
      document.removeEventListener('touchmove', onTouchMove);
      if (dragging) { ghost.remove(); ph.remove(); document.body.classList.remove('dragging'); if (redraw) drawBoard(); else { card.style.display = ''; card.classList.remove('dragging'); } }
      dragging = false;
    }
    function onCancel() { cleanup(false); }
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    document.addEventListener('touchmove', onTouchMove, { passive: false });
  });
  board.addEventListener('contextmenu', e => { if (e.target.closest('.kcard')) e.preventDefault(); });
}

async function addColumn() {
  const name = await promptDialog('Nueva columna', 'Nombre de la columna');
  if (!name) return;
  Store.data.board.columns.push({ id: uid(), name, color: COL_DEFAULTS[Store.data.board.columns.length % COL_DEFAULTS.length], cards: [] });
  Store.save('board'); drawBoard();
  const b = $('#board'); b.scrollTo({ left: b.scrollWidth, behavior: 'smooth' });
}
async function renameColumn(id) {
  const col = Store.data.board.columns.find(c => c.id === id);
  const name = await promptDialog('Renombrar columna', 'Nombre', col.name);
  if (!name) return; col.name = name; Store.save('board'); drawBoard();
}
function colMenu(anchor, id) {
  const cols = Store.data.board.columns, i = cols.findIndex(c => c.id === id), col = cols[i];
  popMenu(anchor, [
    { label: 'Nueva actividad aquí', icon: 'plus', run: () => cardForm(null, id) },
    { label: 'Renombrar', icon: 'edit', run: () => renameColumn(id) },
    { label: 'Color', icon: 'wand', run: () => colorPicker(col) },
    { label: col.done ? 'Desmarcar como “completada”' : 'Marcar como columna de completadas', icon: 'report', run: () => { col.done = !col.done; Store.save('board'); drawBoard(); } },
    '-',
    { label: 'Mover a la izquierda', icon: 'left', disabled: i === 0, run: () => { [cols[i - 1], cols[i]] = [cols[i], cols[i - 1]]; Store.save('board'); drawBoard(); } },
    { label: 'Mover a la derecha', icon: 'right', disabled: i === cols.length - 1, run: () => { [cols[i + 1], cols[i]] = [cols[i], cols[i + 1]]; Store.save('board'); drawBoard(); } },
    '-',
    { label: 'Eliminar columna', icon: 'trash', danger: true, run: () => deleteColumn(id) }
  ]);
}
const swatchesHTML = cur => `<div class="swatches">${PALETTE.map(p => `<button type="button" class="swatch ${p.k === 'none' ? 'none' : ''} ${pal(cur).k === p.k ? 'on' : ''}" data-c="${p.k}" title="${p.l}" style="--pbg:${p.bg || '#fff'};--pbd:${p.bd || '#dfe3ea'};--pdot:${p.dot}"></button>`).join('')}</div>`;
function colorPicker(col) {
  openModal({
    title: 'Color de la columna', size: 'narrow',
    body: `<p class="meta-line">Se aplica a toda la columna.</p>${swatchesHTML(col.color)}`,
    onMount(m, close) { m.querySelector('.swatches').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; col.color = b.dataset.c; Store.save('board'); drawBoard(); close(); }; }
  });
}
async function deleteColumn(id) {
  const cols = Store.data.board.columns;
  if (cols.length <= 1) return toast('Debe existir al menos una columna', true);
  const i = cols.findIndex(c => c.id === id), col = cols[i];
  const target = cols[i === 0 ? 1 : 0];
  const msg = col.cards.length
    ? `La columna <b>${esc(col.name)}</b> tiene ${col.cards.length} actividad${col.cards.length > 1 ? 'es' : ''}. Se moverán a <b>${esc(target.name)}</b>.`
    : `¿Eliminar la columna <b>${esc(col.name)}</b>?`;
  if (!await confirmDialog('Eliminar columna', msg)) return;
  target.cards.push(...col.cards); cols.splice(i, 1); Store.save('board'); drawBoard(); toast('Columna eliminada');
}
function cardForm(k, colId, preset = {}) {
  const isNew = !k;
  k = k ? { ...k, reportIds: [...(k.reportIds || [])] } : { title: '', tipo: 'Visita técnica', clienteId: '', clienteTxt: '', fecha: todayISO(), hora: '', responsables: [], direccion: '', notas: '', color: 'none', reportIds: [] };
  if (!k.id && preset.proyectoId) { k.proyectoId = preset.proyectoId; const pj = Store.data.proyectos.find(x => x.id === preset.proyectoId); if (pj && !k.clienteId) k.clienteId = pj.clienteId || ''; if (pj && !k.direccion) k.direccion = pj.direccion || ''; }
  const proyectos = Store.data.proyectos.filter(x => x.estatus !== 'cerrado' || x.id === k.proyectoId);
  const sysOpts = pid => { const pj = Store.data.proyectos.find(x => x.id === pid); return `<option value="">— General del proyecto —</option>` + ((pj && pj.sistemas) || []).map(s => `<option value="${s.id}" ${k.sistemaId === s.id ? 'selected' : ''}>${esc(s.nombre)}</option>`).join(''); };
  const wasDone = !!k.done;
  if (k.moveTo === undefined) k.moveTo = (Store.data.board.columns.find(c => c.done) || {}).id || '';
  let notify = !!k.notify;
  const notifyUsers = new Set(k.notifyUsers || []);
  let cardId = k.id || null;
  const resp = new Set(k.responsables || []);
  let color = k.color || 'none';
  const cols = Store.data.board.columns;
  const clientes = [...Store.data.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre));
  const respU = new Set(k.responsablesU || []);
  const origU = new Set(k.responsablesU || []);
  const syncLegacyU = () => DIR_CACHE.forEach(u => { if (resp.has(u.name) && !respU.has(u.username)) { respU.add(u.username); if (k.id && !k.responsablesU) origU.add(u.username); } });
  syncLegacyU();
  const customNames = () => Store.data.config.equipo.filter(n => !DIR_CACHE.some(u => normKey(u.name) === normKey(n)));
  const peopleChips = () => `
    <div class="pgroup"><span class="pgroup-l">${ICON.lock.replace('width="20" height="20"', 'width="12" height="12"')} Usuarios del sistema</span>
      ${DIR_CACHE.length ? DIR_CACHE.map(u => `<span class="pchip user ${respU.has(u.username) ? 'on' : ''}"><button type="button" class="pn" data-u="${esc(u.username)}" title="@${esc(u.username)} · recibe aviso en la campana">${esc(u.name || u.username)}</button></span>`).join('') : '<span class="meta-line">Cargando…</span>'}</div>
    <div class="pgroup"><span class="pgroup-l">Otros responsables (sin usuario)</span>
      ${customNames().map(p => `<span class="pchip ${resp.has(p) ? 'on' : ''}"><button type="button" class="pn" data-p="${esc(p)}">${esc(p)}</button><button type="button" class="pm" data-pmenu="${esc(p)}" aria-label="Opciones de ${esc(p)}">${ICON.vdots}</button></span>`).join('')}
      <button type="button" class="tchip" data-addp>+ Agregar</button></div>`;
  const repLinksHTML = () => {
    const linked = k.reportIds.map(id => Store.data.reportes.find(r => r.id === id)).filter(Boolean);
    const avail = Store.data.reportes.filter(r => !k.reportIds.includes(r.id));
    return `<div class="replinks">${linked.map(r => `
      <div class="replink"><span class="ri">${ICON.pdf}</span><span class="rt"><b>${esc(r.folio || 'Sin folio')}</b><small>${fmtDate(r.fecha)} · ${esc(r.asunto || r.tipo)}</small></span>
        ${false ? `<button type="button" class="icon-btn" data-ropen="${r.id}" title="Abrir reporte">${ICON.open}</button>
        <button type="button" class="icon-btn" data-rdl="${r.id}" title="Descargar PDF">${ICON.download}</button>` : ''}
        <button type="button" class="icon-btn danger" data-runlink="${r.id}" title="Desvincular">${ICON.unlink}</button></div>`).join('') || '<span class="meta-line">Sin reportes vinculados.</span>'}</div>
      <div class="replink-add">
        <select class="input" id="repSel"><option value="">${avail.length ? 'Vincular reporte existente…' : 'No hay otros reportes guardados'}</option>${avail.map(r => `<option value="${r.id}">${esc(r.folio || 'Sin folio')} · ${fmtDate(r.fecha)} · ${esc(r.codigo || r.asunto || '')}</option>`).join('')}</select>
        ${false ? `<button type="button" class="btn" data-newrep>${ICON.plus}Crear reporte</button>` : ''}
      </div>`;
  };
  openModal({
    title: isNew ? 'Nueva actividad' : 'Editar actividad', size: 'wide',
    body: `<div class="grid2">
      <div class="field span2"><label>Título <span class="req">*</span></label><input class="input" name="title" value="${esc(k.title)}" placeholder="Ej. Visita técnica — falla en audio de terraza" autofocus></div>
      <div class="field"><label>Tipo</label><select class="input" name="tipo">${TIPOS.map(t => `<option ${k.tipo === t.k ? 'selected' : ''}>${esc(t.k)}</option>`).join('')}</select></div>
      <div class="field"><label>Columna</label><select class="input" name="col">${cols.map(c => `<option value="${c.id}" ${c.id === colId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
      <div class="field"><label>Proyecto</label><select class="input" name="proyectoId"><option value="">— Sin proyecto —</option>${proyectos.map(x => `<option value="${x.id}" ${k.proyectoId === x.id ? 'selected' : ''}>${esc(x.codigo)} · ${esc(x.nombre)}</option>`).join('')}</select></div>
      <div class="field"><label>Sistema</label><select class="input" name="sistemaId" ${k.proyectoId ? '' : 'disabled'}>${sysOpts(k.proyectoId)}</select></div>
      <div class="field span2"><label>Cliente</label><select class="input" name="clienteId"><option value="">— Sin cliente registrado —</option>${clientes.map(c => `<option value="${esc(c.id)}" ${k.clienteId === c.id ? 'selected' : ''}>${esc(clientLabel(c))}</option>`).join('')}</select></div>
      <div class="field span2" id="ctxtWrap" ${k.clienteId ? 'hidden' : ''}><label>Cliente / lugar (texto libre)</label><input class="input" name="clienteTxt" value="${esc(k.clienteTxt)}" placeholder="Si aún no está dado de alta"></div>
      <div class="field"><label>Fecha</label><input class="input" type="date" name="fecha" value="${esc(k.fecha)}"></div>
      <div class="field"><label>Hora</label><input class="input" type="time" name="hora" value="${esc(k.hora)}"></div>
      <div class="field span2"><label>Responsables</label><div class="toggle-chips" id="pChips">${peopleChips()}</div></div>
      <div class="field span2"><label>Dirección</label><input class="input" name="direccion" value="${esc(k.direccion)}" placeholder="Calle, número, colonia, referencias de acceso"></div>
      <div class="field span2"><label>Notas</label><textarea class="input" name="notas">${esc(k.notas)}</textarea></div>
      <div class="field span2 hidden"><label>Reportes de visita</label><div id="repLinks">${repLinksHTML()}</div></div>
      <div class="field span2"><label>Color de la tarjeta</label><div id="cardSw">${swatchesHTML(color)}</div></div>
      <div class="field span2 done-box">
        <label class="switch"><input type="checkbox" name="done" ${k.done ? 'checked' : ''}><span class="sw"></span><span>Marcar como <b>Lista</b>${k.doneAt ? ` <span class="meta-line">· ${fmtDate(k.doneAt)}</span>` : ''}</span></label>
        <div class="grid2" style="margin-top:12px">
          <div class="field"><label>Al marcar como Lista, mover a</label><select class="input" name="moveTo"><option value="">No mover la tarjeta</option>${cols.map(c => `<option value="${c.id}" ${k.moveTo === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
          <div class="field"><label>Notificar usuarios</label><div class="seg" id="notifSeg"><button type="button" data-n="0" class="${notify ? '' : 'on'}">No</button><button type="button" data-n="1" class="${notify ? 'on' : ''}">Sí</button></div></div>
          <div class="field span2" id="notifWrap" ${notify ? '' : 'hidden'}><label>¿A quién notificar?</label><div class="userchecks" id="notifUsers"><span class="meta-line">Cargando usuarios…</span></div><small class="meta-line">Recibirán un aviso en la campana cuando la tarea se marque como Lista.</small></div>
        </div>
      </div>
    </div>`,
    foot: `${!isNew ? `<button class="btn danger left" data-del>${ICON.trash}Eliminar</button>` : ''}<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}Guardar</button>`,
    onMount(m, close) {
      const f = n => m.querySelector(`[name=${n}]`);
      const redrawPeople = () => { m.querySelector('#pChips').innerHTML = peopleChips(); };
      const redrawReps = () => { m.querySelector('#repLinks').innerHTML = repLinksHTML(); };
      f('clienteId').onchange = e => { m.querySelector('#ctxtWrap').hidden = !!e.target.value; };
      f('proyectoId').onchange = e => {
        const pid = e.target.value; f('sistemaId').innerHTML = sysOpts(pid); f('sistemaId').disabled = !pid;
        const pj = Store.data.proyectos.find(x => x.id === pid);
        if (pj && pj.clienteId && !f('clienteId').value) { f('clienteId').value = pj.clienteId; m.querySelector('#ctxtWrap').hidden = true; }
        if (pj && pj.direccion && !f('direccion').value) f('direccion').value = pj.direccion;
      };
      m.querySelector('#notifSeg').onclick = e => {
        const b = e.target.closest('[data-n]'); if (!b) return;
        notify = b.dataset.n === '1';
        $$('#notifSeg button', m).forEach(x => x.classList.toggle('on', x === b));
        m.querySelector('#notifWrap').hidden = !notify;
      };
      Api.directory().then(list => {
        const box = m.querySelector('#notifUsers'); if (!box) return;
        const users = list.filter(u => u.username !== ME.username && (u.role === 'admin' || (u.modules || []).includes('actividades')));
        box.innerHTML = users.length ? users.map(u => `<label class="ucheck"><input type="checkbox" value="${esc(u.username)}" ${notifyUsers.has(u.username) ? 'checked' : ''}><span class="avatar" style="background:${hashColor(u.username)}">${esc(initials(u.name || u.username))}</span><span><b>${esc(u.name || u.username)}</b><small>@${esc(u.username)}</small></span></label>`).join('')
          : '<span class="meta-line">No hay otros usuarios con acceso a Actividades. Créalos en Usuarios.</span>';
        box.onchange = e => { const c = e.target; if (c.type === 'checkbox') c.checked ? notifyUsers.add(c.value) : notifyUsers.delete(c.value); };
      }).catch(() => { const box = m.querySelector('#notifUsers'); if (box) box.innerHTML = '<span class="meta-line">No se pudo cargar la lista de usuarios.</span>'; });
      m.querySelector('#cardSw').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; color = b.dataset.c; $$('#cardSw .swatch', m).forEach(x => x.classList.toggle('on', x === b)); };

      m.querySelector('#pChips').onclick = async e => {
        const pm = e.target.closest('[data-pmenu]');
        if (pm) {
          const name = pm.dataset.pmenu;
          popMenu(pm, [
            { label: 'Editar', icon: 'edit', run: () => editPerson(name) },
            { label: 'Borrar', icon: 'trash', danger: true, run: () => deletePerson(name) }
          ]);
          return;
        }
        if (e.target.closest('[data-addp]')) {
          const n = await promptDialog('Agregar integrante', 'Nombre');
            if (n && DIR_CACHE.some(u => normKey(u.name) === normKey(n))) { toast(`${n} ya es usuario del sistema; selecciónalo arriba`, true); return; }
          if (n && !Store.data.config.equipo.includes(n)) { Store.data.config.equipo.push(n); Store.save('config'); }
          if (n) resp.add(n);
          redrawPeople(); return;
        }
        const bu = e.target.closest('[data-u]');
        if (bu) {
          const u = DIR_CACHE.find(x => x.username === bu.dataset.u); if (!u) return;
          if (respU.has(u.username)) { respU.delete(u.username); resp.delete(u.name); } else { respU.add(u.username); resp.add(u.name); }
          bu.parentElement.classList.toggle('on', respU.has(u.username)); return;
        }
        const b = e.target.closest('[data-p]'); if (!b) return;
        resp.has(b.dataset.p) ? resp.delete(b.dataset.p) : resp.add(b.dataset.p);
        b.parentElement.classList.toggle('on', resp.has(b.dataset.p));
      };
      loadDirectory().then(() => { syncLegacyU(); if (document.body.contains(m)) redrawPeople(); });
      async function editPerson(name) {
        const n = await promptDialog('Editar integrante', 'Nombre', name);
        if (!n || n === name) return;
        if (Store.data.config.equipo.includes(n)) return toast('Ya existe un integrante con ese nombre', true);
        const eq = Store.data.config.equipo; eq[eq.indexOf(name)] = n;
        Store.data.board.columns.forEach(c => c.cards.forEach(x => { x.responsables = (x.responsables || []).map(r => r === name ? n : r); }));
        if (resp.delete(name)) resp.add(n);
        if (AS.resp === name) AS.resp = n;
        Store.save('config'); Store.save('board'); redrawPeople(); drawBoard(); refreshRespFilter(); toast('Integrante actualizado');
      }
      async function deletePerson(name) {
        const used = Store.data.board.columns.reduce((a, c) => a + c.cards.filter(x => (x.responsables || []).includes(name)).length, 0);
        if (!await confirmDialog('Borrar integrante', `¿Borrar a <b>${esc(name)}</b> del equipo?${used ? ` Se quitará de ${used} actividad${used > 1 ? 'es' : ''}.` : ''}`, 'Borrar')) return;
        Store.data.config.equipo = Store.data.config.equipo.filter(p => p !== name);
        Store.data.board.columns.forEach(c => c.cards.forEach(x => { x.responsables = (x.responsables || []).filter(r => r !== name); }));
        resp.delete(name); if (AS.resp === name) AS.resp = '';
        Store.save('config'); Store.save('board'); redrawPeople(); drawBoard(); refreshRespFilter(); toast('Integrante borrado');
      }

      m.querySelector('#repLinks').addEventListener('change', e => {
        if (e.target.id === 'repSel' && e.target.value) { k.reportIds.push(e.target.value); redrawReps(); }
      });
      m.querySelector('#repLinks').addEventListener('click', e => {
        const o = e.target.closest('[data-ropen]'), dl = e.target.closest('[data-rdl]'), ul = e.target.closest('[data-runlink]');
        if (o) { if (save(true)) { close(); openReport(o.dataset.ropen); } return; }
        if (dl) { downloadReport(dl.dataset.rdl); return; }
        if (ul) { k.reportIds = k.reportIds.filter(x => x !== ul.dataset.runlink); redrawReps(); return; }
        if (e.target.closest('[data-newrep]')) {
          if (!save(true)) return;
          close();
          const { card } = findCard(cardId);
          R = newReport();
          const c = Store.data.clientes.find(x => x.id === card.clienteId);
          R.codigo = (c?.nombre || card.clienteTxt || '').toUpperCase(); R.clienteId = card.clienteId || '';
          R.asunto = card.title; R.descripcion = card.notas || '';
          R.participantes = (card.responsables || []).join(' / ');
          R.cardId = cardId;
          R.tipo = card.tipo === 'Levantamiento' ? 'Reporte de Levantamiento' : card.tipo === 'Mantenimiento' ? 'Reporte de Mantenimiento' : 'Reporte de Visita Técnica';
          saveDraft(); go('reporte');
          toast('Reporte vinculado a la actividad');
        }
      });
      m.querySelector('[data-del]')?.addEventListener('click', async () => {
        if (!await confirmDialog('Eliminar actividad', `¿Eliminar “${esc(k.title)}”?`)) return;
        const { col } = findCard(k.id); col.cards = col.cards.filter(x => x.id !== k.id);
        Store.save('board'); close(); drawBoard(); toast('Actividad eliminada');
      });
      function save(silent) {
        const title = f('title').value.trim();
        if (!title) { f('title').classList.add('invalid'); f('title').focus(); toast('Escribe un título para la actividad', true); return false; }
        if (notify && !notifyUsers.size) { toast('Elige al menos un usuario a notificar o marca “No”', true); m.querySelector('#notifWrap').scrollIntoView({ block: 'center', behavior: 'smooth' }); return false; }
        const rec = { title, tipo: f('tipo').value, clienteId: f('clienteId').value, clienteTxt: f('clienteId').value ? '' : f('clienteTxt').value.trim(), fecha: f('fecha').value, hora: f('hora').value, responsables: [...resp], responsablesU: [...respU], direccion: f('direccion').value.trim(), notas: f('notas').value.trim(), color, reportIds: [...k.reportIds], proyectoId: f('proyectoId').value, sistemaId: f('proyectoId').value ? f('sistemaId').value : '', moveTo: f('moveTo').value, notify, notifyUsers: notify ? [...notifyUsers] : [], updated: new Date().toISOString() };
        const wantDone = f('done').checked;
        const toCol = cols.find(c => c.id === f('col').value);
        if (!cardId) { cardId = uid(); toCol.cards.push({ id: cardId, created: new Date().toISOString(), ...rec }); if (!silent) toast('Actividad creada'); }
        else {
          const { col } = findCard(cardId); const idx = col.cards.findIndex(x => x.id === cardId);
          const merged = { ...col.cards[idx], ...rec, demo: false };
          if (col.id === toCol.id) col.cards[idx] = merged; else { col.cards.splice(idx, 1); toCol.cards.push(merged); }
          if (!silent) toast('Actividad actualizada');
        }
        // Aviso a los usuarios del sistema recién asignados como responsables
        const nuevos = [...respU].filter(u => !origU.has(u) && u !== ME.username);
        if (nuevos.length) {
          Api.notif.send({ to: nuevos, title: `Actividad asignada - ${title}`, body: `${ME.name || ME.username} te asignó la actividad ${title}, da clic aquí para más detalles`, link: { type: 'card', id: cardId } })
            .then(r => toast(`Se avisó a ${r.sent} responsable${r.sent === 1 ? '' : 's'}`)).catch(() => toast('No se pudo avisar a los responsables', true));
          nuevos.forEach(u => origU.add(u));
        }
        if (wantDone !== !!(findCard(cardId).card || {}).done) setCardDone(cardId, wantDone);
        else { Store.save('board'); drawBoard(); }
        return true;
      }
      m.querySelector('[data-save]').onclick = () => { if (save(false)) close(); };
    }
  });
}
/* Marca/desmarca una actividad como Lista: mueve a la columna elegida y notifica */
function setCardDone(id, done, opts = {}) {
  const { col, card } = findCard(id); if (!card) return;
  const was = !!card.done;
  card.done = !!done;
  if (done && !was) {
    card.doneAt = new Date().toISOString(); card.doneBy = ME.username; card.demo = false;
    const pj = card.proyectoId && projById(card.proyectoId);
    if (pj && pj.estatus === 'por_iniciar' && can('proyectos')) { pj.estatus = 'en_curso'; pj.updated = new Date().toISOString(); Store.save('proyectos'); }
    let movedTo = null;
    if (!opts.noMove && card.moveTo && card.moveTo !== col.id) {
      const to = Store.data.board.columns.find(c => c.id === card.moveTo);
      if (to) { col.cards.splice(col.cards.indexOf(card), 1); to.cards.push(card); movedTo = to.name; }
    }
    toast(movedTo ? `Lista ✓ · movida a “${movedTo}”` : 'Actividad marcada como Lista');
    if (card.notify && (card.notifyUsers || []).length) {
      Api.notif.send({ to: card.notifyUsers, title: `Tarea Finalizada - ${card.title}`, body: `${ME.name || ME.username}, ha marcado esta tarea como Lista, haz clic para ver detalles`, link: { type: 'card', id: card.id } })
        .then(r => toast(`Se notificó a ${r.sent} usuario${r.sent === 1 ? '' : 's'}`))
        .catch(() => toast('No se pudo enviar la notificación', true));
    }
  } else if (!done && was) { delete card.doneAt; delete card.doneBy; toast('Actividad desmarcada'); }
  Store.save('board'); drawBoard();
}
const teamNames = () => [...new Set([...DIR_CACHE.map(u => u.name), ...Store.data.config.equipo])].filter(Boolean).sort((a, b) => a.localeCompare(b));
function refreshRespFilter() {
  const s = $('#aResp'); if (!s) return;
  s.innerHTML = `<option value="">Todo el equipo</option>${teamNames().map(p => `<option ${AS.resp === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}`;
}

/* ================= REPORTE DE VISITA ================= */
const TIPOS_DOC = ['Reporte de Visita Técnica', 'Informe de Daños en Obra', 'Dictamen Técnico', 'Reporte de Levantamiento', 'Reporte de Mantenimiento'];
const ESTADOS = ['OK', 'FALLA', 'OBSERVACIÓN', 'PENDIENTE', 'N/A'];
function newReport() {
  return {
    tipo: 'Reporte de Visita Técnica', folio: '', fecha: todayISO(), asunto: '', preparado: userName(), codigo: '', clienteId: '',
    participantes: userName(), distribucion: '', descripcion: '', componentes: [],
    concIntro: 'Con base en las pruebas realizadas, se concluye lo siguiente:', conclusiones: [''], recomendacion: '',
    responsable: '', nota: 'Arquitechtura AGIS queda a disposición para generar propuesta de Póliza de Mantenimiento de Sistemas Especiales.',
    prestNombre: userName(), prestCargo: '', prestFecha: todayISO(), prestFirma: '',
    recNombre: '', recCargo: '', recFecha: todayISO(), recFirma: '', savedId: null, cardId: null, fotos: []
  };
}
let R = null;
const userName = () => (ME && (ME.name || ME.username)) || '';
/* Reportes nuevos o borradores: fecha de hoy y "Preparado por" = usuario actual. Migra fotos antiguas a componentes. */
function normalizeReport(r) {
  if (!Array.isArray(r.componentes)) r.componentes = [];
  if (!r.savedId) {
    const t = todayISO();
    r.fecha = t; r.prestFecha = t; if (!r.recFirma) r.recFecha = t;
    r.preparado = userName();
    if (!r.prestNombre) r.prestNombre = userName();
  }
  if (Array.isArray(r.fotos) && r.fotos.length && !r.componentes.some(c => c.foto)) {
    r.fotos.forEach((f, i) => { const c = r.componentes[i]; if (c && f && f.src) { c.conFoto = true; c.foto = { src: f.src, w: f.w, h: f.h }; c.fotoDesc = f.caption || ''; } });
  }
  r.fotos = [];
  delete r._warned;
  return r;
}
function loadDraft() { try { const s = localStorage.getItem('agis-report-draft'); if (s) return normalizeReport({ ...newReport(), ...JSON.parse(s) }); } catch (_) {} return newReport(); }
const saveDraft = debounce(() => { try { localStorage.setItem('agis-report-draft', JSON.stringify(R)); } catch (_) {} }, 400);

function suggestFolio() {
  const stop = ['HOTEL', 'CASA', 'RESIDENCIA', 'DEPTO', 'DEPARTAMENTO', 'TORRE', 'EDIFICIO', 'OFICINA', 'OFICINAS', 'PENTHOUSE', 'EL', 'LA', 'LOS', 'LAS', 'DE', 'DEL'];
  const words = (R.codigo || '').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  const w = words.find(x => !stop.includes(x)) || words[0] || 'AGIS';
  const pre = w.slice(0, 3);
  const ab = R.tipo.normalize('NFD').replace(/[̀-ͯ]/g, '').split(/\s+/).filter(x => !['de', 'en', 'la', 'el', 'del'].includes(x.toLowerCase())).map(x => x[0].toUpperCase()).join('');
  const base = `${pre}-${ab}-`;
  const n = Store.data.reportes.filter(r => (r.folio || '').startsWith(base)).length + 1;
  return base + String(n).padStart(3, '0');
}

function renderReporte(stage) {
  if (!R) R = loadDraft();
  const clientes = [...Store.data.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre));
  stage.innerHTML = `
  <section id="reporte" class="rep-layout">
    <div>
      <div class="card">
        <div class="rep-hero">
          <div><img src="${window.AGIS_LOGOS ? AGIS_LOGOS.wordmark : ''}" alt="TRIDI MX"></div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">
            <div class="field" style="min-width:230px"><label>Tipo de documento</label><select class="input" data-f="tipo">${TIPOS_DOC.map(t => `<option ${R.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
            <div class="field" style="width:190px"><label>Folio</label><div style="display:flex;gap:6px"><input class="input" data-f="folio" placeholder="TRU-IDO-001"><button class="icon-btn" data-act="folio" title="Sugerir folio" style="height:42px;width:42px;border:1px solid var(--line)">${ICON.wand}</button></div></div>
          </div>
        </div>
        <div class="grid2">
          <div class="field"><label>Fecha <span class="req">*</span></label><input class="input" type="date" data-f="fecha"></div>
          <div class="field"><label>Preparado por</label><input class="input" data-f="preparado"></div>
          <div class="field span2"><label>Asunto <span class="req">*</span></label><input class="input" data-f="asunto" placeholder="Ej. Dictamen de daños en sistema de telefonía"></div>
          <div class="field span2"><label>Código (cliente / proyecto) <span class="req">*</span></label><input class="input" data-f="codigo" list="cliList" placeholder="Ej. Hotel TRU Aeropuerto by Hilton"><datalist id="cliList">${[...Store.data.proyectos.map(p => p.nombre), ...clientes.map(c => c.nombre)].map(n => `<option value="${esc(n)}">`).join('')}</datalist></div>
          <div class="field span2"><label>Participantes</label><input class="input" data-f="participantes" placeholder="Nombre (correo) / Nombre (correo)"></div>
          <div class="field span2"><label>Distribución</label><input class="input" data-f="distribucion" placeholder="A quién se envía el documento"></div>
        </div>
      </div>

      <div class="card">
        <div class="sec-h"><span class="n">01</span><h2>Descripción de la falla</h2></div>
        <textarea class="input" data-f="descripcion" rows="4" placeholder="Motivo de la visita y reporte del cliente…"></textarea>
      </div>

      <div class="card">
        <div class="sec-h"><span class="n">02</span><h2>Diagnóstico por componente</h2><button class="btn sm primary" data-act="addcomp">${ICON.plus}Agregar</button></div>
        <div class="comp-list" id="compList"></div>
      </div>

      <div class="card">
        <div class="sec-h"><span class="n">03</span><h2>Evidencia fotográfica</h2><span class="meta-line">Una foto por componente (opcional)</span></div>
        <div class="fotos" id="fotos"></div>
        <input type="file" id="fotoInput" accept="image/*" hidden>
      </div>

      <div class="card">
        <div class="sec-h"><span class="n">04</span><h2>Conclusión y dictamen</h2></div>
        <div style="display:flex;flex-direction:column;gap:14px">
          <div class="field"><label>Introducción</label><input class="input" data-f="concIntro"></div>
          <div class="field"><label>Conclusiones</label><div class="bullets" id="bullets"></div>
            <button class="btn sm ghost" data-act="addbul" style="align-self:flex-start;margin-top:4px">${ICON.plus}Agregar conclusión</button></div>
          <div class="field"><label>Recomendación</label><textarea class="input" data-f="recomendacion" rows="3" placeholder="Se recomienda…"></textarea></div>
        </div>
      </div>

      <div class="card">
        <div class="sec-h"><span class="n">05</span><h2>Acciones y seguimiento</h2></div>
        <div class="grid2">
          <div class="field span2"><label>Responsable del seguimiento</label><input class="input" data-f="responsable" placeholder="Ej. Equipo de TI del cliente"></div>
          <div class="field span2"><label>Nota de Arquitechtura</label><textarea class="input" data-f="nota" rows="2"></textarea></div>
        </div>
      </div>

      <div class="card">
        <div class="sec-h"><span class="n">06</span><h2>Firmas de conformidad</h2></div>
        <div class="sig-grid">
          <div class="sig-box">
            <h4>PRESTADOR DE SERVICIO</h4>
            <div class="sig-pad" data-sig="prestFirma"><canvas></canvas><div class="line"></div><div class="ph">Firme aquí</div><button class="icon-btn clr" data-clr="prestFirma" title="Borrar firma">${ICON.reset}</button></div>
            <div class="field"><label>Nombre</label><input class="input" data-f="prestNombre"></div>
            <div class="field"><label>Cargo</label><input class="input" data-f="prestCargo"></div>
            <div class="field"><label>Fecha</label><input class="input" type="date" data-f="prestFecha"></div>
          </div>
          <div class="sig-box">
            <h4>RECIBE CONFORME</h4>
            <div class="sig-pad" data-sig="recFirma"><canvas></canvas><div class="line"></div><div class="ph">Firma del cliente</div><button class="icon-btn clr" data-clr="recFirma" title="Borrar firma">${ICON.reset}</button></div>
            <div class="field"><label>Nombre</label><input class="input" data-f="recNombre" placeholder="Nombre de quien recibe"></div>
            <div class="field"><label>Cargo</label><input class="input" data-f="recCargo" placeholder="Cargo"></div>
            <div class="field"><label>Fecha</label><input class="input" type="date" data-f="recFecha"></div>
          </div>
        </div>
      </div>
    </div>

    <aside class="rep-side">
      <div class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px"><b style="font-size:14px">Avance del reporte</b><span class="meta-line" id="progTxt"></span></div>
        <div class="progress"><i id="progBar"></i></div>
        <ul class="checklist" id="checklist"></ul>
        ${linkedCardChip()}
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:16px">
          <button class="btn primary" data-act="pdf" style="justify-content:center;height:46px">${ICON.pdf}Generar PDF</button>
          <div style="display:flex;gap:8px"><button class="btn" data-act="save" style="flex:1;justify-content:center">${ICON.save}Guardar</button><button class="btn" data-act="new" style="flex:1;justify-content:center">${ICON.reset}Nuevo</button></div>
        </div>
      </div>
      <div class="card recent">
        <b style="font-size:14px;display:block;margin-bottom:8px">Reportes guardados</b>
        <div class="rep-list" id="repList"></div>
      </div>
    </aside>
  </section>`;

  const root = $('#reporte');
  $$('[data-f]', root).forEach(el => { el.value = R[el.dataset.f] ?? ''; });
  root.addEventListener('input', e => {
    const f = e.target.dataset.f;
    if (f) { R[f] = e.target.value; e.target.classList.remove('invalid'); if (f === 'codigo') { const c = Store.data.clientes.find(x => x.nombre === e.target.value); R.clienteId = c?.id || ''; } saveDraft(); updateProgress(); }
    const cfd = e.target.dataset.cfd;
    if (cfd !== undefined && R.componentes[+cfd]) {
      const c = R.componentes[+cfd]; c.fotoDesc = e.target.value; e.target.classList.remove('invalid'); saveDraft(); updateProgress();
      const st = e.target.closest('.cfoto').querySelector('.cf-state'), ok = c.foto && c.fotoDesc.trim();
      st.textContent = c.foto ? (ok ? 'Con foto' : 'Falta descripción') : 'Falta la foto'; st.classList.toggle('warn', !ok);
      if (ok) e.target.closest('.cfoto').classList.remove('invalid');
    }
    const bi = e.target.dataset.bi;
    if (bi !== undefined) { R.conclusiones[+bi] = e.target.value; saveDraft(); updateProgress(); }
  });
  root.addEventListener('change', e => {
    if (e.target.dataset.f === 'tipo') saveDraft();
    const cf = e.target.dataset.cf;
    if (cf !== undefined && R.componentes[+cf]) { R.componentes[+cf].conFoto = e.target.checked; saveDraft(); drawFotos(); updateProgress(); }
  });
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'folio') { R.folio = suggestFolio(); $('[data-f=folio]').value = R.folio; saveDraft(); return; }
    if (a === 'addcomp') return compForm();
    const pick = e.target.closest('[data-cfpick]'); if (pick) { fotoTarget = +pick.dataset.cfpick; $('#fotoInput').click(); return; }
    const cfdel = e.target.closest('[data-cfdel]'); if (cfdel) { const c = R.componentes[+cfdel.dataset.cfdel]; if (c) { delete c.foto; saveDraft(); drawFotos(); updateProgress(); } return; }
    if (a === 'addbul') { R.conclusiones.push(''); drawBullets(); $$('#bullets textarea').pop().focus(); saveDraft(); return; }
    if (a === 'pdf') return generatePDF();
    if (a === 'save') return saveReport(true);
    if (a === 'new') return resetReport();
    const db = e.target.closest('[data-delbul]'); if (db) { R.conclusiones.splice(+db.dataset.delbul, 1); if (!R.conclusiones.length) R.conclusiones.push(''); drawBullets(); saveDraft(); updateProgress(); return; }
    const ce = e.target.closest('[data-cedit]'); if (ce) return compForm(+ce.dataset.cedit);
    const cd = e.target.closest('[data-cdel]'); if (cd) return delComp(+cd.dataset.cdel);
    const cu = e.target.closest('[data-cup]'); if (cu) { const i = +cu.dataset.cup; if (i > 0) { [R.componentes[i - 1], R.componentes[i]] = [R.componentes[i], R.componentes[i - 1]]; drawComps(); saveDraft(); } return; }
    const cl = e.target.closest('[data-clr]'); if (cl) { R[cl.dataset.clr] = ''; pads[cl.dataset.clr]?.clear(); saveDraft(); updateProgress(); return; }
    const ro = e.target.closest('[data-ropen]'); if (ro) return openSaved(ro.dataset.ropen);
    const rm = e.target.closest('[data-rmore]'); if (rm) return savedMenu(rm);
  });
  normalizeReport(R);
  $('#fotoInput').addEventListener('change', async e => {
    const file = e.target.files && e.target.files[0]; e.target.value = '';
    const idx = fotoTarget, comp = R.componentes[idx];
    if (!file || !comp) return;
    $$(`[data-cfpick="${idx}"]`).forEach(b => { b.disabled = true; });
    const slot = $(`.foto-add[data-cfpick="${idx}"] b`); if (slot) slot.textContent = 'Procesando…';
    try {
      const img = await processImage(file);
      const src = await Api.upload(img.data);
      comp.foto = { src, w: img.w, h: img.h }; comp.conFoto = true;
      saveDraft(); toast('Foto agregada a ' + comp.sistema);
    } catch (err) { console.error(err); toast(err.message && err.status ? err.message : 'No se pudo leer la imagen (usa JPG o PNG)', true); }
    drawFotos(); updateProgress();
  });
  drawComps(); drawBullets(); drawSaved(); drawFotos();
  pads = {};
  $$('.sig-pad', root).forEach(el => { pads[el.dataset.sig] = signaturePad(el, el.dataset.sig); });
  updateProgress();
}
let pads = {};
function drawComps() {
  const el = $('#compList'); if (!el) return;
  el.innerHTML = R.componentes.length ? R.componentes.map((c, i) => `
    <div class="comp">
      <b>${esc(c.sistema)}</b>
      <span class="est est-${esc(c.estado)}">${esc(c.estado)}</span>
      <p>${esc(c.observacion) || '<span class="meta-line">Sin observación</span>'}</p>
      <div class="acts">
        <button class="icon-btn" data-cup="${i}" title="Subir" ${i === 0 ? 'disabled style="opacity:.3"' : ''}>${ICON.up}</button>
        <button class="icon-btn" data-cedit="${i}" title="Editar">${ICON.edit}</button>
        <button class="icon-btn danger" data-cdel="${i}" title="Eliminar">${ICON.trash}</button>
      </div>
    </div>`).join('')
    : `<div class="empty" style="padding:28px">${ICON.report}<b>Sin componentes</b>Agrega cada sistema o componente revisado con su estado y hallazgo.</div>`;
  drawFotos();
  updateProgress();
}
let fotoTarget = -1;
function drawFotos() {
  const el = $('#fotos'); if (!el) return;
  el.innerHTML = R.componentes.length ? R.componentes.map((c, i) => `
    <div class="cfoto ${c.conFoto ? 'on' : ''}">
      <label class="cf-head">
        <input type="checkbox" data-cf="${i}" ${c.conFoto ? 'checked' : ''}>
        <span class="cf-name"><b>${esc(c.sistema)}</b><span class="est est-${esc(c.estado)}">${esc(c.estado)}</span></span>
        <span class="cf-state ${c.conFoto && (!c.foto || !String(c.fotoDesc || '').trim()) ? 'warn' : ''}">${c.conFoto ? (c.foto ? (String(c.fotoDesc || '').trim() ? 'Con foto' : 'Falta descripción') : 'Falta la foto') : 'Sin foto'}</span>
      </label>
      ${c.conFoto ? `<div class="cf-body">
        ${c.foto ? `<div class="cf-thumb"><img src="${esc(c.foto.src)}" alt="Foto de ${esc(c.sistema)}"></div>`
          : `<button type="button" class="foto-add cf-pick" data-cfpick="${i}">${ICON.camera}<b>Seleccionar foto</b><small>Cámara o galería</small></button>`}
        <div class="cf-fields">
          <div class="field"><label>Descripción de la foto <span class="req">*</span></label><input class="input" data-cfd="${i}" value="${esc(c.fotoDesc || '')}" maxlength="140" placeholder="Qué se observa en la imagen"></div>
          ${c.foto ? `<div class="cf-acts"><button type="button" class="btn sm" data-cfpick="${i}">${ICON.camera}Reemplazar</button><button type="button" class="btn sm danger" data-cfdel="${i}">${ICON.trash}Eliminar foto</button></div>` : ''}
        </div>
      </div>` : ''}
    </div>`).join('')
    : `<div class="empty" style="padding:24px">${ICON.camera}<b>Primero agrega componentes</b>En la sección 02. Después podrás adjuntar una foto por cada componente.</div>`;
}
async function processImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('formato')); i.src = url; });
    const max = 1600, sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * sc), h = Math.round(img.naturalHeight * sc);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
    return { data: cv.toDataURL('image/jpeg', 0.82), w, h };
  } finally { URL.revokeObjectURL(url); }
}
async function srcToDataURL(src) {
  if (!src || src.startsWith('data:')) return src;
  const r = await fetch(src, { credentials: 'same-origin' });
  if (!r.ok) throw new Error('No se pudo cargar una de las fotos');
  const b = await r.blob();
  return await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); });
}
let fontsLoading = null;
function loadPdfFonts() {
  if (window.AGIS_PDF_FONTS) return Promise.resolve();
  if (!fontsLoading) fontsLoading = new Promise(res => {
    const sc = document.createElement('script'); sc.src = 'pdf-fonts.js';
    sc.onload = () => res(); sc.onerror = () => { fontsLoading = null; res(); }; // sin fuente → Helvetica
    document.head.appendChild(sc);
  });
  return fontsLoading;
}
async function makePDF(d) {
  if (!window.jspdf || !window.jspdf.jsPDF) throw new Error('No se pudo cargar el generador de PDF (revisa la conexión)');
  await loadPdfFonts();
  const fotos = await Promise.all((d.fotos || []).map(async f => ({ ...f, src: await srcToDataURL(f.src) })));
  return buildReportPDF({ ...d, fotos }, { jsPDF: window.jspdf.jsPDF, logos: window.AGIS_LOGOS, fonts: window.AGIS_PDF_FONTS });
}
function drawBullets() {
  $('#bullets').innerHTML = R.conclusiones.map((t, i) => `
    <div class="bullet-row"><span class="tri"></span><textarea class="input" rows="1" data-bi="${i}" placeholder="Conclusión ${i + 1}">${esc(t)}</textarea>
    <button class="icon-btn danger" data-delbul="${i}" title="Quitar" style="margin-top:4px">${ICON.x}</button></div>`).join('');
}
function compForm(i) {
  const isNew = i === undefined;
  const c = isNew ? { sistema: '', estado: 'OK', observacion: '' } : R.componentes[i];
  const sugeridos = ['Central telefónica IP', 'Cableado de entrada', 'Cableado de salida', 'Switch PoE', 'Router / Firewall', 'NVR / DVR', 'Cámaras CCTV', 'Panel de alarma', 'Control de acceso', 'Procesador de control', 'Amplificador', 'Bocinas', 'Proyector / Pantalla', 'Access Point WiFi', 'Configuración de parámetros de comunicación', 'Alimentación eléctrica / UPS'];
  openModal({
    title: isNew ? 'Agregar componente' : 'Editar componente',
    body: `
      <div class="field"><label>Sistema / componente <span class="req">*</span></label><input class="input" name="sistema" list="compSug" value="${esc(c.sistema)}" autofocus><datalist id="compSug">${sugeridos.map(s => `<option value="${esc(s)}">`).join('')}</datalist></div>
      <div class="field"><label>Estado</label><div class="toggle-chips" id="estChips">${ESTADOS.map(s => `<button type="button" class="tchip ${c.estado === s ? 'on' : ''}" data-e="${s}">${s}</button>`).join('')}</div></div>
      <div class="field"><label>Observación / hallazgo</label><textarea class="input" name="observacion" rows="4">${esc(c.observacion)}</textarea></div>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${isNew ? 'Agregar' : 'Guardar'}</button>`,
    onMount(m, close) {
      let estado = c.estado;
      m.querySelector('#estChips').onclick = e => { const b = e.target.closest('.tchip'); if (!b) return; estado = b.dataset.e; $$('.tchip', m).forEach(x => x.classList.toggle('on', x === b)); };
      m.querySelector('[data-save]').onclick = () => {
        const s = m.querySelector('[name=sistema]');
        if (!s.value.trim()) { s.classList.add('invalid'); s.focus(); return; }
        const rec = { sistema: s.value.trim(), estado, observacion: m.querySelector('[name=observacion]').value.trim() };
        if (isNew) R.componentes.push(rec); else R.componentes[i] = { ...R.componentes[i], ...rec };
        drawComps(); saveDraft(); close();
      };
    }
  });
}
async function delComp(i) {
  if (!await confirmDialog('Eliminar componente', `¿Quitar <b>${esc(R.componentes[i].sistema)}</b> del diagnóstico?`)) return;
  R.componentes.splice(i, 1); drawComps(); saveDraft();
}
function signaturePad(wrap, key) {
  const cv = wrap.querySelector('canvas'), ctx = cv.getContext('2d');
  let drawing = false, last = null, dirty = !!R[key];
  function size() {
    const r = wrap.getBoundingClientRect(), dpr = Math.max(1, window.devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#14213d';
    if (R[key]) { const img = new Image(); img.onload = () => { const s = Math.min(r.width / img.width, r.height / img.height); const w = img.width * s, h = img.height * s; ctx.drawImage(img, (r.width - w) / 2, (r.height - h) / 2, w, h); }; img.src = R[key]; }
    wrap.classList.toggle('has', !!R[key]);
  }
  const pt = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, p: e.pressure && e.pointerType === 'pen' ? e.pressure : 0.5 }; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); drawing = true; last = pt(e); wrap.classList.add('has'); ctx.beginPath(); ctx.arc(last.x, last.y, 1.1, 0, Math.PI * 2); ctx.fillStyle = '#14213d'; ctx.fill(); });
  cv.addEventListener('pointermove', e => {
    if (!drawing) return; e.preventDefault();
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of events) {
      const p = pt(ev), dist = Math.hypot(p.x - last.x, p.y - last.y);
      ctx.lineWidth = Math.max(1.4, Math.min(3.2, 3.4 - dist * 0.06)) * (0.7 + p.p * 0.6);
      ctx.beginPath(); ctx.moveTo(last.x, last.y);
      const mx = (last.x + p.x) / 2, my = (last.y + p.y) / 2;
      ctx.quadraticCurveTo(last.x, last.y, mx, my); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p;
    }
    dirty = true;
  });
  const end = () => { if (!drawing) return; drawing = false; if (dirty) { R[key] = trimmedPNG(cv); saveDraft(); updateProgress(); } };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') end(); });
  size();
  let rw = wrap.getBoundingClientRect().width;
  new ResizeObserver(() => { const w = wrap.getBoundingClientRect().width; if (Math.abs(w - rw) > 2) { rw = w; size(); } }).observe(wrap);
  return { clear() { ctx.clearRect(0, 0, cv.width, cv.height); wrap.classList.remove('has'); dirty = false; } };
}
/* Recorta márgenes vacíos y exporta en proporción 60x22 (la caja del PDF) */
function trimmedPNG(cv) {
  const w = cv.width, h = cv.height, data = cv.getContext('2d').getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (data[(y * w + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0) return '';
  const pd = 12; x0 = Math.max(0, x0 - pd); y0 = Math.max(0, y0 - pd); x1 = Math.min(w, x1 + pd); y1 = Math.min(h, y1 + pd);
  const sw = x1 - x0, sh = y1 - y0, ratio = 60 / 22;
  let ow = sw, oh = sh; if (sw / sh > ratio) oh = sw / ratio; else ow = sh * ratio;
  const out = document.createElement('canvas'); out.width = Math.round(ow); out.height = Math.round(oh);
  out.getContext('2d').drawImage(cv, x0, y0, sw, sh, (ow - sw) / 2, (oh - sh) / 2, sw, sh);
  return out.toDataURL('image/png');
}
function reportChecks() {
  const fotosOk = R.componentes.length > 0 && R.componentes.every(c => !c.conFoto || (c.foto && String(c.fotoDesc || '').trim()));
  return [
    ['Datos generales', !!(R.fecha && String(R.asunto || '').trim() && String(R.codigo || '').trim() && String(R.preparado || '').trim())],
    ['Descripción de la falla', !!String(R.descripcion || '').trim()],
    ['Diagnóstico por componente', R.componentes.length > 0],
    ['Evidencia fotográfica', fotosOk],
    ['Conclusiones', R.conclusiones.some(s => s.trim())],
    ['Seguimiento', !!String(R.responsable || '').trim()],
    ['Firma del prestador', !!R.prestFirma && !!String(R.prestNombre || '').trim()],
    ['Firma de quien recibe', !!R.recFirma && !!String(R.recNombre || '').trim()]
  ];
}
function updateProgress() {
  if (!$('#checklist')) return;
  const ch = reportChecks(), ok = ch.filter(c => c[1]).length;
  $('#progBar').style.width = Math.round(ok / ch.length * 100) + '%';
  $('#progTxt').textContent = `${ok}/${ch.length}`;
  $('#checklist').innerHTML = ch.map(([l, v]) => `<li class="${v ? 'ok' : ''}">${l}</li>`).join('');
}
/* Validación estricta: sin todos los apartados no se guarda ni se genera (no hay forma de saltarla) */
function validateReport() {
  const miss = [];
  const mark = sel => { const el = $(sel); if (el) el.classList.add('invalid'); return el; };
  let first = null;
  const need = (cond, label, sel) => { if (!cond) { miss.push(label); const el = sel ? mark(sel) : null; first = first || el; } };
  need(R.fecha, 'Fecha', '[data-f=fecha]');
  need(String(R.preparado || '').trim(), 'Preparado por', '[data-f=preparado]');
  need(String(R.asunto || '').trim(), 'Asunto', '[data-f=asunto]');
  need(String(R.codigo || '').trim(), 'Código (cliente / proyecto)', '[data-f=codigo]');
  need(String(R.descripcion || '').trim(), '01 · Descripción de la falla', '[data-f=descripcion]');
  need(R.componentes.length, '02 · Al menos un componente en el diagnóstico', '#compList');
  R.componentes.forEach((c, i) => {
    if (!c.conFoto) return;
    if (!c.foto) need(false, `03 · Foto de “${c.sistema}”`, `.cfoto:nth-child(${i + 1})`);
    else if (!String(c.fotoDesc || '').trim()) need(false, `03 · Descripción de la foto de “${c.sistema}”`, `[data-cfd="${i}"]`);
  });
  need(R.conclusiones.some(x => x.trim()), '04 · Al menos una conclusión', '#bullets textarea');
  need(String(R.responsable || '').trim(), '05 · Responsable del seguimiento', '[data-f=responsable]');
  need(R.prestFirma, '06 · Firma del prestador de servicio', '[data-sig=prestFirma]');
  need(String(R.prestNombre || '').trim(), '06 · Nombre del prestador', '[data-f=prestNombre]');
  need(R.recFirma, '06 · Firma de quien recibe', '[data-sig=recFirma]');
  need(String(R.recNombre || '').trim(), '06 · Nombre de quien recibe', '[data-f=recNombre]');
  if (!miss.length) return true;
  if (first) { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (first.focus && /INPUT|TEXTAREA/.test(first.tagName)) setTimeout(() => first.focus({ preventScroll: true }), 300); }
  openModal({
    title: 'Faltan datos en el reporte', size: 'narrow',
    body: `<p>Para guardar o generar el PDF completa:</p><ul class="miss-list">${miss.map(m => `<li>${esc(m)}</li>`).join('')}</ul>`,
    foot: `<button class="btn primary" data-x>Entendido</button>`
  });
  return false;
}
let repBusy = false;
function saveReport(notify) {
  if (notify) { if (repBusy) return; if (!validateReport()) return; }
  if (!R.folio) { R.folio = suggestFolio(); const el = $('[data-f=folio]'); if (el) el.value = R.folio; }
  const rec = { id: R.savedId || uid(), folio: R.folio, tipo: R.tipo, fecha: R.fecha, codigo: R.codigo, asunto: R.asunto, updated: new Date().toISOString(), data: { ...R } };
  R.savedId = rec.id; rec.data.savedId = rec.id;
  const i = Store.data.reportes.findIndex(r => r.id === rec.id);
  if (i >= 0) Store.data.reportes[i] = rec; else Store.data.reportes.unshift(rec);
  Store.data.reportes = Store.data.reportes.slice(0, 200);
  Store.save('reportes'); saveDraft(); drawSaved();
  if (R.cardId) {
    const { card } = findCard(R.cardId);
    if (card) { card.reportIds = card.reportIds || []; if (!card.reportIds.includes(rec.id)) { card.reportIds.push(rec.id); Store.save('board'); } }
  }
  if (notify) toast('Reporte guardado');
}
async function generatePDF() {
  if (repBusy) return;
  if (!validateReport()) return;
  repBusy = true;
  const btn = $('[data-act=pdf]'); if (btn) { btn.disabled = true; btn.lastChild.textContent = 'Generando…'; }
  saveReport(false);
  try {
    const doc = await makePDF(R);
    const name = `${(R.folio || 'Reporte').replace(/[^\w\-]+/g, '_')}.pdf`;
    savePDF(doc, name);
    toast('PDF generado: ' + name);
  } catch (err) { console.error(err); toast(err.message || 'Error al generar el PDF', true); }
  finally { repBusy = false; if (btn) { btn.disabled = false; btn.lastChild.textContent = 'Generar PDF'; } }
}
async function resetReport() {
  if (!await confirmDialog('Nuevo reporte', 'Se limpiará el formulario actual. Si no lo guardaste, se perderá.', 'Limpiar', false)) return;
  R = newReport(); saveDraft(); renderReporte($('#stage'));
}
function drawSaved() {
  const el = $('#repList'); if (!el) return;
  el.innerHTML = Store.data.reportes.length ? Store.data.reportes.map(r => `
    <div class="rep-item">
      <span class="est est-OK" style="background:var(--accent-soft);color:var(--accent)">${ICON.pdf.replace('width="20" height="20"', 'width="15" height="15"')}</span>
      <div class="info" data-ropen="${r.id}" style="cursor:pointer"><b>${esc(r.folio || 'Sin folio')}</b><small>${fmtDate(r.fecha)} · ${esc(r.codigo || r.asunto || '')}</small></div>
      <button class="icon-btn" data-rmore="${r.id}">${ICON.more}</button>
    </div>`).join('') : `<div class="meta-line" style="padding:8px">Aún no hay reportes guardados.</div>`;
}
function openSaved(id) { openReport(id); }
function openReport(id) {
  const r = Store.data.reportes.find(x => x.id === id); if (!r) return toast('El reporte ya no existe', true);
  R = normalizeReport({ ...newReport(), ...r.data, savedId: r.id }); saveDraft();
  if (current === 'reporte') renderReporte($('#stage')); else go('reporte');
  toast('Reporte abierto: ' + (r.folio || ''));
}
async function downloadReport(id) {
  const r = Store.data.reportes.find(x => x.id === id); if (!r || !r.data) return;
  try { (await makePDF(r.data)).save(`${(r.folio || 'Reporte').replace(/[^\w\-]+/g, '_')}.pdf`); toast('Descargando ' + (r.folio || 'reporte')); }
  catch (e) { console.error(e); toast(e.message || 'Error al generar el PDF', true); }
}
function linkedCardChip() {
  if (!R.cardId) return '';
  const { card, col } = findCard(R.cardId);
  if (!card) return '';
  return `<div class="linked-chip">${ICON.link}<span>Vinculado a la actividad <b>${esc(card.title)}</b> · ${esc(col.name)}</span></div>`;
}
function savedMenu(btn) {
  const id = btn.dataset.rmore, r = Store.data.reportes.find(x => x.id === id);
  popMenu(btn, [
    { label: 'Abrir / editar', icon: 'open', run: () => openSaved(id) },
    { label: 'Descargar PDF', icon: 'download', run: () => downloadReport(id) },
    { label: 'Duplicar como nuevo', icon: 'copy', run: () => { R = normalizeReport({ ...newReport(), ...r.data, savedId: null, cardId: null, fotos: [], folio: '', prestFirma: '', recFirma: '', recNombre: '', recCargo: '', componentes: (r.data.componentes || []).map(c => ({ sistema: c.sistema, estado: c.estado, observacion: c.observacion })) }); saveDraft(); renderReporte($('#stage')); } },
    '-',
    { label: 'Eliminar', icon: 'trash', danger: true, run: async () => { if (!await confirmDialog('Eliminar reporte', `¿Eliminar el reporte <b>${esc(r.folio)}</b>?`)) return; Store.data.reportes = Store.data.reportes.filter(x => x.id !== id); if (R.savedId === id) R.savedId = null; Store.data.board.columns.forEach(c => c.cards.forEach(k => { if (k.reportIds) k.reportIds = k.reportIds.filter(x => x !== id); })); Store.save('reportes'); Store.save('board'); drawSaved(); } }
  ]);
}

/* ================= PROYECTOS ================= */
const PEST = [
  { k: 'prospecto', l: 'Prospecto', c: '#64748b' },
  { k: 'por_iniciar', l: 'Por iniciar', c: '#94a3b8' },
  { k: 'en_curso', l: 'En curso', c: '#2563eb' },
  { k: 'pausado', l: 'Pausado', c: '#b7791f' },
  { k: 'adicionales', l: 'Con adicionales', c: '#2ec4a5' },
  { k: 'cerrado', l: 'Cerrado', c: '#15803d' }
];
const PS = { view: 'list', id: null, tab: 'activos', q: '' };
const projById = id => Store.data.proyectos.find(x => x.id === id);
const pestOf = k => PEST.find(x => x.k === k) || PEST[0];
const daysBetween = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
function projCards(pid, sid) {
  const out = [];
  Store.data.board.columns.forEach(col => col.cards.forEach(k => {
    if (k.proyectoId === pid && (sid === undefined || (k.sistemaId || '') === sid)) out.push({ col, card: k, done: !!(k.done || col.done) });
  }));
  return out;
}
function progressOf(cards, manual) {
  const total = cards.length, done = cards.filter(x => x.done).length, calc = total ? Math.round(done / total * 100) : 0;
  const isManual = manual !== null && manual !== undefined && manual !== '';
  return { calc, done, total, manual: isManual, value: isManual ? Math.max(0, Math.min(100, +manual)) : calc };
}
/* Avance: manual > por piezas (general o promedio de fases) > por actividades */
const projPiezas = p => Math.max(0, parseInt(p.piezas, 10) || 0);
const isSet = v => v !== null && v !== undefined && v !== '';
const clamp100 = v => Math.max(0, Math.min(100, +v || 0));
function projProgress(p) {
  const act = progressOf(projCards(p.id), null), n = projPiezas(p), sis = p.sistemas || [];
  let calc = act.calc, mode = 'actividades', detail = `${act.done} de ${act.total} actividades terminadas`;
  if (n) {
    mode = 'piezas';
    if (sis.length) { calc = Math.round(sis.reduce((a, x) => a + Math.min(n, +x.piezasHechas || 0) / n, 0) / sis.length * 100); detail = `promedio de ${sis.length} fase${sis.length > 1 ? 's' : ''} · ${n} pieza${n > 1 ? 's' : ''}`; }
    else { const h = Math.min(n, +p.piezasHechas || 0); calc = Math.round(h / n * 100); detail = `${h} de ${n} pieza${n > 1 ? 's' : ''} terminadas`; }
  }
  const manual = isSet(p.avanceManual);
  return { ...act, calc, mode, detail, manual, value: manual ? clamp100(p.avanceManual) : calc };
}
function sysProgress(p, s) {
  const act = progressOf(projCards(p.id, s.id), null), n = projPiezas(p);
  if (n) { act.hechas = Math.min(n, +s.piezasHechas || 0); act.calc = Math.round(act.hechas / n * 100); act.mode = 'piezas'; }
  const manual = isSet(s.avanceManual);
  return { ...act, manual, value: manual ? clamp100(s.avanceManual) : act.calc };
}
function projReports(p) {
  const ids = new Set();
  projCards(p.id).forEach(x => (x.card.reportIds || []).forEach(id => ids.add(id)));
  Store.data.reportes.forEach(r => { if (r.data && r.data.proyectoId === p.id) ids.add(r.id); });
  return [...ids].map(id => Store.data.reportes.find(r => r.id === id)).filter(Boolean);
}
function projIncidents(p) {
  const out = [];
  projReports(p).forEach(r => ((r.data && r.data.componentes) || []).forEach((c, i) => {
    if (String(c.estado).toUpperCase() === 'FALLA') { const key = `${r.id}:${i}`; out.push({ key, folio: r.folio, fecha: r.fecha, sistema: c.sistema, obs: c.observacion, resuelta: (p.resueltas || []).includes(key) }); }
  }));
  return out;
}
const projBudgets = p => { const ids = p.presupuestoIds || []; return [...ids.map(id => Store.data.presupuestos.find(b => b.id === id)).filter(Boolean), ...Store.data.presupuestos.filter(b => p.id && b.proyectoId === p.id && !ids.includes(b.id))]; };
/* Semáforo: rojo atrasado · ámbar riesgo · verde en tiempo · gris sin iniciar/pausado */
function projHealth(p) {
  if (p.estatus === 'cerrado') return { k: 'ok', l: 'Cerrado' };
  if (p.estatus === 'por_iniciar') return { k: 'idle', l: 'Por iniciar' };
  if (p.estatus === 'prospecto') return { k: 'idle', l: 'Prospecto' };
  if (p.estatus === 'pausado') return { k: 'idle', l: 'Pausado' };
  const pr = projProgress(p).value, t = todayISO();
  if (p.fechaFin && t > p.fechaFin && pr < 100) return { k: 'bad', l: `Atrasado ${daysBetween(p.fechaFin, t)} día${daysBetween(p.fechaFin, t) === 1 ? '' : 's'}` };
  const open = projIncidents(p).filter(x => !x.resuelta).length;
  if (p.fechaInicio && p.fechaFin && t >= p.fechaInicio) {
    const exp = Math.min(100, daysBetween(p.fechaInicio, t) / Math.max(1, daysBetween(p.fechaInicio, p.fechaFin)) * 100);
    if (exp - pr > 20) return { k: 'warn', l: `Avance bajo (esperado ${Math.round(exp)}%)` };
  }
  if (open) return { k: 'warn', l: `${open} incidencia${open > 1 ? 's' : ''} abierta${open > 1 ? 's' : ''}` };
  return { k: 'ok', l: 'En tiempo' };
}
const deviation = p => (p.fechaFin && p.fechaFinBase ? daysBetween(p.fechaFinBase, p.fechaFin) : 0);
function nextProjectCode() {
  const d = new Date(), pre = `PRY-${pad(d.getDate())}${pad(d.getMonth() + 1)}${String(d.getFullYear()).slice(-2)}`;
  const max = Store.data.proyectos.filter(x => (x.codigo || '').startsWith(pre + '-')).reduce((a, x) => Math.max(a, parseInt(x.codigo.split('-').pop(), 10) || 0), 0);
  return `${pre}-${pad(max + 1)}`;
}
const donut = (v, size = 92, color = 'var(--navy)') => `<div class="donut" style="--v:${v};--sz:${size}px;--dc:${color}"><span>${v}%</span></div>`;
const bar = (v, color) => `<div class="pbar"><i style="width:${v}%;${color ? 'background:' + color : ''}"></i></div>`;

function renderProyectos(stage) {
  if (PS.view === 'detail' && projById(PS.id)) return renderProjectDetail(stage, projById(PS.id));
  PS.view = 'list';
  const canEdit = can('proyectos');
  stage.innerHTML = `
  <section class="panel" id="proyectos">
    <div class="view-head">
      <div><h1>Proyectos</h1><p>Avance por actividades, fechas comprometidas, incidencias y presupuestos de cada obra.</p></div>
      <div class="actions">${canEdit ? `<button class="btn" data-act="pimport">${ICON.download}Importar PDF / XML</button>${can('presupuesto') || Store.data.presupuestos.length ? `<button class="btn" data-act="pfrombud">${ICON.cash}Desde presupuesto</button>` : ''}<button class="btn primary" data-act="pnew">${ICON.plus}Nuevo proyecto</button>` : ''}</div>
    </div>
    <div class="tabs" id="pTabs"></div>
    <div class="toolbar"><div class="search">${ICON.search}<input class="input" id="pSearch" placeholder="Buscar proyecto, cliente u obra…" value="${esc(PS.q)}"></div></div>
    <div class="pgrid" id="pGrid"></div>
  </section>`;
  const root = $('#proyectos');
  $('#pSearch').addEventListener('input', debounce(e => { PS.q = e.target.value; drawProjects(); }, 150));
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'pnew') return projectForm();
    if (a === 'pfrombud') return pickBudgetForProject();
    if (a === 'pimport') return importDocPick();
    const t = e.target.closest('[data-ptab]'); if (t) { PS.tab = t.dataset.ptab; drawProjects(); return; }
    const c = e.target.closest('[data-pid]'); if (c) openProject(c.dataset.pid);
  });
  drawProjects();
}
function drawProjects() {
  const all = Store.data.proyectos;
  const q = PS.q.trim().toLowerCase();
  const tabs = [{ k: 'activos', l: 'Activos', f: p => p.estatus !== 'cerrado' }, { k: 'todos', l: 'Todos', f: () => true }, ...PEST.map(s => ({ k: s.k, l: s.l, f: p => p.estatus === s.k }))];
  $('#pTabs').innerHTML = tabs.map(t => `<button class="tab ${PS.tab === t.k ? 'on' : ''}" data-ptab="${t.k}">${t.l} <span class="badge">${pad(all.filter(t.f).length)}</span></button>`).join('');
  const tf = (tabs.find(t => t.k === PS.tab) || tabs[0]).f;
  const list = all.filter(tf).filter(p => !q || [p.nombre, p.codigo, p.clienteNombre, p.obra].join(' ').toLowerCase().includes(q))
    .sort((a, b) => String(a.fechaFin || '9999').localeCompare(String(b.fechaFin || '9999')));
  $('#pGrid').innerHTML = list.length ? list.map(p => {
    const pr = projProgress(p), h = projHealth(p), st = pestOf(p.estatus), dev = deviation(p), inc = projIncidents(p).filter(x => !x.resuelta).length;
    return `<article class="pcard" data-pid="${p.id}">
      <div class="pc-top"><span class="pstat" style="--sc:${st.c}">${esc(st.l)}</span><span class="health h-${h.k}" title="${esc(h.l)}"><i></i>${esc(h.l)}</span></div>
      <h3>${esc(p.nombre)}</h3>
      <p class="pc-sub">${esc(p.codigo)} · ${esc(p.clienteNombre || 'Sin cliente')}</p>
      <div class="pc-prog"><div class="pc-prog-h"><span>Avance${pr.manual ? ' <em>manual</em>' : ''}</span><b>${pr.value}%</b></div>${bar(pr.value, st.c)}<small>${pr.done}/${pr.total} actividades</small></div>
      <div class="pc-dates"><span>${ICON.cal}${p.fechaInicio ? fmtShort(p.fechaInicio) : '—'} → ${p.fechaFin ? fmtShort(p.fechaFin) : '—'}</span>${dev ? `<span class="dev ${dev > 0 ? 'late' : ''}" title="Contra la fecha original ${fmtDate(p.fechaFinBase)}">${dev > 0 ? '+' : ''}${dev} d</span>` : ''}${inc ? `<span class="dev late">${inc} incid.</span>` : ''}${projSaldo(p).n ? `<span class="dev">Saldo ${fmtSaldo(projSaldo(p)).replace(/\.\d+(?= |$)/g, '')}</span>` : ''}</div>
    </article>`;
  }).join('') : `<div class="empty" style="grid-column:1/-1">${ICON.folder}<b>Sin proyectos</b>${all.length ? 'Nada coincide con el filtro.' : 'Crea el primero o conviértelo desde un presupuesto aprobado.'}</div>`;
}
function openProject(id) {
  if (!projById(id)) return toast('El proyecto ya no existe', true);
  PS.view = 'detail'; PS.id = id;
  if (current === 'proyectos') renderProyectos($('#stage')); else go('proyectos');
  window.scrollTo({ top: 0 });
}
function renderProjectDetail(stage, p) {
  if (!INV.usage || Date.now() - INV.usageAt > 60000) loadUsage().then(() => { if (current === 'proyectos' && PS.view === 'detail' && PS.id === p.id && $('#rentCard')) { const c = $('#rentCard'); const d = document.createElement('div'); d.innerHTML = rentCardHTML(projById(p.id) || p); c.replaceWith(d.firstElementChild); } });
  const canEdit = can('proyectos'), pr = projProgress(p), h = projHealth(p), st = pestOf(p.estatus), dev = deviation(p);
  const cards = projCards(p.id).sort((a, b) => String(a.card.fecha || '').localeCompare(String(b.card.fecha || '')));
  const incs = projIncidents(p), reps = projReports(p), buds = projBudgets(p);
  const budTotal = buds.reduce((a, b) => a + (+b.total || 0), 0);
  stage.innerHTML = `
  <section id="proyecto" class="pdetail">
    <div class="pd-head card">
      <button class="btn sm ghost" data-act="pback">${ICON.left}Proyectos</button>
      <div class="pd-title">
        <div><span class="pstat" style="--sc:${st.c}">${esc(st.l)}</span> <span class="health h-${h.k}"><i></i>${esc(h.l)}</span></div>
        <h1>${esc(p.nombre)}</h1>
        <p>${esc(p.codigo)} · ${esc(p.clienteNombre || 'Sin cliente')}${projPiezas(p) ? ' · ' + projPiezas(p) + ' pieza' + (projPiezas(p) > 1 ? 's' : '') : ''}</p>
        ${p.direccion ? `<p class="pd-desc">${esc(p.direccion)}</p>` : ''}
      </div>
      ${canEdit ? `<div class="actions"><button class="btn" data-act="pedit">${ICON.edit}Editar</button><button class="icon-btn" data-act="pmore" aria-label="Más opciones">${ICON.more}</button></div>` : ''}
    </div>
    <div class="pd-grid">
      <div class="pd-col">
        <div class="card">
          <div class="card-h"><h2>Avance general</h2>${pr.manual ? '<span class="tagm">Manual</span>' : '<span class="tagc">Calculado</span>'}</div>
          <div class="pd-prog">
            ${donut(pr.value, 110, st.c)}
            <div class="pd-prog-info">
              <p><b>Calculado por ${pr.mode === 'piezas' ? 'piezas' : 'actividades'}:</b> ${pr.calc}% <span class="meta-line">(${esc(pr.detail)})</span></p>
              ${pr.mode === 'piezas' && !(p.sistemas || []).length && canEdit ? `<div class="pz-row"><span>Piezas terminadas</span><button class="icon-btn" data-pz="-1" title="Restar">−</button><input class="input" type="number" min="0" max="${projPiezas(p)}" id="pzVal" value="${Math.min(projPiezas(p), +p.piezasHechas || 0)}"><button class="icon-btn" data-pz="1" title="Sumar">+</button><span class="meta-line">de ${projPiezas(p)}</span><button class="btn sm" data-act="pzsave">Guardar</button></div>` : ''}
              ${pr.mode !== 'piezas' && canEdit ? `<p class="meta-line">Tip: captura la <b>Cantidad / piezas</b> en Editar para calcular el avance por piezas terminadas.</p>` : ''}
              ${canEdit ? `<div class="ovr"><input class="input" type="number" min="0" max="100" id="ovrVal" value="${pr.manual ? pr.value : ''}" placeholder="%"><button class="btn sm" data-act="ovrset">Fijar manual</button>${pr.manual ? `<button class="btn sm ghost" data-act="ovrreset">${ICON.reset}Restablecer a calculado</button>` : ''}</div>` : ''}
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-h"><h2>Servicios / fases</h2>${canEdit ? `<button class="btn sm" data-act="sysadd">${ICON.plus}Servicio</button>` : ''}</div>
          <div class="syslist">${(p.sistemas || []).length ? p.sistemas.map(s => { const sp = sysProgress(p, s); return `
            <div class="sysrow"><div class="sys-h"><b>${esc(s.nombre)}</b><span>${sp.value}%${sp.manual ? ' <em>manual</em>' : ''}</span>${canEdit ? `<button class="icon-btn" data-sysmenu="${s.id}" aria-label="Opciones">${ICON.more}</button>` : ''}</div>${bar(sp.value)}${sp.mode === 'piezas' ? `<div class="pz-sys"><small>Piezas terminadas en esta fase:</small>${canEdit ? `<input class="input" type="number" min="0" max="${projPiezas(p)}" data-sysp="${s.id}" value="${sp.hechas}">` : `<b>${sp.hechas}</b>`}<small>de ${projPiezas(p)} · ${sp.done}/${sp.total} actividades</small></div>` : `<small>${sp.done}/${sp.total} actividades</small>`}</div>`; }).join('') : '<p class="meta-line">Agrega las líneas de trabajo del proyecto (impresión 3D, grabado, armado…) para ver el avance de cada una.</p>'}</div>
        </div>
        <div class="card">
          <div class="card-h"><h2>Actividades</h2>${can('actividades') ? `<button class="btn sm primary" data-act="pcard">${ICON.plus}Nueva actividad</button>` : ''}</div>
          <div class="pacts">${cards.length ? cards.map(x => `
            <div class="pact ${x.done ? 'done' : ''}" data-card="${x.card.id}">
              <span class="ring-s">${x.done ? ICON.check : ''}</span>
              <div class="pact-t"><b>${esc(x.card.title)}</b><small>${esc(x.col.name)}${x.card.sistemaId ? ' · ' + esc(((p.sistemas || []).find(s => s.id === x.card.sistemaId) || {}).nombre || '') : ''}${(x.card.responsables || []).length ? ' · ' + esc(x.card.responsables.join(', ')) : ''}</small></div>
              <span class="pact-d ${!x.done && x.card.fecha && x.card.fecha < todayISO() ? 'late' : ''}">${x.card.fecha ? fmtShort(x.card.fecha) : ''}</span>
            </div>`).join('') : '<p class="meta-line">Sin actividades ligadas. Al crear una actividad, elige este proyecto.</p>'}</div>
        </div>
      </div>
      <div class="pd-col">
        <div class="card">
          <div class="card-h"><h2>Fechas</h2></div>
          <div class="kv">
            <div><span>Inicio</span><b>${p.fechaInicio ? fmtLong(p.fechaInicio) : '—'}</b></div>
            <div><span>Fin comprometido actual</span><b>${p.fechaFin ? fmtLong(p.fechaFin) : '—'}</b></div>
            <div><span>Fin original (referencia)</span><b>${p.fechaFinBase ? fmtLong(p.fechaFinBase) : '—'}</b></div>
            <div><span>Desviación</span><b class="${dev > 0 ? 'late' : ''}">${dev ? (dev > 0 ? '+' : '') + dev + ' días' : 'Sin cambios'}</b></div>
          </div>
          ${(p.reprogramaciones || []).length ? `<div class="reprog"><small>Historial de cambios de fecha</small>${p.reprogramaciones.slice().reverse().map(r => `<div><b>${fmtDate(r.de)} → ${fmtDate(r.a)}</b><span class="orig o-${r.origen === 'Cliente' ? 'c' : 'i'}">${esc(r.origen)}</span><p>${esc(r.motivo)}</p><em>${esc(r.byName || r.by)} · ${fmtDate(r.at)}</em></div>`).join('')}</div>` : ''}
        </div>
        <div class="card hidden">
          <div class="card-h"><h2>Incidencias</h2><span class="meta-line">${incs.filter(x => !x.resuelta).length} abiertas</span></div>
          <div class="incs">${incs.length ? incs.map(x => `
            <label class="inc ${x.resuelta ? 'ok' : ''}"><input type="checkbox" data-inc="${esc(x.key)}" ${x.resuelta ? 'checked' : ''} ${canEdit ? '' : 'disabled'}><span><b>${esc(x.sistema)}</b><small>${esc(x.folio || '')} · ${fmtDate(x.fecha)}</small><p>${esc(x.obs || '')}</p></span></label>`).join('') : '<p class="meta-line">Las fallas registradas en los reportes de visita de este proyecto aparecerán aquí.</p>'}</div>
        </div>
        <div class="card hidden">
          <div class="card-h"><h2>Reportes de visita</h2></div>
          <div class="plinks">${reps.length ? reps.map(r => `<div class="plink"${can('reporte') ? ` data-rep="${r.id}"` : ''}>${ICON.pdf}<span><b>${esc(r.folio || 'Sin folio')}</b><small>${fmtDate(r.fecha)} · ${esc(r.asunto || '')}</small></span></div>`).join('') : '<p class="meta-line">Se ligan a través de las actividades del proyecto.</p>'}</div>
        </div>
        <div class="card">
          <div class="card-h"><h2>Presupuestos</h2>${buds.length ? `<b class="mono">$${AGIS_money(budTotal)}</b>` : ''}</div>
          <div class="plinks">${buds.length ? buds.map(b => `<div class="plink"${can('presupuesto') ? ` data-bud="${b.id}"` : ''}>${ICON.cash}<span><b>${esc(b.folio || 'Sin folio')}</b><small>${fmtDate(b.fecha)} · $${AGIS_money(b.total)} ${esc(b.moneda || '')}</small></span>${canEdit ? `<button class="icon-btn danger" data-budunlink="${b.id}" title="Desvincular">${ICON.unlink}</button>` : ''}</div>`).join('') : '<p class="meta-line">Sin presupuestos ligados.</p>'}</div>
          ${canEdit && Store.data.presupuestos.some(b => !buds.includes(b)) ? `<select class="input" id="budLink" style="margin-top:10px"><option value="">Vincular presupuesto (adicional, revisión)…</option>${Store.data.presupuestos.filter(b => !buds.includes(b)).map(b => `<option value="${b.id}">${esc(b.folio)} · ${esc(b.clienteNombre || '')}</option>`).join('')}</select>` : ''}
        </div>
        ${(p.pendientes || []).length ? `<div class="pend-box">${ICON.edit}<span><b>Por completar:</b> ${esc(p.pendientes.join(', '))}. Edita el proyecto para llenarlos.</span></div>` : ''}
        ${(p.documentos || []).length ? `<div class="card">
          <div class="card-h"><h2>Documentos</h2></div>
          <div class="plinks">${p.documentos.map(dc => `<a class="plink" href="/api/docs/${esc(dc.id)}">${ICON.download}<span><b>${esc(dc.nombre)}</b><small>${esc(dc.tipo || '')}${dc.folio ? ' · ' + esc(dc.folio) : ''}${dc.total != null ? ' · $' + AGIS_money(dc.total) + ' ' + esc(dc.moneda || '') : ''}</small></span></a>`).join('')}</div>
        </div>` : ''}
        ${rentCardHTML(p)}
        <div class="card">
          <div class="card-h"><h2>Datos comerciales</h2></div>
          <div class="kv">
            <div><span>Origen</span><b>${esc(p.origen || '—')}</b></div>
            ${(() => { const t = projCobro(p); if (!t.n) return `<div><span>Saldo pendiente</span><b class="muted">$0.00</b><small class="meta-line">Sin presupuestos ni facturas ligados</small></div>`; return `<div><span>Saldo pendiente</span><b>${fmtSaldo(t)}</b>${cobPill(t.estado)}</div>`; })()}
          </div>
          ${(() => { const t = projCobro(p); if (!t.n) return ''; return `<div class="pc-sum"><div><small>Total</small><b>$${AGIS_money(t.total)}</b></div><div><small>Cobrado</small><b>$${AGIS_money(t.pagado)}</b></div><div><small>Por cobrar</small><b>$${AGIS_money(t.MXN + t.USD)}</b></div></div>
          <div class="pc-list">${t.items.map(x => `<div class="pc-it"><span><b>${esc(x.l)}</b><small>${esc(x.src)} · $${AGIS_money(x.pagado)} de $${AGIS_money(x.total)} ${esc(x.moneda)}</small></span>${cobPill(x.estado)}${x.k === 'doc' && can('cobranza') ? `<button class="btn sm ghost" data-regfac="${esc(x.id)}">Registrar</button>` : x.k === 'bud' && can('cobranza') && x.src === 'No está en Cobranza' ? `<button class="btn sm ghost" data-tocob="${esc(x.id)}">A Cobranza</button>` : x.k === 'fac' && can('cobranza') ? `<button class="btn sm ghost" data-openfac="${esc(x.id)}">Ver</button>` : ''}</div>`).join('')}</div>`; })()}
          ${+p.saldo > 0 ? `<p class="meta-line" style="margin:10px 0 0">Saldo capturado antes de la migración: ${MXN.format(p.saldo)} (solo referencia; se conciliará en Cobranza).</p>` : ''}
        </div>
        <div class="card">
          <div class="card-h"><h2>Equipo</h2></div>
          <div class="chips">${p.responsable ? `<span class="chip c6">Responsable: ${esc(p.responsable)}</span>` : ''}${(p.equipo || []).map(n => `<span class="chip c2">${esc(n)}</span>`).join('') || (p.responsable ? '' : '<span class="meta-line">Sin equipo asignado.</span>')}</div>
          ${p.notas ? `<p class="pnotes">${esc(p.notas)}</p>` : ''}
        </div>
      </div>
    </div>
  </section>`;
  const root = $('#proyecto');
  const save = () => { p.updated = new Date().toISOString(); Store.save('proyectos'); renderProjectDetail(stage, p); };
  root.addEventListener('change', e => {
    const sid = e.target.dataset.sysp; if (!sid) return;
    const s = (p.sistemas || []).find(x => x.id === sid); if (!s) return;
    s.piezasHechas = Math.max(0, Math.min(projPiezas(p), parseInt(e.target.value, 10) || 0)); save();
  });
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'pback') { PS.view = 'list'; return renderProyectos(stage); }
    if (a === 'pedit') return projectForm(p);
    if (a === 'pmore') return popMenu(e.target.closest('[data-act]'), [
      { label: 'Eliminar proyecto', icon: 'trash', danger: true, run: async () => {
        if (!await confirmDialog('Eliminar proyecto', `¿Eliminar <b>${esc(p.nombre)}</b>? Las actividades y reportes no se borran, solo se desligan.`)) return;
        Store.data.proyectos = Store.data.proyectos.filter(x => x.id !== p.id);
        Store.data.board.columns.forEach(c => c.cards.forEach(k => { if (k.proyectoId === p.id) { k.proyectoId = ''; k.sistemaId = ''; } }));
        Store.save('proyectos'); Store.save('board'); PS.view = 'list'; renderProyectos(stage); toast('Proyecto eliminado');
      } }]);
    if (a === 'ovrset') { const v = parseFloat($('#ovrVal').value); if (isNaN(v) || v < 0 || v > 100) return toast('Escribe un % entre 0 y 100', true); p.avanceManual = Math.round(v); toast('Avance fijado manualmente'); return save(); }
    if (a === 'ovrreset') { p.avanceManual = null; toast('Avance restablecido a calculado'); return save(); }
    const pzb = e.target.closest('[data-pz]'); if (pzb) { const inp = $('#pzVal'); inp.value = Math.max(0, Math.min(projPiezas(p), (parseInt(inp.value, 10) || 0) + +pzb.dataset.pz)); return; }
    if (a === 'pzsave') { p.piezasHechas = Math.max(0, Math.min(projPiezas(p), parseInt($('#pzVal').value, 10) || 0)); toast(`${p.piezasHechas} de ${projPiezas(p)} piezas terminadas`); return save(); }
    if (a === 'sysadd') return sistemaPicker((p.sistemas || []).map(x => x.nombre), names => { p.sistemas = p.sistemas || []; names.forEach(n => p.sistemas.push({ id: uid(), nombre: n, avanceManual: null })); save(); });
    if (a === 'pcard') return cardForm(null, Store.data.board.columns[0].id, { proyectoId: p.id });
    const sm = e.target.closest('[data-sysmenu]');
    if (sm) {
      const s = p.sistemas.find(x => x.id === sm.dataset.sysmenu), sp = sysProgress(p, s);
      return popMenu(sm, [
        { label: 'Fijar avance manual', icon: 'edit', run: () => promptDialog(`Avance de ${s.nombre}`, `% de avance (calculado: ${sp.calc}%)`, sp.manual ? String(sp.value) : '').then(v => { if (v === null) return; const n = parseFloat(v); if (isNaN(n) || n < 0 || n > 100) return toast('Escribe un % entre 0 y 100', true); s.avanceManual = Math.round(n); save(); }) },
        ...(sp.manual ? [{ label: 'Restablecer a calculado', icon: 'reset', run: () => { s.avanceManual = null; save(); } }] : []),
        { label: 'Renombrar', icon: 'edit', run: () => promptDialog('Renombrar sistema', 'Nombre', s.nombre).then(n => { if (n) { s.nombre = n; save(); } }) },
        '-',
        { label: 'Eliminar sistema', icon: 'trash', danger: true, run: async () => { if (!await confirmDialog('Eliminar sistema', `¿Eliminar <b>${esc(s.nombre)}</b>? Sus actividades pasan a "General".`)) return; p.sistemas = p.sistemas.filter(x => x.id !== s.id); Store.data.board.columns.forEach(c => c.cards.forEach(k => { if (k.proyectoId === p.id && k.sistemaId === s.id) k.sistemaId = ''; })); Store.save('board'); save(); } }
      ]);
    }
    const cd = e.target.closest('[data-card]'); if (cd && can('actividades')) { const { col, card } = findCard(cd.dataset.card); if (card) cardForm(card, col.id); return; }
    const rp = e.target.closest('[data-rep]'); if (rp) return openReport(rp.dataset.rep);
    const ul = e.target.closest('[data-budunlink]'); if (ul) { e.stopPropagation(); p.presupuestoIds = (p.presupuestoIds || []).filter(x => x !== ul.dataset.budunlink); const ub = Store.data.presupuestos.find(x => x.id === ul.dataset.budunlink); if (ub && ub.proyectoId === p.id) { ub.proyectoId = ''; Store.save('presupuestos'); } return save(); }
    const bd = e.target.closest('[data-bud]'); if (bd) return openBudget(bd.dataset.bud);
    const rerender = () => { if (PS.view === 'detail' && PS.id === p.id && current === 'proyectos') renderProyectos($('#stage')); };
    if (e.target.closest('[data-act=pmat]')) return invSalida('', p.id, rerender);
    const rf = e.target.closest('[data-regfac]'); if (rf) { const dc = (p.documentos || []).find(x => x.id === rf.dataset.regfac); if (dc) registerProjFactura(p, dc, rerender); return; }
    const tc = e.target.closest('[data-tocob]'); if (tc) { addToCobranza(tc.dataset.tocob); toast('Presupuesto agregado a Cobranza'); return rerender(); }
    const of = e.target.closest('[data-openfac]'); if (of) return facturaDetail(of.dataset.openfac, rerender);
  });
  root.addEventListener('change', e => {
    if (e.target.id === 'budLink' && e.target.value) { (p.presupuestoIds = p.presupuestoIds || []).push(e.target.value); const b = Store.data.presupuestos.find(x => x.id === e.target.value); if (b && !b.proyectoId) { b.proyectoId = p.id; Store.save('presupuestos'); } return save(); }
    const ik = e.target.dataset.inc;
    if (ik !== undefined) { const set = new Set(p.resueltas || []); e.target.checked ? set.add(ik) : set.delete(ik); p.resueltas = [...set]; save(); }
  });
}
/* Agregar sistemas desde la lista (catálogo); admin puede editar la lista */
function sistemaPicker(existing, onAdd) {
  const have = new Set(existing.map(normKey));
  const sel = new Set();
  openModal({
    title: 'Agregar sistemas', size: 'narrow',
    body: `<p class="meta-line">Elige uno o varios. Con ellos se mide el avance del proyecto.</p><div class="toggle-chips" id="sysPick"></div>
      ${isAdmin() ? `<button type="button" class="btn sm ghost" data-catsys style="align-self:flex-start">${ICON.edit}Editar lista de sistemas</button>` : ''}`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>Agregar</button>`,
    onMount(m, close) {
      const draw = () => {
        const opts = catList('sistemas').filter(x => !have.has(normKey(x)));
        m.querySelector('#sysPick').innerHTML = opts.map(x => `<button type="button" class="tchip ${sel.has(x) ? 'on' : ''}" data-sys="${esc(x)}">${esc(x)}</button>`).join('') || '<span class="meta-line">Todos los sistemas de la lista ya están en el proyecto.</span>';
      };
      draw();
      m.querySelector('#sysPick').onclick = e => { const b = e.target.closest('[data-sys]'); if (!b) return; sel.has(b.dataset.sys) ? sel.delete(b.dataset.sys) : sel.add(b.dataset.sys); b.classList.toggle('on'); };
      m.querySelector('[data-catsys]')?.addEventListener('click', () => catalogManager('sistemas', 'Lista de sistemas', draw));
      m.querySelector('[data-save]').onclick = () => { if (!sel.size) return toast('Elige al menos un sistema', true); close(); onAdd([...sel]); };
    }
  });
}
function projectForm(p, prefill) {
  const isNew = !p;
  p = p ? { ...p } : { codigo: nextProjectCode(), nombre: '', clienteId: '', obra: '', direccion: '', responsable: userName(), equipo: [], estatus: 'por_iniciar', fechaInicio: todayISO(), fechaFin: '', notas: '', sistemas: [], presupuestoIds: [], origen: '', servicios: [], saldo: 0, ...(prefill || {}) };
  const origFin = isNew ? '' : (p.fechaFin || '');
  const eq = new Set(p.equipo || []);
  const clientes = [...Store.data.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre));
  let origen = 'Cliente';
  openModal({
    title: isNew ? 'Nuevo proyecto' : 'Editar proyecto', size: 'wide',
    body: `<div class="grid2">
      <div class="field span2"><label>Nombre del proyecto <span class="req">*</span></label><input class="input" name="nombre" value="${esc(p.nombre)}" autofocus placeholder="Ej. Torres de bloques DEWA"></div>
      <div class="field"><label>Cliente <span class="req">*</span></label><select class="input" name="clienteId"><option value="">Seleccionar…</option>${clientes.map(c => `<option value="${esc(c.id)}" ${p.clienteId === c.id ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select></div>
      <div class="field"><label>Código</label><input class="input mono" name="codigo" value="${esc(p.codigo)}"></div>
      <div class="field"><label>Cantidad / piezas</label><input class="input" type="number" min="0" step="1" name="piezas" value="${esc(p.piezas || '')}" placeholder="Ej. 62"><small class="meta-line">Con esto el avance se calcula por piezas terminadas (por cada servicio/fase si hay varios).</small></div>
      <div class="field"><label>Estatus</label><select class="input" name="estatus">${PEST.map(s => `<option value="${s.k}" ${p.estatus === s.k ? 'selected' : ''}>${s.l}</option>`).join('')}</select></div>
      <div class="field span2"><label>Descripción del proyecto</label><textarea class="input" name="direccion" rows="3" placeholder="Qué se va a fabricar, materiales, acabados, entrega…">${esc(p.direccion || '')}</textarea></div>
      <div class="field"><label>Origen</label><select class="input" name="origen"><option value="">Seleccionar…</option>${ORIGENES.map(o => `<option ${p.origen === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>
      <div class="field"><label>Saldo pendiente</label><div class="ro-line">${isNew ? 'Se calcula con los presupuestos vinculados' : fmtSaldo(projSaldo(p))}</div></div>
      <div class="field"><label>Inicio</label><input class="input" type="date" name="fechaInicio" value="${esc(p.fechaInicio)}"></div>
      <div class="field"><label>Fin comprometido</label><input class="input" type="date" name="fechaFin" value="${esc(p.fechaFin)}">${p.fechaFinBase ? `<small class="meta-line">Fecha original: ${fmtDate(p.fechaFinBase)}</small>` : ''}</div>
      <div class="field span2 reprog-box" id="reprogBox" hidden>
        <b>Cambio de fecha de entrega</b><p class="meta-line">Se guarda en el historial; la fecha original se conserva como referencia.</p>
        <div class="seg" id="origSeg"><button type="button" data-o="Cliente" class="on">Por el cliente</button><button type="button" data-o="Interno">Interno</button></div>
        <input class="input" name="motivo" placeholder="Motivo del cambio (requerido)" maxlength="200" style="margin-top:8px">
      </div>
      <div class="field"><label>Responsable</label><input class="input" name="responsable" list="eqList" value="${esc(p.responsable)}"><datalist id="eqList">${teamNames().map(n => `<option value="${esc(n)}">`).join('')}</datalist></div>
      <div class="field"><label>Equipo asignado</label><div class="toggle-chips" id="eqChips">${teamNames().map(n => `<button type="button" class="tchip ${eq.has(n) ? 'on' : ''}" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>
      ${isNew ? `<div class="field span2"><label>Sistemas del proyecto <span class="meta-line">(con ellos se mide el avance)</span></label><div style="display:flex;gap:8px;align-items:flex-start"><div class="toggle-chips" id="sysChipsNew" style="flex:1"></div>${isAdmin() ? `<button type="button" class="icon-btn" data-catsys title="Editar lista de sistemas (admin)" style="border:1px solid var(--line);flex:none">${ICON.edit}</button>` : ''}</div></div>` : ''}
      <div class="field span2"><label>Notas</label><textarea class="input" name="notas" rows="3">${esc(p.notas)}</textarea></div>
    </div>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}${isNew ? 'Crear proyecto' : 'Guardar'}</button>`,
    onMount(m, close) {
      const f = n => m.querySelector(`[name=${n}]`);
      const chk = () => { m.querySelector('#reprogBox').hidden = !(origFin && f('fechaFin').value && f('fechaFin').value !== origFin); };
      f('fechaFin').addEventListener('change', chk); f('fechaFin').addEventListener('input', chk);
      m.querySelector('#origSeg').onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; origen = b.dataset.o; $$('#origSeg button', m).forEach(x => x.classList.toggle('on', x === b)); };
      const sysSel = new Set((p.sistemas || []).map(x => x.nombre));
      const drawSys = () => { const box = m.querySelector('#sysChipsNew'); if (!box) return; const all = [...new Set([...catList('sistemas'), ...sysSel])]; box.innerHTML = all.map(x => `<button type="button" class="tchip ${sysSel.has(x) ? 'on' : ''}" data-sys="${esc(x)}">${esc(x)}</button>`).join(''); };
      drawSys();
      m.querySelector('#sysChipsNew')?.addEventListener('click', e => { const b = e.target.closest('[data-sys]'); if (!b) return; sysSel.has(b.dataset.sys) ? sysSel.delete(b.dataset.sys) : sysSel.add(b.dataset.sys); b.classList.toggle('on'); });
      m.querySelector('[data-catsys]')?.addEventListener('click', () => catalogManager('sistemas', 'Lista de sistemas', drawSys));
      m.querySelector('#eqChips').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; b.classList.toggle('on'); eq.has(b.dataset.n) ? eq.delete(b.dataset.n) : eq.add(b.dataset.n); };
      m.querySelector('[data-save]').onclick = () => {
        const nombre = f('nombre').value.trim(), clienteId = f('clienteId').value;
        if (!nombre) { f('nombre').classList.add('invalid'); f('nombre').focus(); return; }
        if (!clienteId) { f('clienteId').classList.add('invalid'); f('clienteId').focus(); return; }
        const fi = f('fechaInicio').value, ff = f('fechaFin').value;
        if (fi && ff && ff < fi) { f('fechaFin').classList.add('invalid'); return toast('El fin no puede ser antes del inicio', true); }
        const changed = origFin && ff && ff !== origFin;
        if (changed && !f('motivo').value.trim()) { f('motivo').classList.add('invalid'); f('motivo').focus(); return toast('Escribe el motivo del cambio de fecha', true); }
        const c = Store.data.clientes.find(x => x.id === clienteId);
        const rec = { nombre, clienteId, clienteNombre: c ? c.nombre : '', codigo: f('codigo').value.trim() || nextProjectCode(), obra: p.obra || '', piezas: Math.max(0, parseInt(f('piezas').value, 10) || 0), estatus: f('estatus').value, direccion: f('direccion').value.trim(), fechaInicio: fi, fechaFin: ff, responsable: f('responsable').value.trim(), equipo: [...eq], notas: f('notas').value.trim(), origen: f('origen').value, updated: new Date().toISOString() };
        let target;
        if (isNew) {
          const sis = [...sysSel].map(n => ({ id: uid(), nombre: n, avanceManual: null }));
          target = { id: uid(), created: new Date().toISOString(), createdBy: ME.username, avanceManual: null, resueltas: [], reprogramaciones: [], presupuestoIds: p.presupuestoIds || [], ...rec, sistemas: sis, fechaFinBase: ff || '' };
          Store.data.proyectos.unshift(target);
          (target.presupuestoIds || []).forEach(id => { const b = Store.data.presupuestos.find(x => x.id === id); if (b) b.proyectoId = target.id; });
          if (target.presupuestoIds.length) Store.save('presupuestos');
          toast('Proyecto creado');
        } else {
          target = projById(p.id);
          if (changed) (target.reprogramaciones = target.reprogramaciones || []).push({ de: origFin, a: ff, motivo: f('motivo').value.trim(), origen, by: ME.username, byName: userName(), at: new Date().toISOString() });
          Object.assign(target, rec);
          if (target.pendientes && target.direccion) target.pendientes = target.pendientes.filter(x => !x.startsWith('Dirección') && !x.startsWith('Descripción'));
          if (!target.fechaFinBase && ff) target.fechaFinBase = ff;
          toast(changed ? 'Fecha reprogramada (se conserva la original)' : 'Proyecto actualizado');
        }
        Store.save('proyectos'); close();
        PS.view = 'detail'; PS.id = target.id;
        if (current === 'proyectos') renderProyectos($('#stage')); else go('proyectos');
      };
    }
  });
}
function projectFromBudget(b) {
  const ex = b.proyectoId && projById(b.proyectoId);
  if (ex) return openProject(ex.id);
  const d = b.data || {};
  const sis = d.sistemaNombre && !/^sistema general$/i.test(d.sistemaNombre.trim()) ? [{ id: uid(), nombre: d.sistemaNombre, avanceManual: null }] : [];
  if (current !== 'proyectos') go('proyectos');
  const parts = d.partidas || [], secs = [...new Set(parts.map(x => x.seccion).filter(Boolean))];
  const piezas = parts.length === 1 ? Math.round(+parts[0].cantidad || 0) : (parts.length && parts.every(x => /^(pza|pieza|pz)$/i.test(x.unidad || '')) ? Math.max(...parts.map(x => Math.round(+x.cantidad || 0))) : 0);
  projectForm(null, { nombre: b.titulo || d.titulo || d.obra || '', clienteId: b.clienteId || d.clienteId || '', obra: d.obra || '', piezas, direccion: parts.map(x => x.concepto).join(' · ').slice(0, 400), presupuestoIds: [b.id], sistemas: sis.length ? sis : secs.length > 1 ? secs.map(n => ({ id: uid(), nombre: n, avanceManual: null })) : [] });
}
function pickBudgetForProject() {
  const list = Store.data.presupuestos.filter(b => !(b.proyectoId && projById(b.proyectoId)));
  if (!list.length) return toast('No hay presupuestos sin proyecto', true);
  openModal({
    title: 'Crear proyecto desde presupuesto', size: 'narrow',
    body: `<div class="plinks">${list.map(b => `<div class="plink" data-pick="${b.id}">${ICON.cash}<span><b>${esc(b.folio || 'Sin folio')}</b><small>${esc(b.clienteNombre || '')} · ${fmtDate(b.fecha)} · $${AGIS_money(b.total)} ${esc(b.moneda || '')}</small></span></div>`).join('')}</div>`,
    onMount(m, close) { m.addEventListener('click', e => { const x = e.target.closest('[data-pick]'); if (!x) return; close(); setTimeout(() => projectFromBudget(Store.data.presupuestos.find(b => b.id === x.dataset.pick)), 200); }); }
  });
}

/* ================= COBRANZA ================= */
const FORMAS_PAGO = ['Transferencia', 'Efectivo', 'Tarjeta', 'Depósito', 'Cheque', 'Isaac Shturman', 'Otro'];
const TIPOS_PAGO = { anticipo: 'Anticipo', pago: 'Pago parcial', liquidacion: 'Liquidación' };
const CB = { tab: 'abiertas', q: '' };
const cobMap = () => (Store.data.cobranza = Store.data.cobranza || {});
const budgetById = id => Store.data.presupuestos.find(b => b.id === id);
const daysFrom = iso => { const d = parseD(iso); if (!d) return 0; const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((t - d) / 864e5); };
/* Estado de cobro de un presupuesto (null si no está en Cobranza) */
function cobState(bid) {
  const c = cobMap()[bid], b = budgetById(bid);
  if (!c || !b) return null;
  const total = r2(b.total), pagado = r2((c.pagos || []).reduce((a, p) => a + (+p.monto || 0), 0)), saldo = r2(total - pagado);
  const vencido = saldo > 0.009 && c.vence ? Math.max(0, daysFrom(c.vence)) : 0;
  const estado = c.cancelado ? 'cancelado' : saldo <= 0.009 ? 'pagado' : vencido > 0 ? 'vencido' : pagado > 0 ? 'parcial' : 'pendiente';
  return { b, c, total, pagado, saldo, vencido, estado, moneda: b.moneda || 'MXN' };
}
const COB_EST = {
  pendiente: { l: 'Pendiente', c: '#475569', bg: '#f2f4f7' }, parcial: { l: 'Pago parcial', c: '#1a8f79', bg: '#e6f8f3' },
  vencido: { l: 'Vencido', c: '#be1e1e', bg: '#fef1f1' }, pagado: { l: 'Pagado', c: '#15803d', bg: '#ecfdf3' }, cancelado: { l: 'Cancelado', c: '#9aa1ad', bg: '#f5f6f8' }
};
const cobPill = e => `<span class="cob-pill" style="--cc:${COB_EST[e].c};--cb:${COB_EST[e].bg}">${COB_EST[e].l}</span>`;
function cobAll() { return Object.keys(cobMap()).map(cobState).filter(Boolean); }
function cobOverdue() { return cobAll().filter(s => s.estado === 'vencido'); }
function cobBadge() {
  const el = $('.sb-item[data-mod=cobranza]'); if (!el) return;
  const n = can('cobranza') ? cobOverdue().length : 0;
  let bd = el.querySelector('.sb-badge');
  if (!n) { if (bd) bd.remove(); return; }
  if (!bd) { bd = document.createElement('span'); bd.className = 'sb-badge'; el.appendChild(bd); }
  bd.textContent = n; bd.title = `${n} cuenta${n > 1 ? 's' : ''} vencida${n > 1 ? 's' : ''}`;
}
function addToCobranza(bid, opts = {}) {
  const b = budgetById(bid); if (!b) return toast('El presupuesto ya no existe', true);
  if (b.prospecto && !b.clienteId && !opts.skipProsp) setTimeout(() => { toast('Este presupuesto tiene un cliente sin registrar'); prospDecide(bid); }, 300);
  const m = cobMap();
  if (!m[bid]) m[bid] = { alta: todayISO(), metodo: 'PUE', factura: true, vence: opts.vence || todayISO(), pagos: [], by: ME.username };
  Store.save('cobranza'); cobBadge();
  return m[bid];
}
function renderCobranza(stage) {
  stage.innerHTML = `
  <section class="panel" id="cobranza">
    <div class="view-head">
      <div><h1>Cobranza</h1><p>Pagos y anticipos por presupuesto, facturas emitidas y recibidas, saldos pendientes y cuentas vencidas.</p></div>
      <div class="actions"><button class="btn" data-act="cexport">${ICON.download}Exportar</button><button class="btn" data-act="cfimport">${ICON.receipt}Importar facturas</button><button class="btn" data-act="cadd">${ICON.plus}Agregar presupuesto</button><button class="btn primary" data-act="cpago">${ICON.cash}Registrar pago</button></div>
    </div>
    <div class="seg cob-view" id="cbView"><button data-cbview="cuentas">Cuentas por presupuesto</button><button data-cbview="facturas">Facturas</button></div>
    <div id="cbFact"></div>
    <div id="cbCuentas">
    <div class="kpis cob-kpis" id="cbKpis"></div>
    <div class="tabs" id="cbTabs"></div>
    <div class="toolbar"><div class="search">${ICON.search}<input class="input" id="cbSearch" placeholder="Buscar folio, cliente, RFC o proyecto…" value="${esc(CB.q)}"></div></div>
    <div class="table-wrap"><div class="table-scroll"><table class="dt cob-dt"><thead><tr><th>Folio / proyecto</th><th>Cliente</th><th>Método</th><th class="r">Total</th><th class="r">Pagado</th><th class="r">Saldo</th><th>Vence</th><th>Estado</th><th></th></tr></thead><tbody id="cbBody"></tbody></table></div></div>
    </div>
  </section>`;
  const root = $('#cobranza');
  $('#cbSearch').addEventListener('input', debounce(e => { CB.q = e.target.value; drawCobranza(); }, 160));
  root.addEventListener('click', e => {
    const t = e.target.closest('[data-cbtab]'); if (t) { CB.tab = t.dataset.cbtab; drawCobranza(); return; }
    const v = e.target.closest('[data-cbview]'); if (v) { FB.view = v.dataset.cbview; cobView(); return; }
    const ft = e.target.closest('[data-fbtab]'); if (ft) { FB.tab = ft.dataset.fbtab; drawFacturas(); return; }
    const fq = e.target.closest('[data-fquick]'); if (fq) { e.stopPropagation(); return facQuick(fq); }
    const fr = e.target.closest('[data-fid]'); if (fr) return facturaDetail(fr.dataset.fid);
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'cfimport') return importFacturasPick();
    if (a === 'cpago') return pagoStart();
    if (a === 'cadd') return pickBudgetForCobranza();
    if (a === 'cexport') return exportCobranza();
    const row = e.target.closest('[data-cbid]'); if (row) return cobDetail(row.dataset.cbid);
  });
  cobView();
}
function cobView() {
  $$('#cbView button').forEach(b => b.classList.toggle('on', b.dataset.cbview === FB.view));
  $('#cbCuentas').hidden = FB.view !== 'cuentas'; $('#cbFact').hidden = FB.view !== 'facturas';
  if (FB.view === 'facturas') drawFacturas(); else drawCobranza();
}
const COB_TABS = [
  { k: 'abiertas', l: 'Por cobrar', f: s => ['pendiente', 'parcial', 'vencido'].includes(s.estado) },
  { k: 'vencidas', l: 'Vencidas', f: s => s.estado === 'vencido' },
  { k: 'pagadas', l: 'Pagadas', f: s => s.estado === 'pagado' },
  { k: 'todas', l: 'Todas', f: () => true }
];
function drawCobranza() {
  if (!$('#cobranza')) return;
  const all = cobAll();
  const mxn = all.filter(s => s.moneda !== 'USD' && s.estado !== 'cancelado');
  const porCobrar = mxn.reduce((a, s) => a + Math.max(0, s.saldo), 0), vencido = mxn.filter(s => s.estado === 'vencido').reduce((a, s) => a + s.saldo, 0);
  const ym = todayISO().slice(0, 7);
  const cobradoMes = mxn.reduce((a, s) => a + (s.c.pagos || []).filter(p => (p.fecha || '').startsWith(ym)).reduce((x, p) => x + (+p.monto || 0), 0), 0);
  const nVenc = all.filter(s => s.estado === 'vencido').length, ppdRep = all.reduce((a, s) => a + (s.c.metodo === 'PPD' ? (s.c.pagos || []).filter(p => !p.rep).length : 0), 0);
  const k0 = n => '$' + AGIS_money(n).replace(/\.\d+$/, '');
  $('#cbKpis').innerHTML = `
    <div class="kpi"><small>Por cobrar</small><b>${k0(porCobrar)}</b><span>${all.filter(COB_TABS[0].f).length} cuentas abiertas (MXN)</span></div>
    <div class="kpi ${nVenc ? 'bad' : ''}"><small>Vencido</small><b>${k0(vencido)}</b><span>${nVenc} cuenta${nVenc === 1 ? '' : 's'}</span></div>
    <div class="kpi"><small>Cobrado este mes</small><b>${k0(cobradoMes)}</b><span>${MES[new Date().getMonth()]} ${new Date().getFullYear()}</span></div>
    <div class="kpi ${ppdRep ? 'warn' : ''}"><small>Complementos de pago</small><b>${ppdRep}</b><span>pagos PPD sin REP (fase 3)</span></div>`;
  $('#cbTabs').innerHTML = COB_TABS.map(t => `<button class="tab ${CB.tab === t.k ? 'on' : ''}" data-cbtab="${t.k}">${t.l} <span class="badge">${pad(all.filter(t.f).length)}</span></button>`).join('');
  const q = normKey(CB.q), tab = COB_TABS.find(t => t.k === CB.tab) || COB_TABS[0];
  const list = all.filter(tab.f).filter(s => {
    if (!q) return true;
    const cl = Store.data.clientes.find(c => c.id === s.b.clienteId) || {};
    return normKey([s.b.folio, s.b.clienteNombre, s.b.titulo, cl.rfc].join(' ')).includes(q);
  }).sort((a, b) => (b.vencido - a.vencido) || String(a.c.vence || '').localeCompare(String(b.c.vence || '')));
  const money = s => `$${AGIS_money(s)}`;
  $('#cbBody').innerHTML = list.length ? list.map(s => {
    const cl = Store.data.clientes.find(c => c.id === s.b.clienteId) || {};
    return `<tr data-cbid="${esc(s.b.id)}" class="cob-row">
      <td><div class="cname"><b class="mono">${esc(s.b.folio || 'Sin folio')}</b><small>${esc(s.b.titulo || '')}</small></div></td>
      <td><div class="cname"><b>${esc(s.b.clienteNombre || '—')}</b><small class="mono">${esc(cl.rfc || '')}</small></div></td>
      <td><span class="chip">${esc(s.c.metodo || 'PUE')}</span>${s.c.factura === false ? ' <span class="chip">Sin factura</span>' : ''}</td>
      <td class="r money">${money(s.total)}${s.moneda === 'USD' ? ' <small>USD</small>' : ''}</td>
      <td class="r money">${money(s.pagado)}</td>
      <td class="r money"><b>${money(Math.max(0, s.saldo))}</b></td>
      <td>${s.c.vence ? fmtDate(s.c.vence) : '—'}${s.vencido ? `<small class="cob-late">${s.vencido} día${s.vencido === 1 ? '' : 's'} vencido</small>` : ''}</td>
      <td>${cobPill(s.estado)}</td>
      <td class="act"><span class="icon-btn">${ICON.right}</span></td></tr>`;
  }).join('') : `<tr><td colspan="9"><div class="empty" style="padding:30px">${ICON.wallet}<b>Sin cuentas en esta vista</b>Agrega un presupuesto aprobado para empezar a registrar sus pagos.</div></td></tr>`;
  cobBadge();
}
function pickBudgetForCobranza() {
  const m = cobMap();
  const avail = Store.data.presupuestos.filter(b => !m[b.id]);
  if (!avail.length) return toast('No hay presupuestos guardados pendientes de agregar', true);
  openModal({
    title: 'Agregar presupuesto a Cobranza', size: 'narrow',
    body: `<div class="field"><label>Presupuesto aprobado</label><select class="input" id="cbPick">${avail.map(b => `<option value="${b.id}">${esc(b.folio || 'Sin folio')} · ${esc(b.clienteNombre || '')} · $${AGIS_money(b.total)} ${esc(b.moneda || '')}</option>`).join('')}</select></div>
      <div class="grid2"><div class="field"><label>Método de pago (CFDI)</label><select class="input" id="cbMet"><option value="PUE">PUE · una sola exhibición</option><option value="PPD">PPD · parcialidades o diferido</option></select></div>
      <div class="field"><label>Fecha límite de pago</label><input class="input" type="date" id="cbVence" value="${todayISO()}"></div></div>
      <label class="tq-check" style="margin-top:4px"><input type="checkbox" id="cbFact" checked><span>Esta venta <b>se factura</b> (desmarca si el cliente no pidió factura)</span></label>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-go>${ICON.plus}Agregar</button>`,
    onMount(md, close) {
      md.querySelector('[data-go]').onclick = () => {
        const bid = md.querySelector('#cbPick').value, c = addToCobranza(bid, { vence: md.querySelector('#cbVence').value || todayISO() });
        c.metodo = md.querySelector('#cbMet').value; c.factura = md.querySelector('#cbFact').checked;
        Store.save('cobranza'); close(); drawCobranza(); cobDetail(bid);
      };
    }
  });
}
function cobDetail(bid) {
  const s = cobState(bid); if (!s) return;
  const cl = Store.data.clientes.find(c => c.id === s.b.clienteId) || {};
  const pagosHTML = () => {
    const st = cobState(bid);
    return (st.c.pagos || []).length ? `<div class="cob-pagos">${st.c.pagos.slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))).map(p => `
      <div class="cob-pago"><span class="cob-pi">${ICON.cash.replace('width="20" height="20"', 'width="16" height="16"')}</span>
        <span class="cob-pt"><b>$${AGIS_money(p.monto)} · ${esc(TIPOS_PAGO[p.tipo] || 'Pago')}</b><small>${fmtDate(p.fecha)} · ${esc(p.forma || '')}${p.rastreo ? ' · Rastreo ' + esc(p.rastreo) : ''}${p.ref ? ' · Ref. ' + esc(p.ref) : ''}${p.nota ? ' · ' + esc(p.nota) : ''}</small></span>
        ${p.docId ? `<a class="icon-btn" href="/api/docs/${esc(p.docId)}" title="Ver comprobante">${ICON.download}</a>` : ''}
        ${st.c.metodo === 'PPD' ? `<span class="chip ${p.rep ? 'ok' : 'warn'}">${p.rep ? 'REP emitido' : 'REP pendiente'}</span>` : ''}
        <button type="button" class="icon-btn" data-pedit="${p.id}" title="Editar">${ICON.edit}</button><button type="button" class="icon-btn danger" data-pdel="${p.id}" title="Eliminar">${ICON.trash}</button></div>`).join('')}</div>`
      : '<p class="meta-line">Aún no hay pagos registrados.</p>';
  };
  const sumHTML = () => {
    const st = cobState(bid);
    return `<div class="cob-sum"><div><small>Total</small><b>$${AGIS_money(st.total)}</b></div><div><small>Pagado</small><b>$${AGIS_money(st.pagado)}</b></div><div class="${st.saldo > 0.009 ? 'due' : 'ok'}"><small>Saldo</small><b>$${AGIS_money(Math.max(0, st.saldo))}</b></div><div><small>Estado</small>${cobPill(st.estado)}${st.vencido ? `<small class="cob-late">${st.vencido} días vencido</small>` : ''}</div></div>`;
  };
  openModal({
    title: `Cobranza · ${s.b.folio || 'Sin folio'}`, size: 'wide',
    body: `<p class="meta-line" style="margin-top:0">${esc(s.b.clienteNombre || '')}${cl.rfc ? ' · RFC ' + esc(cl.rfc) : ''} · ${esc(s.b.titulo || '')} · Presupuesto del ${fmtDate(s.b.fecha)}</p>
      <div id="cdSum">${sumHTML()}</div>
      <div class="grid3" style="margin-top:14px">
        <div class="field"><label>Método de pago (CFDI)</label><select class="input" data-cf="metodo"><option value="PUE" ${s.c.metodo !== 'PPD' ? 'selected' : ''}>PUE · una sola exhibición</option><option value="PPD" ${s.c.metodo === 'PPD' ? 'selected' : ''}>PPD · parcialidades</option></select></div>
        <div class="field"><label>Fecha límite de pago</label><input class="input" type="date" data-cf="vence" value="${esc(s.c.vence || '')}"></div>
        <div class="field"><label>Facturación</label><select class="input" data-cf="factura"><option value="1" ${s.c.factura !== false ? 'selected' : ''}>Con factura</option><option value="0" ${s.c.factura === false ? 'selected' : ''}>Sin factura (cuenta aparte)</option></select></div>
      </div>
      ${(() => { const fl = (Store.data.facturas || []).filter(f => f.presupuestoId === bid); return fl.length ? `<div class="fac-mini">${fl.map(f => `<span class="chip">${ICON.receipt.replace('width="20" height="20"', 'width="12" height="12"')} Factura ${esc(f.folio || f.uuid.slice(0, 8))} · $${AGIS_money(f.total)} · ${FAC_EST[f.estado].l}</span>`).join('')}</div>` : ''; })()}
      <div class="sec-h" style="margin-top:18px"><h2>Pagos y anticipos</h2><button type="button" class="btn sm primary" data-padd>${ICON.plus}Registrar pago</button></div>
      <div id="cdPagos">${pagosHTML()}</div>`,
    foot: `<button class="btn danger left" data-cdel>${ICON.trash}Quitar de Cobranza</button><button class="btn" data-copen>${ICON.open}Abrir presupuesto</button><button class="btn primary" data-x>Listo</button>`,
    onClose: () => drawCobranza(),
    onMount(m, close) {
      const redraw = () => { m.querySelector('#cdSum').innerHTML = sumHTML(); m.querySelector('#cdPagos').innerHTML = pagosHTML(); drawCobranza(); };
      m.addEventListener('change', e => {
        const k = e.target.dataset.cf; if (!k) return;
        const c = cobMap()[bid];
        c[k] = k === 'factura' ? e.target.value === '1' : e.target.value;
        Store.save('cobranza'); redraw();
      });
      m.addEventListener('click', async e => {
        if (e.target.closest('[data-padd]')) return pagoForm(bid, null, redraw);
        const pe = e.target.closest('[data-pedit]'); if (pe) return pagoForm(bid, pe.dataset.pedit, redraw);
        const pd = e.target.closest('[data-pdel]');
        if (pd) { if (!await confirmDialog('Eliminar pago', '¿Eliminar este pago registrado?')) return; const c = cobMap()[bid]; c.pagos = c.pagos.filter(p => p.id !== pd.dataset.pdel); Store.save('cobranza'); syncBudgetFacturas(bid); redraw(); return; }
        if (e.target.closest('[data-copen]')) { close(); return openBudget(bid); }
        if (e.target.closest('[data-cdel]')) {
          if (!await confirmDialog('Quitar de Cobranza', 'Se borrarán también sus pagos registrados. El presupuesto no se elimina.', 'Quitar')) return;
          delete cobMap()[bid]; Store.save('cobranza'); close(); drawCobranza();
        }
      });
    }
  });
}
function pagoForm(bid, pid, onDone) {
  const c = cobMap()[bid], s = cobState(bid);
  const p = pid ? { ...c.pagos.find(x => x.id === pid) } : { fecha: todayISO(), monto: '', forma: 'Transferencia', tipo: (c.pagos || []).length ? 'pago' : 'anticipo', ref: '', nota: '' };
  const saldoSin = r2(s.saldo + (pid ? +p.monto || 0 : 0));
  openModal({
    title: pid ? 'Editar pago' : 'Registrar pago', size: 'narrow',
    body: `<div class="grid2">
      <div class="field"><label>Fecha <span class="req">*</span></label><input class="input" type="date" name="fecha" value="${esc(p.fecha)}"></div>
      <div class="field"><label>Monto <span class="req">*</span></label><div style="display:flex;gap:6px"><input class="input" type="number" min="0" step="0.01" inputmode="decimal" name="monto" value="${esc(p.monto)}" placeholder="0.00"><button type="button" class="btn sm" data-all title="Liquidar saldo">Saldo</button></div><small class="meta-line">Saldo antes de este pago: $${AGIS_money(saldoSin)}</small></div>
      <div class="field"><label>Tipo</label><select class="input" name="tipo">${Object.entries(TIPOS_PAGO).map(([k, l]) => `<option value="${k}" ${p.tipo === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="field"><label>Forma de pago</label><select class="input" name="forma">${catList('formasPago').map(f => `<option ${p.forma === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}${p.forma && !catList('formasPago').includes(p.forma) ? `<option selected>${esc(p.forma)}</option>` : ''}</select></div>
      <div class="field"><label>Referencia / folio bancario</label><input class="input" name="ref" value="${esc(p.ref || '')}" maxlength="60"></div>
      <div class="field"><label>Nota</label><input class="input" name="nota" value="${esc(p.nota || '')}" maxlength="160"></div>
      ${c.metodo === 'PPD' ? `<label class="tq-check span2"><input type="checkbox" name="rep" ${p.rep ? 'checked' : ''}><span>Ya se emitió el <b>complemento de pago (REP)</b></span></label>` : ''}
    </div>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}Guardar</button>`,
    onMount(m, close) {
      const f = n => m.querySelector(`[name=${n}]`);
      m.querySelector('[data-all]').onclick = () => { f('monto').value = Math.max(0, saldoSin).toFixed(2); f('tipo').value = 'liquidacion'; };
      m.querySelector('[data-save]').onclick = () => {
        const monto = r2(parseFloat(f('monto').value)), fecha = f('fecha').value;
        if (!fecha) { f('fecha').classList.add('invalid'); return; }
        if (!(monto > 0)) { f('monto').classList.add('invalid'); f('monto').focus(); return; }
        if (monto > saldoSin + 0.009 && !confirm('El monto es mayor al saldo pendiente. ¿Registrarlo de todos modos?')) return;
        const rec = { fecha, monto, tipo: f('tipo').value, forma: f('forma').value, ref: f('ref').value.trim(), nota: f('nota').value.trim(), rep: f('rep') ? f('rep').checked : !!p.rep, by: ME.username, at: new Date().toISOString() };
        c.pagos = c.pagos || [];
        if (pid) { const i = c.pagos.findIndex(x => x.id === pid); c.pagos[i] = { ...c.pagos[i], ...rec }; } else c.pagos.push({ id: uid(), ...rec });
        Store.save('cobranza'); syncBudgetFacturas(bid); close(); toast('Pago guardado'); onDone && onDone();
      };
    }
  });
}
function exportCobranza() {
  const rows = [['Folio', 'Proyecto', 'Cliente', 'RFC', 'Método', 'Factura', 'Moneda', 'Total', 'Pagado', 'Saldo', 'Vence', 'Días vencido', 'Estado']];
  cobAll().forEach(s => { const cl = Store.data.clientes.find(c => c.id === s.b.clienteId) || {}; rows.push([s.b.folio, s.b.titulo, s.b.clienteNombre, cl.rfc || '', s.c.metodo, s.c.factura === false ? 'No' : 'Sí', s.moneda, s.total, s.pagado, s.saldo, s.c.vence || '', s.vencido, COB_EST[s.estado].l]); });
  rows.push([]); rows.push(['Pagos']); rows.push(['Folio', 'Fecha', 'Monto', 'Tipo', 'Forma', 'Referencia', 'Nota', 'REP']);
  cobAll().forEach(s => (s.c.pagos || []).forEach(p => rows.push([s.b.folio, p.fecha, p.monto, TIPOS_PAGO[p.tipo] || '', p.forma, p.ref || '', p.nota || '', s.c.metodo === 'PPD' ? (p.rep ? 'Sí' : 'No') : ''])));
  const csv = '﻿' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  download(`cobranza-tridi-${todayISO()}.csv`, new Blob([csv], { type: 'text/csv;charset=utf-8' }));
}

/* ================= CORREO (Hostinger) ================= */
const MS = { group: 'all', dir: 'all', q: '', sel: null, groups: null, items: [], more: false, status: null, timer: null };
async function mailApi(method, path, body) {
  const r = await fetch('/api/mail' + path, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401) { sessionExpired(); throw new Error('Sesión expirada'); }
  if (!r.ok) throw new Error(d.error || 'Error de correo');
  return d;
}
const mailWhen = ts => { const d = new Date(ts), t = new Date(); return d.toDateString() === t.toDateString() ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : `${pad(d.getDate())} ${MES[d.getMonth()]}${d.getFullYear() !== t.getFullYear() ? ' ' + d.getFullYear() : ''}`; };
const fmtBytes = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
function renderCorreo(stage) {
  stage.innerHTML = `
  <section class="mail" id="mail">
    <aside class="mail-groups">
      <div class="mail-gh"><button class="btn primary" data-mcompose style="flex:1;justify-content:center">${ICON.edit}Redactar</button><button class="icon-btn" data-msync title="Sincronizar">${ICON.reset}</button></div>
      <div class="mail-status" id="mStatus"></div>
      <div id="mGroups" class="mail-glist"></div>
    </aside>
    <div class="mail-list">
      <div class="mail-lh">
        <div class="search">${ICON.search}<input class="input" id="mSearch" placeholder="Buscar asunto, remitente…" value="${esc(MS.q)}"></div>
        <div class="seg" id="mDir"><button data-mdir="all">Todos</button><button data-mdir="unread">No leídos</button><button data-mdir="in">Recibidos</button><button data-mdir="out">Enviados</button></div>
      </div>
      <div id="mItems" class="mail-items"></div>
    </div>
    <div class="mail-read" id="mRead"><div class="empty" style="padding:60px 20px">${ICON.inbox}<b>Selecciona un correo</b>Los correos se agrupan por cliente según su correo registrado en Clientes.</div></div>
  </section>`;
  const root = $('#mail');
  $('#mSearch').addEventListener('input', debounce(e => { MS.q = e.target.value; loadMailList(); }, 220));
  root.addEventListener('click', e => {
    const g = e.target.closest('[data-mgroup]'); if (g) { MS.group = g.dataset.mgroup; drawMailGroups(); loadMailList(); return; }
    const d = e.target.closest('[data-mdir]'); if (d) { MS.dir = d.dataset.mdir; loadMailList(); return; }
    const it = e.target.closest('[data-mid]'); if (it) return openMail(it.dataset.mid);
    if (e.target.closest('[data-mcompose]')) return composeMail({});
    if (e.target.closest('[data-msync]')) return syncMail(true);
    if (e.target.closest('[data-mmore]')) return loadMailList(true);
    if (e.target.closest('[data-mprov]')) return proveedoresManager(() => refreshMail(true));
  });
  initMail();
}
async function initMail() {
  try { MS.status = await mailApi('GET', '/status'); } catch (e) { MS.status = { enabled: false, error: e.message }; }
  drawMailStatus();
  if (!MS.status.enabled) {
    $('#mItems').innerHTML = `<div class="empty" style="padding:40px 20px">${ICON.lock}<b>Correo sin configurar</b>Agrega en Easypanel las variables <code>MAIL_USER</code> (ej. contacto@tridimx.tech) y <code>MAIL_PASS</code>, y vuelve a desplegar.</div>`;
    $('#mGroups').innerHTML = ''; return;
  }
  await refreshMail();
  mailApi('POST', '/sync').then(() => refreshMail(true)).catch(() => {});
  clearInterval(MS.timer);
  MS.timer = setInterval(() => { if (current !== 'correo') return clearInterval(MS.timer); refreshMail(true); }, 60e3);
}
function drawMailStatus() {
  const s = MS.status || {}, el = $('#mStatus'); if (!el) return;
  el.innerHTML = s.enabled ? `<span class="${s.error ? 'bad' : ''}">${esc(s.user)}</span><small>${s.error ? esc(s.error) : s.syncing ? 'Sincronizando…' : s.lastSync ? 'Actualizado ' + timeAgo(s.lastSync) : 'Conectando…'}</small>` : '';
}
async function refreshMail(silent) {
  try {
    const [st, gr] = await Promise.all([mailApi('GET', '/status'), mailApi('GET', '/groups')]);
    MS.status = st; MS.groups = gr; drawMailStatus(); drawMailGroups(); mailBadge(gr.unread);
    await loadMailList(false, silent);
  } catch (e) { if (!silent) toast(e.message, true); }
}
async function syncMail(manual) {
  const b = $('[data-msync]'); if (b) b.classList.add('spin');
  try { const r = await mailApi('POST', '/sync'); if (manual) toast(r.ok ? (r.nuevos ? `${r.nuevos} correo${r.nuevos > 1 ? 's' : ''} nuevo${r.nuevos > 1 ? 's' : ''}` : 'Sin correos nuevos') : r.error, !r.ok); await refreshMail(true); }
  catch (e) { toast(e.message, true); }
  finally { if (b) b.classList.remove('spin'); }
}
function mailBadge(n) {
  const el = $('.sb-item[data-mod=correo]'); if (!el) return;
  let bd = el.querySelector('.sb-badge.info');
  if (!n) { if (bd) bd.remove(); return; }
  if (!bd) { bd = document.createElement('span'); bd.className = 'sb-badge info'; el.appendChild(bd); }
  bd.textContent = n > 99 ? '99+' : n;
}
function drawMailGroups() {
  const el = $('#mGroups'); if (!el || !MS.groups) return;
  const g = MS.groups.groups;
  const item = x => `<button class="mail-g ${MS.group === x.key ? 'on' : ''}" data-mgroup="${esc(x.key)}"><span class="mg-ico t-${x.type}">${x.type === 'cliente' ? ICON.user : x.type === 'proveedor' ? ICON.truck : x.type === 'dominio' ? ICON.building : ICON.inbox}</span><span class="mg-l">${esc(x.label)}</span>${x.unread ? `<b class="mg-n">${x.unread}</b>` : `<small>${x.count}</small>`}</button>`;
  const sec = (t, list) => list.length ? `<div class="mail-gt">${t}</div>${list.map(item).join('')}` : '';
  el.innerHTML = item({ key: 'all', label: 'Todos los correos', type: 'all', count: MS.groups.total, unread: MS.groups.unread })
    + sec('Clientes', g.filter(x => x.type === 'cliente'))
    + `<div class="mail-gt mail-gt-act">Proveedores<button class="icon-btn" data-mprov title="Administrar proveedores">${ICON.edit}</button></div>${g.filter(x => x.type === 'proveedor').map(item).join('') || '<p class="mail-gempty">Asigna remitentes como proveedor desde un correo.</p>'}`
    + sec('Otros dominios', g.filter(x => x.type === 'dominio'))
    + sec('Sin asignar', g.filter(x => x.type === 'sin'));
}
async function loadMailList(more, silent) {
  const el = $('#mItems'); if (!el) return;
  $$('#mDir button').forEach(b => b.classList.toggle('on', b.dataset.mdir === MS.dir));
  const qs = new URLSearchParams({ group: MS.group, dir: MS.dir, q: MS.q, limit: 60 });
  if (more && MS.items.length) qs.set('before', MS.items[MS.items.length - 1].date);
  try {
    const r = await mailApi('GET', '/list?' + qs);
    MS.items = more ? [...MS.items, ...r.items] : r.items; MS.more = r.more;
  } catch (e) { if (!silent) toast(e.message, true); return; }
  el.innerHTML = MS.items.length ? MS.items.map(m => {
    const who = m.dir === 'out' ? 'Para: ' + (m.to[0] ? (m.to[0].name || m.to[0].address) : '—') : (m.from.name || m.from.address);
    return `<button class="mail-it ${m.seen || m.dir === 'out' ? '' : 'unread'} ${MS.sel === m.id ? 'on' : ''}" data-mid="${esc(m.id)}">
      <span class="mi-top"><b>${esc(who)}</b><small>${mailWhen(m.date)}</small></span>
      <span class="mi-sub">${m.dir === 'out' ? `<span class="mi-out">${ICON.right.replace('width="20" height="20"', 'width="12" height="12"')}</span>` : ''}${esc(m.subject || '(sin asunto)')}${m.att ? ` <span class="mi-att">📎</span>` : ''}</span>
      ${MS.group === 'all' ? `<span class="mi-g">${esc(m.group.label)}</span>` : ''}</button>`;
  }).join('') + (MS.more ? `<button class="btn sm ghost" data-mmore style="margin:10px auto;display:flex">Cargar más</button>` : '')
    : `<div class="empty" style="padding:40px 20px">${ICON.inbox}<b>Sin correos</b>No hay mensajes en esta vista.</div>`;
}
async function openMail(id) {
  MS.sel = id; $$('.mail-it').forEach(b => b.classList.toggle('on', b.dataset.mid === id));
  const el = $('#mRead'); el.innerHTML = `<div class="empty" style="padding:60px">Cargando…</div>`;
  $('#mail').classList.add('reading');
  let m;
  try { m = await mailApi('GET', '/msg/' + encodeURIComponent(id)); }
  catch (e) {
    if (/eliminó en el servidor/.test(e.message)) {
      const it = $(`.mail-it[data-mid="${CSS.escape(id)}"]`); if (it) it.remove();
      MS.items = MS.items.filter(x => x.id !== id); MS.sel = null;
      el.innerHTML = `<div class="empty" style="padding:60px">${ICON.trash}<b>Correo eliminado</b>Se borró en el servidor y ya se quitó de la bandeja.</div>`;
      $('#mail').classList.remove('reading'); refreshMail(true); return;
    }
    el.innerHTML = `<div class="empty" style="padding:60px">${ICON.x}<b>No se pudo abrir</b>${esc(e.message)}</div>`; return;
  }
  const meta = MS.items.find(x => x.id === id) || {};
  if (meta && !meta.seen) { meta.seen = true; const it = $(`.mail-it[data-mid="${CSS.escape(id)}"]`); if (it) it.classList.remove('unread'); refreshMail(true); }
  const fmtA = l => (l || []).map(a => esc(a.name ? `${a.name} <${a.address}>` : a.address)).join(', ');
  const g = meta.group || {};
  const assign = g.type && g.type !== 'cliente' && g.type !== 'proveedor' && g.peer ? `<div class="mail-assign">${ICON.user}<span>Remitente sin asignar: <b>${esc(g.peer || '')}</b></span>
      ${can('clientes') ? `<select class="input" id="mAssign"><option value="">Asignar a cliente…</option>${[...Store.data.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre)).map(c => `<option value="${esc(c.id)}">${esc(clientLabel(c))}</option>`).join('')}</select>` : ''}
      <select class="input" id="mAssignP"><option value="">Asignar a proveedor…</option><option value="__new">+ Nuevo proveedor…</option>${(Store.data.proveedores || []).slice().sort((a, b) => a.nombre.localeCompare(b.nombre)).map(p => `<option value="${esc(p.id)}">${esc(p.nombre)}</option>`).join('')}</select></div>` : '';
  el.innerHTML = `
    <div class="mail-rh">
      <button class="icon-btn mail-back" data-mback title="Volver">${ICON.left}</button>
      <h2>${esc(m.subject || '(sin asunto)')}</h2>
      <div class="mail-meta"><div><b>${fmtA(m.from)}</b><small>Para: ${fmtA(m.to)}${m.cc.length ? ' · CC: ' + fmtA(m.cc) : ''}</small></div><small>${new Date(m.date).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}</small></div>
      <div class="mail-acts"><button class="btn sm" data-mreply>${ICON.left}Responder</button>${(m.to.length + m.cc.length) > 1 ? `<button class="btn sm" data-mreplyall>Responder a todos</button>` : ''}<button class="btn sm ghost" data-mfwd>${ICON.right}Reenviar</button></div>
      ${assign}
    </div>
    ${m.attachments.length ? `<div class="mail-atts">${m.attachments.map(a => `<a class="mail-att" href="/api/mail/msg/${encodeURIComponent(id)}/att/${a.i}">${ICON.download}<span><b>${esc(a.filename)}</b><small>${fmtBytes(a.size)}</small></span></a>`).join('')}</div>` : ''}
    <iframe class="mail-body" sandbox="allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" title="Contenido del correo"></iframe>
    <p class="mail-note">${ICON.lock.replace('width="20" height="20"', 'width="11" height="11"')} Por seguridad no se cargan imágenes externas ni scripts.</p>`;
  const body = m.html || `<pre style="white-space:pre-wrap;font:14px/1.5 system-ui">${esc(m.text)}</pre>`;
  el.querySelector('.mail-body').srcdoc = `<!doctype html><meta charset="utf-8"><base target="_blank"><style>body{font:14px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;color:#1b2d4f;margin:14px;word-wrap:break-word}img{max-width:100%;height:auto}</style>${body}`;
  const quote = () => `<p>El ${new Date(m.date).toLocaleString('es-MX')}, ${fmtA(m.from)} escribió:</p>${m.html || esc(m.text).replace(/\n/g, '<br>')}`;
  const re = s => /^re:/i.test(s || '') ? s : 'Re: ' + (s || '');
  el.querySelector('[data-mreply]').onclick = () => composeMail({ to: m.from.map(a => a.address).join(', '), subject: re(m.subject), replyTo: id, quoteHtml: quote() });
  const ra = el.querySelector('[data-mreplyall]'); if (ra) ra.onclick = () => {
    const mine = (MS.status.user || '').toLowerCase();
    const all = [...m.from, ...m.to].map(a => a.address).filter(a => a && a.toLowerCase() !== mine);
    composeMail({ to: [...new Set(all)].join(', '), cc: m.cc.map(a => a.address).filter(a => a.toLowerCase() !== mine).join(', '), subject: re(m.subject), replyTo: id, quoteHtml: quote() });
  };
  el.querySelector('[data-mfwd]').onclick = () => composeMail({ subject: 'Fwd: ' + (m.subject || ''), quoteHtml: quote() });
  el.querySelector('[data-mback]').onclick = () => $('#mail').classList.remove('reading');
  const asp = el.querySelector('#mAssignP');
  if (asp) asp.onchange = async () => {
    const v = asp.value; if (!v) return;
    const dom = (g.peer.split('@')[1] || '').toLowerCase(), generic = /^(gmail|googlemail|hotmail|outlook|live|msn|yahoo|icloud|me|mac|prodigy|aol|proton(mail)?|gmx|zoho)\./.test(dom);
    const key = generic ? g.peer : dom;
    let pv;
    if (v === '__new') {
      const name = await promptDialog('Nuevo proveedor', 'Nombre del proveedor', g.label && g.type === 'dominio' ? g.label : (m.from[0] && m.from[0].name) || '');
      if (!name) { asp.value = ''; return; }
      pv = { id: uid(), nombre: name.trim(), emails: key, rfc: '', telefono: '', notas: '', creado: new Date().toISOString() };
      Store.data.proveedores = [...(Store.data.proveedores || []), pv];
    } else {
      pv = (Store.data.proveedores || []).find(x => x.id === v); if (!pv) return;
      const l = String(pv.emails || '').split(/[,;\s]+/).filter(Boolean);
      if (!l.map(x => x.toLowerCase()).includes(key)) l.push(key); pv.emails = l.join(', ');
    }
    Store.save('proveedores');
    toast(`${generic ? g.peer : 'Todo @' + dom} → proveedor ${pv.nombre}`); setTimeout(() => refreshMail(true), 400);
    el.querySelector('.mail-assign').remove();
  };
  const as = el.querySelector('#mAssign');
  if (as) as.onchange = () => {
    const c = Store.data.clientes.find(x => x.id === as.value); if (!c || !g.peer) return;
    const list = String(c.email || '').split(/[,;\s]+/).filter(Boolean);
    if (!list.map(x => x.toLowerCase()).includes(g.peer.toLowerCase())) list.push(g.peer);
    c.email = list.join(', '); c.modificado = new Date().toISOString(); Store.save('clientes');
    toast(`${g.peer} asignado a ${c.nombre}`); setTimeout(() => refreshMail(true), 400);
    el.querySelector('.mail-assign').remove();
  };
}
const fileToB64 = f => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.onerror = rej; fr.readAsDataURL(f); });
/* Proveedores: nombre + correos o dominios (para agrupar correos y como contraparte en Fiscal) */
function proveedoresManager(onDone) {
  const list = () => (Store.data.proveedores || []).slice().sort((a, b) => a.nombre.localeCompare(b.nombre));
  openModal({
    title: 'Proveedores', size: 'wide',
    body: `<p class="meta-line" style="margin-top:0">Los correos que lleguen de estas direcciones o dominios se agrupan en la carpeta del proveedor. Escribe un dominio completo (ej. <b>syscom.mx</b>) para incluir a toda la empresa.</p><div id="pvList"></div>
      <button type="button" class="btn sm" data-pvadd>${ICON.plus}Agregar proveedor</button>`,
    foot: `<button class="btn primary" data-x>Listo</button>`,
    onClose: () => onDone && onDone(),
    onMount(m) {
      const draw = () => {
        m.querySelector('#pvList').innerHTML = list().length ? `<div class="pv-rows">${list().map(p => `<div class="pv-row" data-pv="${esc(p.id)}">
          <input class="input" data-k="nombre" value="${esc(p.nombre)}" placeholder="Nombre">
          <input class="input" data-k="emails" value="${esc(p.emails || '')}" placeholder="correo@proveedor.com, proveedor.com">
          <input class="input mono" data-k="rfc" value="${esc(p.rfc || '')}" placeholder="RFC (opcional)" maxlength="13">
          <button type="button" class="icon-btn danger" data-pvdel="${esc(p.id)}" title="Eliminar">${ICON.trash}</button></div>`).join('')}</div>` : '<p class="meta-line">Aún no hay proveedores.</p>';
      };
      draw();
      m.addEventListener('change', e => {
        const row = e.target.closest('[data-pv]'), k = e.target.dataset.k; if (!row || !k) return;
        const p = Store.data.proveedores.find(x => x.id === row.dataset.pv); if (!p) return;
        p[k] = k === 'rfc' ? e.target.value.trim().toUpperCase() : e.target.value.trim(); Store.save('proveedores');
      });
      m.addEventListener('click', async e => {
        if (e.target.closest('[data-pvadd]')) { Store.data.proveedores = [...(Store.data.proveedores || []), { id: uid(), nombre: 'Nuevo proveedor', emails: '', rfc: '', creado: new Date().toISOString() }]; Store.save('proveedores'); draw(); const ins = m.querySelectorAll('[data-k=nombre]'); const last = [...ins].find(x => x.value === 'Nuevo proveedor'); if (last) { last.focus(); last.select(); } return; }
        const d = e.target.closest('[data-pvdel]');
        if (d) { if (!await confirmDialog('Eliminar proveedor', 'Sus correos volverán a agruparse por dominio.')) return; Store.data.proveedores = Store.data.proveedores.filter(x => x.id !== d.dataset.pvdel); Store.save('proveedores'); draw(); }
      });
    }
  });
}
/* Firma de correo por usuario (GIF animado / PNG / JPG + texto) */
const fileToDataURL = f => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(f); });
async function signatureEditor(username, displayName, onDone) {
  const mine = username === ME.username, path = '/signature' + (mine ? '' : '/' + encodeURIComponent(username));
  let cur = null;
  try { cur = await mailApi('GET', path); } catch (e) { return toast(e.message, true); }
  let img = null, dropImage = false;
  const imgSrc = () => img || (cur && cur.hasImage && !dropImage ? `/api/mail${path}/image?t=${Date.parse(cur.updated) || 0}` : '');
  openModal({
    title: mine ? 'Mi firma de correo' : `Firma de correo · ${displayName || username}`, size: 'wide',
    body: `<p class="meta-line" style="margin-top:0">Se agrega al final de cada correo que ${mine ? 'envíes' : 'envíe este usuario'} desde el Gestor. Acepta <b>GIF animado</b>, PNG o JPG de hasta 1.5 MB; la imagen va incrustada en el correo.</p>
      <div class="grid2">
        <div class="field span2"><label>Texto (opcional, va arriba de la imagen)</label><textarea class="input" name="stext" rows="3" placeholder="Luis Gómez\nTRIDI MX · 55 7335 2169">${esc(cur ? cur.text : '')}</textarea></div>
        <div class="field"><label>Imagen de la firma</label><div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn sm">${ICON.camera}<span>Elegir GIF / imagen</span><input type="file" id="sFile" accept="image/gif,image/png,image/jpeg" hidden></label><button type="button" class="btn sm ghost" id="sDrop">${ICON.x}Quitar imagen</button></div></div>
        <div class="field"><label>Ancho en el correo: <b id="sWv">${cur ? cur.width : 400}</b> px</label><input type="range" id="sW" min="120" max="650" step="10" value="${cur ? cur.width : 400}"></div>
        <div class="field span2"><label>Vista previa</label><div class="sig-prev" id="sPrev"></div></div>
      </div>`,
    foot: `${cur ? `<button class="btn danger left" data-sdel>${ICON.trash}Eliminar firma</button>` : ''}<button class="btn" data-x>Cancelar</button><button class="btn primary" data-ssave>${ICON.save}Guardar firma</button>`,
    onMount(m, close) {
      const t = m.querySelector('[name=stext]'), w = m.querySelector('#sW');
      const draw = () => {
        m.querySelector('#sWv').textContent = w.value;
        const src = imgSrc();
        m.querySelector('#sPrev').innerHTML = `<div class="sig-mail"><p>Hola, te comparto la propuesta…</p><div class="sig-box">${esc(t.value).replace(/\n/g, '<br>')}${src ? `<img src="${src}" style="width:${w.value}px">` : ''}</div></div>`;
        m.querySelector('#sDrop').hidden = !src;
      };
      draw();
      t.addEventListener('input', draw); w.addEventListener('input', draw);
      m.querySelector('#sFile').addEventListener('change', async e => {
        const f = e.target.files[0]; e.target.value = ''; if (!f) return;
        if (!/^image\/(gif|png|jpeg)$/.test(f.type)) return toast('Usa un GIF, PNG o JPG', true);
        if (f.size > 1.5 * 1048576) return toast('La imagen no debe pasar de 1.5 MB', true);
        img = await fileToDataURL(f); dropImage = false; draw();
      });
      m.querySelector('#sDrop').onclick = () => { img = null; dropImage = true; draw(); };
      m.querySelector('[data-ssave]').onclick = async () => {
        try { await mailApi('PUT', path, { text: t.value.trim(), width: +w.value, image: img || undefined, dropImage }); close(); toast('Firma guardada'); onDone && onDone(); }
        catch (e) { toast(e.message, true); }
      };
      const del = m.querySelector('[data-sdel]');
      if (del) del.onclick = async () => { if (!await confirmDialog('Eliminar firma', '¿Eliminar la firma de correo?')) return; try { await mailApi('DELETE', path); close(); toast('Firma eliminada'); onDone && onDone(); } catch (e) { toast(e.message, true); } };
    }
  });
}
/* Redactar: { to, cc, subject, text, replyTo, quoteHtml, attachments:[{filename, contentType, data}] } */
function composeMail(o) {
  let atts = [...(o.attachments || [])];
  const budgets = can('presupuesto') ? Store.data.presupuestos.filter(b => b.data) : [];
  openModal({
    title: o.replyTo ? 'Responder' : 'Nuevo correo', size: 'wide',
    body: `<div class="grid2">
      <div class="field span2"><label>Para <span class="req">*</span></label><input class="input" name="to" value="${esc(o.to || '')}" placeholder="correo@cliente.com, otro@cliente.com" list="mailClients"></div>
      <datalist id="mailClients">${Store.data.clientes.filter(c => c.email).flatMap(c => String(c.email).split(/[,;\s]+/).filter(Boolean).map(e => `<option value="${esc(e)}">${esc(c.nombre)}</option>`)).join('')}</datalist>
      <div class="field span2"><label>CC</label><input class="input" name="cc" value="${esc(o.cc || '')}"></div>
      <div class="field span2"><label>Asunto</label><input class="input" name="subject" value="${esc(o.subject || '')}"></div>
      <div class="field span2"><label>Mensaje</label><textarea class="input" name="text" rows="9">${esc(o.text || '')}</textarea>
        <div class="sig-compose" id="cSig"><span class="meta-line">Cargando firma…</span></div>
        ${o.quoteHtml ? '<small class="meta-line">Se incluye el mensaje original debajo.</small>' : ''}</div>
      <div class="field span2"><label>Adjuntos <small class="meta-line">(máx. 20 MB en total)</small></label>
        <div class="mail-catts" id="cAtts"></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn sm">${ICON.plus}<span>Adjuntar archivo</span><input type="file" id="cFile" multiple hidden></label>
        ${budgets.length ? `<select class="input" id="cBud" style="max-width:340px"><option value="">Adjuntar presupuesto en PDF…</option>${budgets.map(b => `<option value="${b.id}">${esc(b.folio || 'Sin folio')} · ${esc(b.clienteNombre || '')}</option>`).join('')}</select>` : ''}</div></div>
    </div>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-send>${ICON.right}Enviar</button>`,
    onMount(m, close) {
      const f = n => m.querySelector(`[name=${n}]`);
      let useSig = false;
      const drawSig = async () => {
        const box = m.querySelector('#cSig');
        let sg = null; try { sg = await mailApi('GET', '/signature'); } catch (_) {}
        if (!sg) { box.innerHTML = `<span class="meta-line">Sin firma. <button type="button" class="btn sm ghost" data-mksig>${ICON.edit}Crear mi firma</button></span>`; useSig = false; return; }
        useSig = true;
        box.innerHTML = `<label class="sig-on"><input type="checkbox" id="cSigOn" checked> Incluir mi firma <button type="button" class="btn sm ghost" data-mksig>${ICON.edit}Editar</button></label>
          <div class="sig-box">${esc(sg.text || '').replace(/\n/g, '<br>')}${sg.hasImage ? `<img src="/api/mail/signature/image?t=${Date.parse(sg.updated) || 0}" style="width:${Math.min(sg.width, 420)}px">` : ''}</div>`;
        m.querySelector('#cSigOn').onchange = e => { useSig = e.target.checked; box.querySelector('.sig-box').style.opacity = useSig ? 1 : .35; };
      };
      drawSig();
      m.querySelector('#cSig').addEventListener('click', e => { if (e.target.closest('[data-mksig]')) signatureEditor(ME.username, null, drawSig); });
      const drawA = () => { m.querySelector('#cAtts').innerHTML = atts.map((a, i) => `<span class="chip">📎 ${esc(a.filename)} <small>${fmtBytes(a.data.length * 0.75)}</small><button type="button" class="icon-btn" data-arm="${i}" style="width:22px;height:22px">${ICON.x}</button></span>`).join(''); };
      drawA();
      m.querySelector('#cAtts').addEventListener('click', e => { const b = e.target.closest('[data-arm]'); if (b) { atts.splice(+b.dataset.arm, 1); drawA(); } });
      m.querySelector('#cFile').addEventListener('change', async e => {
        for (const file of e.target.files) { if (file.size > 15 * 1048576) { toast(file.name + ' es demasiado grande', true); continue; } atts.push({ filename: file.name, contentType: file.type || 'application/octet-stream', data: await fileToB64(file) }); }
        e.target.value = ''; drawA();
      });
      const cb = m.querySelector('#cBud');
      if (cb) cb.addEventListener('change', async () => {
        const b = Store.data.presupuestos.find(x => x.id === cb.value); cb.value = ''; if (!b) return;
        try { const doc = await makeBudgetPDF(b.data); atts.push({ filename: budgetFile(b.folio), contentType: 'application/pdf', data: doc.output('datauristring').split(',')[1] }); drawA(); }
        catch (e) { toast(e.message || 'No se pudo generar el PDF', true); }
      });
      m.querySelector('[data-send]').onclick = async () => {
        if (!f('to').value.trim()) { f('to').classList.add('invalid'); f('to').focus(); return; }
        if (!f('subject').value.trim() && !await confirmDialog('Sin asunto', '¿Enviar el correo sin asunto?', 'Enviar', false)) return;
        const btn = m.querySelector('[data-send]'); btn.disabled = true; btn.lastChild.textContent = 'Enviando…';
        try {
          await mailApi('POST', '/send', { to: f('to').value, cc: f('cc').value, subject: f('subject').value, text: f('text').value, replyTo: o.replyTo || null, quoteHtml: o.quoteHtml || null, attachments: atts, firma: useSig });
          close(); toast('Correo enviado'); if (o.onSent) { try { o.onSent(); } catch (_) {} } if (current === 'correo') setTimeout(() => refreshMail(true), 1500);
        } catch (e) { toast(e.message, true); btn.disabled = false; btn.lastChild.textContent = 'Enviar'; }
      };
    }
  });
}
/* Enviar un presupuesto guardado por correo (desde Presupuesto) */
async function emailBudget(b) {
  const c = Store.data.clientes.find(x => x.id === b.clienteId) || (b.prospecto ? { nombre: b.prospecto.nombre, email: b.prospecto.email, telefono: b.prospecto.telefono } : {});
  try {
    const doc = await makeBudgetPDF(b.data);
    composeMail({
      to: String(c.email || '').split(/[,;\s]+/).filter(Boolean)[0] || '',
      subject: `Propuesta comercial ${b.folio || ''} · TRIDI MX`,
      text: `Hola ${c.nombre || ''},\n\nTe compartimos la propuesta comercial ${b.folio || ''}${b.titulo ? ' para ' + b.titulo : ''}.\nQuedamos atentos a cualquier duda.\n\nSaludos,\nTRIDI MX\n${BANK.tel} · ${BANK.correo}`,
      attachments: [{ filename: budgetFile(b.folio), contentType: 'application/pdf', data: doc.output('datauristring').split(',')[1] }],
      onSent: () => markBudgetSent(Store.data.presupuestos.find(x => x.id === b.id) || b)
    });
  } catch (e) { toast(e.message || 'No se pudo generar el PDF', true); }
}

/* ================= Importar presupuesto / factura (PDF o XML) a Proyectos ================= */
const CLI_FIELDS = [
  { k: 'nombre', l: 'Nombre del cliente' }, { k: 'rfc', l: 'RFC' }, { k: 'razonSocial', l: 'Razón social' },
  { k: 'regimen', l: 'Régimen fiscal' }, { k: 'cp', l: 'C.P. fiscal' }, { k: 'email', l: 'Correo' }, { k: 'telefono', l: 'Teléfono' }
];
function importDocPick() {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.pdf,.xml,application/pdf,text/xml,application/xml';
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    if (f.size > 10 * 1048576) return toast('El archivo no debe pasar de 10 MB', true);
    const t = toast('Leyendo ' + f.name + '…');
    try {
      const r = await fetch('/api/import/doc', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ filename: f.name, data: await fileToB64(f) }) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) return sessionExpired();
      if (!r.ok) throw new Error(d.error || 'No se pudo leer el documento');
      importReview(d);
    } catch (e) { toast(e.message, true); }
  };
  inp.click();
}
function importReview(r) {
  const c = r.cliente, d = r.doc;
  const tipoL = { factura: 'Factura (CFDI)', 'factura recibida': 'Factura recibida', presupuesto: 'Presupuesto', 'complemento de pago': 'Complemento de pago', documento: 'Documento' }[r.tipo] || r.tipo;
  const clientes = [...Store.data.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre));
  const money = n => n == null ? '—' : '$' + AGIS_money(n) + ' ' + (d.moneda || 'MXN');
  const fld = (k, l, v, extra = '') => `<div class="field ${extra}"><label>${l}</label><input class="input ${v ? '' : 'imp-miss'}" data-cf="${k}" value="${esc(v || '')}" placeholder="Falta · llenar después"></div>`;
  const regOpts = v => `<option value="">${v ? '—' : 'Falta · llenar después'}</option>` + REGIMENES.map(x => `<option value="${x.k}" ${v === x.k ? 'selected' : ''}>${x.k} · ${esc(x.l)}</option>`).join('');
  openModal({
    title: 'Importar a Proyectos', size: 'wide',
    body: `<div class="imp-head">${ICON.pdf}<div><b>${esc(r.archivo)}</b><small>${esc(tipoL)} · leído desde ${r.fuente === 'xml' ? 'XML (datos exactos)' : 'PDF (revisa los datos)'}${d.folio ? ' · Folio ' + esc(d.folio) : ''}${d.uuid ? ' · UUID ' + esc(d.uuid.slice(0, 8)) + '…' : ''}</small></div><b class="imp-tot">${money(d.total)}</b></div>
      ${r.tipo === 'factura recibida' ? `<p class="imp-warn">${ICON.lock}Esta factura la emitió un proveedor a TRIDI; se toma al emisor como contraparte.</p>` : ''}
      <div class="sec-h" style="margin-top:14px"><span class="n">01</span><h2>Cliente</h2></div>
      <div class="seg imp-seg" id="impMode"><button type="button" data-im="exist">Asignar a cliente existente</button><button type="button" data-im="new">Crear cliente nuevo</button></div>
      <div id="impExist" class="imp-box">
        ${r.match ? `<p class="imp-ok">${ICON.check || '✓'} Coincide con <b>${esc(r.match.nombre)}</b> por ${esc(r.match.por)}.</p>` : '<p class="meta-line">No se encontró coincidencia automática; elige el cliente si ya existe.</p>'}
        <div class="field"><label>Cliente</label><select class="input" id="impCli"><option value="">Seleccionar…</option>${clientes.map(k => `<option value="${esc(k.id)}" ${r.match && r.match.id === k.id ? 'selected' : ''}>${esc(clientLabel(k))}</option>`).join('')}</select></div>
        <p class="meta-line">Los campos vacíos del cliente se completan con lo leído en el documento; lo que ya tiene no se sobrescribe.</p>
      </div>
      <div id="impNew" class="imp-box grid2">
        ${fld('nombre', 'Nombre del cliente / contacto', c.nombre || c.razonSocial)}
        ${fld('rfc', 'RFC', c.rfc)}
        ${fld('razonSocial', 'Razón social', c.razonSocial, 'span2')}
        <div class="field"><label>Régimen fiscal</label><select class="input ${c.regimen ? '' : 'imp-miss'}" data-cf="regimen">${regOpts(c.regimen)}</select></div>
        ${fld('cp', 'C.P. fiscal', c.cp)}
        ${fld('email', 'Correo', c.email)}
        ${fld('telefono', 'Teléfono', c.telefono)}
      </div>
      <div class="sec-h" style="margin-top:18px"><span class="n">02</span><h2>Proyecto</h2></div>
      <div class="grid2">
        <div class="field span2"><label>Nombre del proyecto <span class="req">*</span></label><input class="input ${r.proyecto.nombre ? '' : 'imp-miss'}" data-pf="nombre" value="${esc(r.proyecto.nombre)}" placeholder="Falta · escribe el nombre"></div>
        <div class="field"><label>Inicio</label><input class="input" type="date" data-pf="fechaInicio" value="${esc(d.fecha || todayISO())}"></div>
        <div class="field"><label>Estatus</label><select class="input" data-pf="estatus">${PEST.map(s => `<option value="${s.k}" ${s.k === (r.tipo === 'presupuesto' ? 'prospecto' : 'por_iniciar') ? 'selected' : ''}>${s.l}</option>`).join('')}</select></div>
        <div class="field span2"><label>Descripción del proyecto</label><input class="input ${r.proyecto.direccion ? '' : 'imp-miss'}" data-pf="direccion" value="${esc(r.proyecto.direccion)}" placeholder="Falta · llenar después"></div>
        <div class="field"><label>Cantidad / piezas</label><input class="input" type="number" min="0" data-pf="piezas" value="${esc(r.conceptos.length === 1 && r.conceptos[0].cantidad ? r.conceptos[0].cantidad : '')}" placeholder="Opcional"></div>
      </div>
      <div class="imp-sum">
        <div><small>Subtotal</small><b>${money(d.subtotal)}</b></div><div><small>IVA</small><b>${money(d.iva)}</b></div>
        <div><small>Retención ISR</small><b>${d.retIsr ? money(d.retIsr) : '—'}</b></div><div><small>Total</small><b>${money(d.total)}</b></div>
        ${d.metodoPago ? `<div><small>Método</small><b>${esc(d.metodoPago)}</b></div>` : ''}
      </div>
      ${r.conceptos.length ? `<div class="imp-conc"><small>Conceptos detectados (se guardan en las notas del proyecto)</small>${r.conceptos.map(k => `<div><span>${esc(k.descripcion)}</span>${k.importe != null ? `<b>$${AGIS_money(k.importe)}</b>` : ''}</div>`).join('')}</div>` : '<p class="meta-line">No se detectaron conceptos; revisa el documento original desde el proyecto.</p>'}`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-imp>${ICON.save}Importar</button>`,
    onMount(m, close) {
      let mode = r.match ? 'exist' : 'new';
      const setMode = k => { mode = k; $$('#impMode button', m).forEach(b => b.classList.toggle('on', b.dataset.im === k)); m.querySelector('#impExist').hidden = k !== 'exist'; m.querySelector('#impNew').hidden = k !== 'new'; };
      setMode(mode);
      m.querySelector('#impMode').onclick = e => { const b = e.target.closest('[data-im]'); if (b) setMode(b.dataset.im); };
      m.addEventListener('input', e => { if (e.target.matches('.imp-miss') && e.target.value) e.target.classList.remove('imp-miss'); });
      m.querySelector('[data-imp]').onclick = () => {
        const cv = k => (m.querySelector(`[data-cf=${k}]`) || {}).value?.trim() || '';
        const pv = k => (m.querySelector(`[data-pf=${k}]`) || {}).value?.trim() || '';
        const nombreP = pv('nombre');
        if (!nombreP) { const el = m.querySelector('[data-pf=nombre]'); el.classList.add('invalid'); el.focus(); return; }
        const now = new Date().toISOString(), tag = `importación de ${r.archivo} (${fmtDate(todayISO())})`;
        let cli;
        if (mode === 'exist') {
          cli = Store.data.clientes.find(k => k.id === m.querySelector('#impCli').value);
          if (!cli) { m.querySelector('#impCli').classList.add('invalid'); return toast('Elige el cliente o cambia a «Crear cliente nuevo»', true); }
          const read = { rfc: c.rfc, razonSocial: c.razonSocial, regimen: c.regimen, cp: c.cp, telefono: c.telefono };
          Object.entries(read).forEach(([k, v]) => { if (v && !cli[k]) cli[k] = v; });
          if (c.email) { const l = String(cli.email || '').split(/[,;\s]+/).filter(Boolean); if (!l.map(x => x.toLowerCase()).includes(c.email)) { l.push(c.email); cli.email = l.join(', '); } }
        } else {
          const rfc = cv('rfc').toUpperCase().replace(/\s+/g, '');
          if (rfc && !RFC_RE.test(rfc)) { m.querySelector('[data-cf=rfc]').classList.add('invalid'); return toast('RFC con formato inválido; corrígelo o déjalo vacío', true); }
          const dup = rfc && !RFC_GENERICOS.includes(rfc) && Store.data.clientes.find(k => (k.rfc || '') === rfc);
          if (dup) { setMode('exist'); m.querySelector('#impCli').value = dup.id; return toast(`El RFC ya es de ${dup.nombre}; se seleccionó ese cliente`, true); }
          cli = { id: nextClientId(), creado: now, modificado: now, nombre: cv('nombre') || cv('razonSocial') || 'Cliente sin nombre', rfc, razonSocial: cv('razonSocial'), regimen: cv('regimen'), cp: cv('cp'), email: cv('email'), telefono: cv('telefono'), notas: '', demo: false };
          Store.data.clientes.unshift(cli);
        }
        const faltan = CLI_FIELDS.filter(x => !String(cli[x.k] || '').trim() || (x.k === 'nombre' && cli.nombre === 'Cliente sin nombre')).map(x => x.l);
        if (faltan.length) {
          cli.porCompletar = true; cli.pendientes = faltan;
          cli.notas = [cli.notas, `⚠ Por completar (${tag}): ${faltan.join(', ')}.`].filter(Boolean).join('\n');
        }
        cli.modificado = now;
        // proyecto
        const faltP = [!pv('direccion') && 'Descripción del proyecto', d.total == null && 'Monto total', !d.fecha && 'Fecha del documento'].filter(Boolean);
        const lines = [`Importado de ${r.tipo}${d.folio ? ' ' + d.folio : ''}${d.uuid ? ' · UUID ' + d.uuid : ''} · ${r.archivo}`];
        if (d.total != null) lines.push(`Subtotal ${money(d.subtotal)} · IVA ${money(d.iva)}${d.retIsr ? ' · Ret. ISR ' + money(d.retIsr) : ''} · Total ${money(d.total)}${d.metodoPago ? ' · ' + d.metodoPago : ''}`);
        if (r.conceptos.length) lines.push('Conceptos:', ...r.conceptos.map(k => `• ${k.descripcion}${k.cantidad ? ` (${k.cantidad} ${k.unidad || ''})` : ''}${k.importe != null ? ' — $' + AGIS_money(k.importe) : ''}`));
        if (faltP.length) lines.push('', `⚠ Por completar: ${faltP.join(', ')}.`);
        const target = {
          id: uid(), created: now, createdBy: ME.username, avanceManual: null, resueltas: [], reprogramaciones: [], presupuestoIds: [], sistemas: [],
          nombre: nombreP, clienteId: cli.id, clienteNombre: cli.nombre, codigo: nextProjectCode(), obra: '', estatus: pv('estatus') || 'por_iniciar',
          direccion: pv('direccion'), piezas: Math.max(0, parseInt(pv('piezas'), 10) || 0), fechaInicio: pv('fechaInicio') || todayISO(), fechaFin: '', fechaFinBase: '', responsable: userName(), equipo: [], origen: '',
          notas: lines.join('\n'), pendientes: faltP.filter(x => x.startsWith('Descripción')), importe: d.total, moneda: d.moneda || 'MXN',
          documentos: [{ id: r.docId, nombre: r.archivo, tipo: r.tipo, folio: d.folio || '', uuid: d.uuid || '', total: d.total, moneda: d.moneda || 'MXN', fecha: d.fecha || '', at: now, by: ME.username }]
        };
        Store.data.proyectos.unshift(target);
        Store.save('clientes'); Store.save('proyectos');
        close();
        toast(`Proyecto creado${mode === 'new' ? ' y cliente nuevo registrado' : ' y asignado a ' + cli.nombre}${faltan.length || faltP.length ? ' · revisa los datos por completar' : ''}`);
        PS.view = 'detail'; PS.id = target.id; renderProyectos($('#stage'));
      };
    }
  });
}

/* ================= FISCAL · análisis de entradas y salidas ================= */
/* Movimiento: { id, tipo: ingreso|egreso, fecha, categoria, descripcion, contraparte, clienteId, proyectoId,
   total (lo que entró/salió), facturado: true|false|null (sin clasificar), subtotal, iva, retIsr, retIva, cuenta, forma, folio, notas } */
const CAT_ING_DEF = ['Venta de producto', 'Servicio personalizado (grabado/impresión)', 'Diseño / modelado', 'Comisión / subcontratación', 'Anticipo de cliente', 'Otro ingreso'];
const CAT_EGR_DEF = ['Materia prima / insumos', 'Equipo y mantenimiento', 'Renta y servicios', 'Marketing y publicidad', 'Impuestos', 'Nómina / comisiones', 'Envíos y logística', 'Software y suscripciones', 'Otro gasto'];
const CUENTAS_DEF = ['BBVA (cuenta del negocio)', 'Cuenta sin factura', 'Efectivo', 'Tarjeta de crédito'];
const RESICO_TABLA = [[25000, 1.00], [50000, 1.10], [83333.33, 1.50], [208333.33, 2.00], [Infinity, 2.50]];
const resicoTasa = base => (RESICO_TABLA.find(([lim]) => base <= lim) || [0, 2.5])[1];
const FS = { per: 'mes', mes: todayISO().slice(0, 7), anio: todayISO().slice(0, 4), fac: 'todo', tipo: 'todo', cat: '', cuenta: '', q: '', cob: true };
const FAC_L = { true: 'Con factura', false: 'Sin factura', null: 'Sin clasificar' };
const facKey = v => v === true ? 'si' : v === false ? 'no' : 'nc';
/* Desglose a partir del total recibido/pagado */
function desglose(total, facturado, conIva, conRet) {
  total = +total || 0;
  if (!facturado || !conIva) return { subtotal: r2(total), iva: 0, retIsr: 0 };
  const f = 1.16 - (conRet ? RET_ISR_RESICO / 100 : 0), sub = r2(total / f);
  return { subtotal: sub, iva: r2(sub * 0.16), retIsr: conRet ? r2(sub * RET_ISR_RESICO / 100) : 0 };
}
/* Ingresos automáticos desde los pagos de Cobranza (solo lectura aquí) */
function cobranzaMovs() {
  const out = [];
  Object.entries(Store.data.cobranza || {}).forEach(([bid, c]) => {
    const b = Store.data.presupuestos.find(x => x.id === bid); if (!b || c.cancelado) return;
    const tot = +b.total || 0;
    (c.pagos || []).forEach(p => {
      const share = tot ? (+p.monto || 0) / tot : 0, fac = c.factura !== false;
      out.push({ id: 'cob:' + p.id, auto: true, bid, tipo: 'ingreso', fecha: p.fecha, categoria: 'Cobranza · ' + (TIPOS_PAGO[p.tipo] || 'Pago'), descripcion: `${b.folio || ''} ${b.titulo ? '· ' + b.titulo : ''}`.trim(), contraparte: b.clienteNombre || '', clienteId: b.clienteId,
        total: +p.monto || 0, facturado: fac, subtotal: fac ? r2((+b.subtotal || tot) * share) : +p.monto || 0, iva: fac ? r2((+b.iva || 0) * share) : 0, retIsr: fac ? r2((+b.retIsr || 0) * share) : 0, retIva: 0, cuenta: fac ? catList('cuentas')[0] : (catList('cuentas')[1] || ''), forma: p.forma || '', folio: b.folio || '', moneda: b.moneda || 'MXN' });
    });
  });
  return out;
}
const allMovs = () => [...(Store.data.movimientos || []).map(m => ({ ...m })), ...(FS.cob ? [...cobranzaMovs(), ...facturaMovs()] : [])].filter(m => (m.moneda || 'MXN') === 'MXN');
const inPeriod = (m, per = FS.per) => per === 'todo' ? true : per === 'anio' ? String(m.fecha).startsWith(FS.anio) : String(m.fecha).startsWith(FS.mes);
function fMovs(opts = {}) {
  const q = normKey(FS.q);
  return allMovs().filter(m => inPeriod(m, opts.per)
    && (opts.ignoreFac || FS.fac === 'todo' || facKey(m.facturado) === FS.fac)
    && (FS.tipo === 'todo' || m.tipo === FS.tipo)
    && (!FS.cat || m.categoria === FS.cat) && (!FS.cuenta || m.cuenta === FS.cuenta)
    && (!q || normKey([m.descripcion, m.contraparte, m.categoria, m.folio, m.notas].join(' ')).includes(q)));
}
const sumBy = (list, f) => r2(list.reduce((a, m) => a + (+f(m) || 0), 0));
const k$ = n => (n < 0 ? '-$' : '$') + AGIS_money(Math.abs(n));
function renderFiscal(stage) {
  const years = [...new Set([todayISO().slice(0, 4), ...allMovs().map(m => String(m.fecha).slice(0, 4))])].filter(Boolean).sort().reverse();
  stage.innerHTML = `
  <section class="panel" id="fiscal">
    <div class="view-head">
      <div><h1>Fiscal</h1><p>Entradas y salidas del negocio, con y sin factura. Los impuestos son un estimado informativo.</p></div>
      <div class="actions">${isAdmin() ? `<button class="btn ghost" data-act="fimport">${ICON.download}Importar TRIDI Finanzas</button>` : ''}<button class="btn" data-act="frent">${ICON.pulse}Rentabilidad</button><button class="btn" data-act="fpdf">${ICON.pdf}Reporte PDF</button><button class="btn" data-act="fexport">${ICON.download}CSV</button><button class="btn" data-act="fegr">${ICON.plus}Egreso</button><button class="btn primary" data-act="fing">${ICON.plus}Ingreso</button></div>
    </div>
    <div class="fis-filters">
      <div class="seg" id="fPer"><button data-per="mes">Mes</button><button data-per="anio">Año</button><button data-per="todo">Todo</button></div>
      <input class="input" type="month" id="fMes" value="${FS.mes}">
      <select class="input" id="fAnio">${years.map(y => `<option ${y === FS.anio ? 'selected' : ''}>${y}</option>`).join('')}</select>
      <div class="seg fis-fac" id="fFac"><button data-fac="todo">Todo</button><button data-fac="si">Con factura</button><button data-fac="no">Sin factura</button><button data-fac="nc">Sin clasificar</button></div>
      <label class="fis-cob"><input type="checkbox" id="fCob" ${FS.cob ? 'checked' : ''}> Incluir Cobranza y facturas</label>
    </div>
    <div class="kpis fis-kpis" id="fKpis"></div>
    <div class="fis-grid">
      <div class="card"><div class="card-h"><h2>Flujo mensual ${'<span class="meta-line" id="fChartY"></span>'}</h2><span class="fis-leg"><i class="li"></i>Ingresos <i class="li nf"></i>sin factura <i class="le"></i>Egresos <i class="le nf"></i>sin factura</span></div><div id="fChart"></div></div>
      <div class="card"><div class="card-h"><h2>Estimado de impuestos</h2><span class="tagm">Informativo</span></div><div id="fTax"></div></div>
    </div>
    <div class="fis-grid2">
      <div class="card"><div class="card-h"><h2>Ingresos por categoría</h2></div><div id="fCatI"></div></div>
      <div class="card"><div class="card-h"><h2>Egresos por categoría</h2></div><div id="fCatE"></div></div>
    </div>
    <div class="card" style="margin-top:14px">
      <div class="toolbar fis-tb">
        <div class="search">${ICON.search}<input class="input" id="fSearch" placeholder="Buscar descripción, cliente, folio…" value="${esc(FS.q)}"></div>
        <select class="input" id="fTipo"><option value="todo">Ingresos y egresos</option><option value="ingreso" ${FS.tipo === 'ingreso' ? 'selected' : ''}>Solo ingresos</option><option value="egreso" ${FS.tipo === 'egreso' ? 'selected' : ''}>Solo egresos</option></select>
        <select class="input" id="fCat"><option value="">Todas las categorías</option></select>
        <select class="input" id="fCta"><option value="">Todas las cuentas</option>${catList('cuentas').map(c => `<option ${FS.cuenta === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
        ${isAdmin() ? `<button class="icon-btn" data-act="fcats" title="Editar categorías y cuentas">${ICON.edit}</button>` : ''}
      </div>
      <div class="table-wrap"><div class="table-scroll"><table class="dt fis-dt"><thead><tr><th>Fecha</th><th>Tipo</th><th>Concepto</th><th>Categoría</th><th>Factura</th><th>Cuenta</th><th class="r">Subtotal</th><th class="r">IVA</th><th class="r">Total</th><th></th></tr></thead><tbody id="fBody"></tbody></table></div></div>
    </div>
  </section>`;
  const root = $('#fiscal');
  const redraw = () => drawFiscal();
  $('#fMes').onchange = e => { FS.mes = e.target.value || todayISO().slice(0, 7); FS.anio = FS.mes.slice(0, 4); redraw(); };
  $('#fAnio').onchange = e => { FS.anio = e.target.value; redraw(); };
  $('#fCob').onchange = e => { FS.cob = e.target.checked; redraw(); };
  $('#fSearch').addEventListener('input', debounce(e => { FS.q = e.target.value; drawFisTable(); }, 160));
  $('#fTipo').onchange = e => { FS.tipo = e.target.value; FS.cat = ''; redraw(); };
  $('#fCat').onchange = e => { FS.cat = e.target.value; redraw(); };
  $('#fCta').onchange = e => { FS.cuenta = e.target.value; redraw(); };
  root.addEventListener('click', e => {
    const per = e.target.closest('[data-per]'); if (per) { FS.per = per.dataset.per; redraw(); return; }
    const fac = e.target.closest('[data-fac]'); if (fac) { FS.fac = fac.dataset.fac; redraw(); return; }
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'fing') return movForm(null, 'ingreso');
    if (a === 'fegr') return movForm(null, 'egreso');
    if (a === 'fexport') return exportFiscal();
    if (a === 'frent') { toast('Calculando…'); return loadUsage().then(rentReport); }
    if (a === 'fpdf') return fiscalReportDialog();
    if (a === 'fimport') return importFinanzas();
    if (a === 'fcats') return popMenu(e.target.closest('[data-act]'), [
      { label: 'Categorías de ingreso', icon: 'edit', run: () => catalogManager('catIngreso', 'Categorías de ingreso', redraw) },
      { label: 'Categorías de egreso', icon: 'edit', run: () => catalogManager('catEgreso', 'Categorías de egreso', redraw) },
      { label: 'Cuentas', icon: 'wallet', run: () => catalogManager('cuentas', 'Cuentas', () => renderFiscal($('#stage'))) },
      { label: 'Formas de pago', icon: 'cash', run: () => catalogManager('formasPago', 'Formas de pago', redraw) }
    ]);
    const fc = e.target.closest('[data-mfac]'); if (fc) { e.stopPropagation(); return cycleFac(fc.dataset.mfac); }
    const mm = e.target.closest('[data-mmore]'); if (mm) { e.stopPropagation(); return movMenu(mm); }
    const row = e.target.closest('[data-mov]'); if (row) return movForm(row.dataset.mov);
  });
  drawFiscal();
}
function drawFiscal() {
  if (!$('#fiscal')) return;
  $$('#fPer button').forEach(b => b.classList.toggle('on', b.dataset.per === FS.per));
  $$('#fFac button').forEach(b => b.classList.toggle('on', b.dataset.fac === FS.fac));
  $('#fMes').hidden = FS.per !== 'mes'; $('#fAnio').hidden = FS.per !== 'anio';
  const cats = FS.tipo === 'egreso' ? catList('catEgreso') : FS.tipo === 'ingreso' ? catList('catIngreso') : [...catList('catIngreso'), ...catList('catEgreso')];
  const extra = [...new Set(allMovs().map(m => m.categoria))].filter(c => c && !cats.includes(c));
  $('#fCat').innerHTML = `<option value="">Todas las categorías</option>${[...cats, ...extra].map(c => `<option ${FS.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}`;
  // KPIs
  const L = fMovs(), I = L.filter(m => m.tipo === 'ingreso'), E = L.filter(m => m.tipo === 'egreso');
  const ti = sumBy(I, m => m.total), te = sumBy(E, m => m.total), ut = r2(ti - te);
  const split = list => { const s = sumBy(list.filter(m => m.facturado === true), m => m.total), n = sumBy(list.filter(m => m.facturado === false), m => m.total), c = sumBy(list.filter(m => m.facturado == null), m => m.total); return `<span class="fis-split"><i class="si"></i>${k$(s)} con factura · <i class="no"></i>${k$(n)} sin factura${c ? ` · <i class="nc"></i>${k$(c)} sin clasificar` : ''}</span>`; };
  const perL = FS.per === 'mes' ? MES[+FS.mes.slice(5) - 1] + ' ' + FS.mes.slice(0, 4) : FS.per === 'anio' ? 'Año ' + FS.anio : 'Todo el historial';
  $('#fKpis').innerHTML = `
    <div class="kpi"><small>Ingresos · ${esc(perL)}</small><b class="pos">${k$(ti)}</b>${split(I)}</div>
    <div class="kpi"><small>Egresos</small><b class="neg">${k$(te)}</b>${split(E)}</div>
    <div class="kpi ${ut < 0 ? 'bad' : ''}"><small>Flujo neto</small><b>${k$(ut)}</b><span>${ti ? 'Margen ' + (ut / ti * 100).toFixed(1) + '%' : '—'} · ${L.length} movimiento${L.length === 1 ? '' : 's'}</span></div>`;
  drawFisChart(); drawFisTax(); drawFisCats(L); drawFisTable();
}
function drawFisChart() {
  const y = FS.per === 'mes' ? FS.mes.slice(0, 4) : FS.per === 'anio' ? FS.anio : todayISO().slice(0, 4);
  $('#fChartY').textContent = y;
  const base = allMovs().filter(m => String(m.fecha).startsWith(y) && (FS.fac === 'todo' || facKey(m.facturado) === FS.fac) && (!FS.cuenta || m.cuenta === FS.cuenta));
  const months = Array.from({ length: 12 }, (_, i) => `${y}-${pad(i + 1)}`);
  const data = months.map(mk => { const l = base.filter(m => String(m.fecha).startsWith(mk)); const g = (t, f) => sumBy(l.filter(m => m.tipo === t && (f ? m.facturado === true : m.facturado !== true)), m => m.total); return { mk, iF: g('ingreso', 1), iN: g('ingreso', 0), eF: g('egreso', 1), eN: g('egreso', 0) }; });
  const max = Math.max(1, ...data.map(d => Math.max(d.iF + d.iN, d.eF + d.eN)));
  const W = 640, H = 220, pl = 46, pb = 24, cw = (W - pl) / 12, bw = cw * 0.32, sc = v => (H - pb - 10) * v / max;
  const tick = [0, .5, 1].map(f => { const v = max * f, yy = H - pb - sc(v); return `<line x1="${pl}" x2="${W}" y1="${yy}" y2="${yy}" class="gl"/><text x="${pl - 6}" y="${yy + 3}" text-anchor="end">${v >= 1000 ? Math.round(v / 1000) + 'k' : Math.round(v)}</text>`; }).join('');
  const bars = data.map((d, i) => {
    const x = pl + i * cw + cw * 0.15, sel = FS.per === 'mes' && d.mk === FS.mes;
    const st = (x0, a, b, cA, cB, t) => { const ha = sc(a), hb = sc(b), y0 = H - pb; return `<g><title>${t}: ${k$(a + b)} (con factura ${k$(a)} · sin factura ${k$(b)})</title><rect x="${x0}" y="${y0 - ha}" width="${bw}" height="${ha}" class="${cA}"/><rect x="${x0}" y="${y0 - ha - hb}" width="${bw}" height="${hb}" class="${cB}"/></g>`; };
    return `${sel ? `<rect x="${pl + i * cw}" y="0" width="${cw}" height="${H - pb + 4}" class="selm"/>` : ''}${st(x, d.iF, d.iN, 'bi', 'bi nf', 'Ingresos')}${st(x + bw + 2, d.eF, d.eN, 'be', 'be nf', 'Egresos')}<text x="${pl + i * cw + cw / 2}" y="${H - 6}" text-anchor="middle">${MES[i]}</text>`;
  }).join('');
  $('#fChart').innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="fis-svg" role="img" aria-label="Ingresos y egresos por mes">${tick}${bars}</svg>`;
}
/* Estimado mensual: IVA (trasladado − retenido − acreditable) e ISR RESICO (tasa sobre ingresos cobrados sin IVA − ISR retenido) */
function taxMonth(mk) {
  const l = allMovs().filter(m => String(m.fecha).startsWith(mk));
  const IF = l.filter(m => m.tipo === 'ingreso' && m.facturado === true), IN = l.filter(m => m.tipo === 'ingreso' && m.facturado !== true), EF = l.filter(m => m.tipo === 'egreso' && m.facturado === true);
  const baseF = sumBy(IF, m => m.subtotal), baseN = sumBy(IN, m => m.subtotal != null ? m.subtotal : m.total), ret = sumBy(IF, m => m.retIsr);
  const ivaT = sumBy(IF, m => m.iva), ivaR = sumBy(IF, m => m.retIva), ivaA = sumBy(EF, m => m.iva);
  const tF = resicoTasa(baseF), isrF = r2(baseF * tF / 100), tA = resicoTasa(baseF + baseN), isrA = r2((baseF + baseN) * tA / 100);
  return { baseF, baseN, ret, tF, isrF, tA, isrA, ivaT, ivaR, ivaA, iva: r2(ivaT - ivaR - ivaA), isrPagarF: r2(Math.max(0, isrF - ret)), isrPagarA: r2(Math.max(0, isrA - ret)) };
}
function drawFisTax() {
  const months = FS.per === 'mes' ? [FS.mes] : FS.per === 'anio' ? Array.from({ length: 12 }, (_, i) => `${FS.anio}-${pad(i + 1)}`) : [...new Set(allMovs().map(m => String(m.fecha).slice(0, 7)))];
  const t = months.map(taxMonth).reduce((a, x) => { Object.keys(x).forEach(k => { a[k] = r2((a[k] || 0) + x[k]); }); return a; }, {});
  const one = FS.per === 'mes';
  $('#fTax').innerHTML = `
    <div class="tax-sec"><b>IVA</b>
      <div><span>Trasladado (ingresos facturados)</span><b>${k$(t.ivaT || 0)}</b></div>
      ${t.ivaR ? `<div><span>Retenido por clientes</span><b>-${k$(t.ivaR)}</b></div>` : ''}
      <div><span>Acreditable (gastos con factura)</span><b>-${k$(t.ivaA || 0)}</b></div>
      <div class="tot"><span>${(t.iva || 0) >= 0 ? 'IVA a pagar' : 'IVA a favor'}</span><b>${k$(Math.abs(t.iva || 0))}</b></div></div>
    <div class="tax-sec"><b>ISR RESICO</b>
      <div><span>Ingresos facturados cobrados (sin IVA)</span><b>${k$(t.baseF || 0)}</b></div>
      <div><span>Tasa${one ? '' : ' (por mes)'}</span><b>${one ? t.tF.toFixed(2) + '%' : '1% – 2.5%'}</b></div>
      <div><span>ISR retenido por personas morales</span><b>-${k$(t.ret || 0)}</b></div>
      <div class="tot"><span>ISR estimado (solo facturado)</span><b>${k$(t.isrPagarF || 0)}</b></div>
      ${(t.baseN || 0) > 0 ? `<div class="tot alt"><span>Si se suman ingresos sin factura (${k$(t.baseN)})</span><b>${k$(t.isrPagarA || 0)}</b></div>` : ''}</div>
    <p class="tax-note">En RESICO el ISR se calcula sobre todos los ingresos cobrados del mes; las ventas sin factura se amparan con factura global a público en general. Confirma con tu contador antes de declarar.</p>`;
}
function drawFisCats(L) {
  const block = (tipo, el) => {
    const l = L.filter(m => m.tipo === tipo), tot = sumBy(l, m => m.total) || 1;
    const map = new Map(); l.forEach(m => { const k = m.categoria || 'Sin categoría', x = map.get(k) || { f: 0, n: 0 }; x[m.facturado === true ? 'f' : 'n'] += +m.total || 0; map.set(k, x); });
    const rows = [...map.entries()].sort((a, b) => (b[1].f + b[1].n) - (a[1].f + a[1].n));
    $(el).innerHTML = rows.length ? rows.map(([k, v]) => `<div class="fcat"><div class="fcat-h"><span>${esc(k)}</span><b>${k$(v.f + v.n)}</b></div><div class="fcat-bar ${tipo}"><i style="width:${v.f / tot * 100}%"></i><i class="nf" style="width:${v.n / tot * 100}%"></i></div></div>`).join('') : '<p class="meta-line">Sin movimientos en el periodo.</p>';
  };
  block('ingreso', '#fCatI'); block('egreso', '#fCatE');
}
function drawFisTable() {
  const L = fMovs().sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  const facChip = m => `<button class="fchip f-${facKey(m.facturado)}" ${m.auto ? 'disabled title="Se define en Cobranza"' : `data-mfac="${esc(m.id)}" title="Cambiar"`}>${FAC_L[m.facturado === true ? 'true' : m.facturado === false ? 'false' : 'null']}</button>`;
  $('#fBody').innerHTML = L.length ? L.slice(0, 500).map(m => `
    <tr data-mov="${esc(m.id)}" class="fis-row">
      <td>${fmtDate(m.fecha)}</td>
      <td><span class="ftipo ${m.tipo}">${m.tipo === 'ingreso' ? 'Ingreso' : 'Egreso'}</span></td>
      <td><div class="cname"><b>${esc(m.descripcion || '—')}</b><small>${esc(m.contraparte || '')}${m.auto ? ` · <span class="chip">${m.autoFac ? 'Factura' : 'Cobranza'}</span>` : ''}${m.folio && !m.auto ? ' · ' + esc(m.folio) : ''}</small></div></td>
      <td>${esc(m.categoria || '—')}</td><td>${facChip(m)}</td><td><small>${esc(m.cuenta || '—')}</small></td>
      <td class="r money">${k$(m.subtotal != null ? m.subtotal : m.total)}</td><td class="r money">${m.iva ? k$(m.iva) : '—'}</td>
      <td class="r money"><b class="${m.tipo === 'ingreso' ? 'pos' : 'neg'}">${m.tipo === 'egreso' ? '-' : ''}${k$(m.total)}</b></td>
      <td class="act">${m.auto ? '' : `<button class="icon-btn" data-mmore="${esc(m.id)}">${ICON.more}</button>`}</td></tr>`).join('') + (L.length > 500 ? `<tr><td colspan="10" class="meta-line">Mostrando 500 de ${L.length}. Usa los filtros o exporta a CSV.</td></tr>` : '')
    : `<tr><td colspan="10"><div class="empty" style="padding:30px">${ICON.receipt}<b>Sin movimientos</b>Registra un ingreso o egreso, o cambia el periodo y los filtros.</div></td></tr>`;
}
const movById = id => (Store.data.movimientos || []).find(m => m.id === id);
function cycleFac(id) {
  const m = movById(id); if (!m) return;
  m.facturado = m.facturado === true ? false : m.facturado === false ? null : true;
  if (m.facturado !== true) { m.subtotal = m.total; m.iva = 0; m.retIsr = 0; m.retIva = 0; }
  else { const d = desglose(m.total, true, true, false); Object.assign(m, d, { retIva: 0 }); }
  m.modificado = new Date().toISOString(); Store.save('movimientos'); drawFiscal();
  toast(FAC_L[String(m.facturado)] + (m.facturado === true ? ' · IVA 16% calculado; edítalo si no aplica' : ''));
}
function movMenu(btn) {
  const m = movById(btn.dataset.mmore); if (!m) return;
  popMenu(btn, [
    { label: 'Editar', icon: 'edit', run: () => movForm(m.id) },
    { label: 'Duplicar', icon: 'copy', run: () => movForm(null, m.tipo, { ...m, id: undefined, fecha: todayISO() }) },
    '-',
    { label: 'Eliminar', icon: 'trash', danger: true, run: async () => { if (!await confirmDialog('Eliminar movimiento', `¿Eliminar <b>${esc(m.descripcion || m.categoria)}</b> por ${k$(m.total)}?`)) return; Store.data.movimientos = Store.data.movimientos.filter(x => x.id !== m.id); Store.save('movimientos'); drawFiscal(); toast('Movimiento eliminado'); } }
  ]);
}
function movForm(id, tipo, copy) {
  const ex = id ? movById(id) : null;
  if (id && !ex) {
    if (id.startsWith('fac:')) { const fid = id.slice(4); toast('Este movimiento viene de una factura; edítala en Cobranza'); FB.view = 'facturas'; go('cobranza'); setTimeout(() => facturaDetail(fid), 80); return; }
    const auto = cobranzaMovs().find(x => x.id === id); if (auto) { toast('Este ingreso viene de Cobranza; edítalo allá'); go('cobranza'); setTimeout(() => cobDetail(auto.bid), 80); } return;
  }
  const m = ex ? { ...ex } : { tipo: tipo || 'ingreso', fecha: todayISO(), categoria: '', descripcion: '', contraparte: '', clienteId: '', proyectoId: '', total: '', facturado: true, conIva: true, conRet: false, subtotal: '', iva: '', retIsr: '', retIva: 0, cuenta: catList('cuentas')[0], forma: 'Transferencia', folio: '', notas: '', ...(copy || {}) };
  if (m.conIva === undefined) m.conIva = !!(+m.iva);
  if (m.conRet === undefined) m.conRet = !!(+m.retIsr);
  const cats = () => catList(m.tipo === 'egreso' ? 'catEgreso' : 'catIngreso');
  const proys = [...Store.data.proyectos].filter(p => p.estatus !== 'cerrado' || p.id === m.proyectoId);
  openModal({
    title: `${ex ? 'Editar' : 'Nuevo'} ${m.tipo === 'egreso' ? 'egreso' : 'ingreso'}`, size: 'wide',
    body: `<div class="grid2">
      <div class="field span2"><div class="seg" id="mvTipo"><button type="button" data-t="ingreso">Ingreso</button><button type="button" data-t="egreso">Egreso</button></div></div>
      <div class="field"><label>Fecha <span class="req">*</span></label><input class="input" type="date" name="fecha" value="${esc(m.fecha)}"></div>
      <div class="field"><label>Categoría <span class="req">*</span></label><select class="input" name="categoria"></select></div>
      <div class="field span2"><label>Concepto / descripción <span class="req">*</span></label><input class="input" name="descripcion" value="${esc(m.descripcion)}" placeholder="Ej. Filamento PLA 10 kg · Venta llaveros boda"></div>
      <div class="field"><label id="cpL">Cliente / proveedor</label><input class="input" name="contraparte" value="${esc(m.contraparte)}" list="mvCli"><datalist id="mvCli">${Store.data.clientes.map(c => `<option value="${esc(c.nombre)}">`).join('')}</datalist></div>
      <div class="field"><label>Proyecto <small class="meta-line">(opcional)</small></label><select class="input" name="proyectoId"><option value="">—</option>${proys.map(p => `<option value="${esc(p.id)}" ${m.proyectoId === p.id ? 'selected' : ''}>${esc(p.nombre)}</option>`).join('')}</select></div>
      <div class="field span2 fis-facbox">
        <label>¿Tiene factura (CFDI)?</label>
        <div class="seg" id="mvFac"><button type="button" data-f="si">Con factura</button><button type="button" data-f="no">Sin factura</button><button type="button" data-f="nc">Sin clasificar</button></div>
        <small class="meta-line" id="mvFacNote"></small>
      </div>
      <div class="field"><label id="totL">Total <span class="req">*</span></label><input class="input" type="number" min="0" step="0.01" inputmode="decimal" name="total" value="${esc(m.total)}" placeholder="0.00"></div>
      <div class="field"><label>Cuenta</label><select class="input" name="cuenta">${catList('cuentas').map(c => `<option ${m.cuenta === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}${m.cuenta && !catList('cuentas').includes(m.cuenta) ? `<option selected>${esc(m.cuenta)}</option>` : ''}</select></div>
      <div class="field span2 fis-taxbox" id="mvTax">
        <div class="fis-chk"><label><input type="checkbox" name="conIva" ${m.conIva ? 'checked' : ''}> Incluye IVA 16%</label><label id="retWrap"><input type="checkbox" name="conRet" ${m.conRet ? 'checked' : ''}> Cliente persona moral (retiene ISR ${RET_ISR_RESICO}%)</label></div>
        <div class="grid4">
          <div class="field"><label>Subtotal</label><input class="input" type="number" step="0.01" name="subtotal" value="${esc(m.subtotal)}"></div>
          <div class="field"><label>IVA</label><input class="input" type="number" step="0.01" name="iva" value="${esc(m.iva)}"></div>
          <div class="field" id="retF"><label>Ret. ISR</label><input class="input" type="number" step="0.01" name="retIsr" value="${esc(m.retIsr)}"></div>
          <div class="field" id="retIvaF"><label>Ret. IVA</label><input class="input" type="number" step="0.01" name="retIva" value="${esc(m.retIva || 0)}"></div>
        </div>
        <small class="meta-line">Se calculan solos desde el total; puedes ajustarlos a lo que diga la factura.</small>
      </div>
      <div class="field"><label>Forma de pago</label><select class="input" name="forma">${catList('formasPago').map(f => `<option ${m.forma === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}${m.forma && !catList('formasPago').includes(m.forma) ? `<option selected>${esc(m.forma)}</option>` : ''}</select></div>
      <div class="field"><label>Folio / UUID factura</label><input class="input mono" name="folio" value="${esc(m.folio || '')}"></div>
      <div class="field span2"><label>Notas</label><textarea class="input" name="notas" rows="2">${esc(m.notas || '')}</textarea></div>
    </div>`,
    foot: `${ex ? `<button class="btn danger left" data-del>${ICON.trash}Eliminar</button>` : ''}<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}Guardar</button>`,
    onMount(md, close) {
      const f = n => md.querySelector(`[name=${n}]`);
      let fac = facKey(m.facturado);
      const fillCats = () => { const l = cats(); f('categoria').innerHTML = `<option value="">Seleccionar…</option>` + [...l, ...(m.categoria && !l.includes(m.categoria) ? [m.categoria] : [])].map(c => `<option ${m.categoria === c ? 'selected' : ''}>${esc(c)}</option>`).join(''); };
      const calc = () => {
        if (fac !== 'si') { f('subtotal').value = f('total').value; f('iva').value = 0; f('retIsr').value = 0; return; }
        const d = desglose(f('total').value, true, f('conIva').checked, m.tipo === 'ingreso' && f('conRet').checked);
        f('subtotal').value = d.subtotal.toFixed(2); f('iva').value = d.iva.toFixed(2); f('retIsr').value = d.retIsr.toFixed(2);
      };
      const ui = () => {
        $$('#mvTipo button', md).forEach(b => b.classList.toggle('on', b.dataset.t === m.tipo));
        $$('#mvFac button', md).forEach(b => b.classList.toggle('on', b.dataset.f === fac));
        md.querySelector('#mvTax').hidden = fac !== 'si';
        md.querySelector('#retWrap').hidden = md.querySelector('#retF').hidden = md.querySelector('#retIvaF').hidden = m.tipo !== 'ingreso';
        md.querySelector('#totL').innerHTML = (m.tipo === 'ingreso' ? 'Total recibido' : 'Total pagado') + ' <span class="req">*</span>';
        md.querySelector('#mvFacNote').textContent = fac === 'no' ? 'Cuenta como ingreso/gasto del negocio para el análisis, sin IVA. Recuerda: las ventas sin factura se amparan con factura global.' : fac === 'nc' ? 'Queda marcado para revisarlo después.' : '';
      };
      fillCats(); ui();
      md.querySelector('#mvTipo').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; m.tipo = b.dataset.t; m.categoria = ''; fillCats(); ui(); calc(); };
      md.querySelector('#mvFac').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; fac = b.dataset.f; ui(); calc(); if (fac === 'no') { const c2 = catList('cuentas')[1]; if (c2 && f('cuenta').value === catList('cuentas')[0]) f('cuenta').value = c2; } };
      ['total', 'conIva', 'conRet'].forEach(n => f(n).addEventListener(n === 'total' ? 'input' : 'change', calc));
      if (!ex && !copy) calc();
      const del = md.querySelector('[data-del]');
      if (del) del.onclick = async () => { if (!await confirmDialog('Eliminar movimiento', '¿Eliminar este movimiento?')) return; Store.data.movimientos = Store.data.movimientos.filter(x => x.id !== ex.id); Store.save('movimientos'); close(); drawFiscal(); toast('Movimiento eliminado'); };
      md.querySelector('[data-save]').onclick = () => {
        const total = r2(parseFloat(f('total').value)), fecha = f('fecha').value, cat = f('categoria').value, desc = f('descripcion').value.trim();
        let bad = null;
        if (!fecha) bad = f('fecha'); else if (!cat) bad = f('categoria'); else if (!desc) bad = f('descripcion'); else if (!(total > 0)) bad = f('total');
        if (bad) { bad.classList.add('invalid'); bad.focus(); return; }
        const facV = fac === 'si' ? true : fac === 'no' ? false : null;
        const cli = Store.data.clientes.find(c => c.nombre.toLowerCase() === f('contraparte').value.trim().toLowerCase());
        const rec = { tipo: m.tipo, fecha, categoria: cat, descripcion: desc, contraparte: f('contraparte').value.trim(), clienteId: cli ? cli.id : '', proyectoId: f('proyectoId').value, total, facturado: facV,
          conIva: facV === true && f('conIva').checked, conRet: facV === true && m.tipo === 'ingreso' && f('conRet').checked,
          subtotal: facV === true ? r2(parseFloat(f('subtotal').value) || 0) : total, iva: facV === true ? r2(parseFloat(f('iva').value) || 0) : 0,
          retIsr: facV === true && m.tipo === 'ingreso' ? r2(parseFloat(f('retIsr').value) || 0) : 0, retIva: facV === true && m.tipo === 'ingreso' ? r2(parseFloat(f('retIva').value) || 0) : 0,
          cuenta: f('cuenta').value, forma: f('forma').value, folio: f('folio').value.trim(), notas: f('notas').value.trim(), modificado: new Date().toISOString(), by: ME.username };
        Store.data.movimientos = Store.data.movimientos || [];
        if (ex) Object.assign(ex, rec); else Store.data.movimientos.unshift({ id: uid(), creado: rec.modificado, ...rec });
        Store.save('movimientos'); close(); drawFiscal(); toast('Movimiento guardado');
      };
    }
  });
}
/* ---- Reporte PDF ---- */
function fiscalReportDialog() {
  const cm = todayISO().slice(0, 7), pm = (() => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); return localISO(d).slice(0, 7); })(), cy = todayISO().slice(0, 4);
  const curL = FS.per === 'mes' ? 'Mes en pantalla (' + MES[+FS.mes.slice(5) - 1] + ' ' + FS.mes.slice(0, 4) + ')' : FS.per === 'anio' ? 'Año en pantalla (' + FS.anio + ')' : 'Todo (como en pantalla)';
  openModal({
    title: 'Reporte fiscal en PDF', size: 'narrow',
    body: `<div class="field"><label>Periodo</label><select class="input" id="rpPer">
        <option value="cur">${esc(curL)}</option><option value="m:${cm}">Mes actual</option><option value="m:${pm}">Mes anterior</option>
        <option value="y:${cy}">Año ${cy}</option><option value="y:${+cy - 1}">Año ${+cy - 1}</option><option value="all">Global (todo el historial)</option><option value="mpick">Otro mes…</option></select></div>
      <div class="field" id="rpMesF" hidden><label>Mes</label><input class="input" type="month" id="rpMes" value="${pm}"></div>
      <div class="field"><label>Facturación</label><select class="input" id="rpFac"><option value="todo">Todo (con y sin factura)</option><option value="si">Solo con factura</option><option value="no">Solo sin factura</option><option value="nc">Solo sin clasificar</option></select></div>
      <label class="tq-check"><input type="checkbox" id="rpMov" checked><span>Incluir la lista de movimientos</span></label>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-go>${ICON.pdf}Generar PDF</button>`,
    onMount(m, close) {
      m.querySelector('#rpFac').value = FS.fac;
      m.querySelector('#rpPer').onchange = e => { m.querySelector('#rpMesF').hidden = e.target.value !== 'mpick'; };
      m.querySelector('[data-go]').onclick = async () => {
        const v = m.querySelector('#rpPer').value, btn = m.querySelector('[data-go]');
        const per = v === 'cur' ? { per: FS.per, mes: FS.mes, anio: FS.anio } : v === 'all' ? { per: 'todo' } : v === 'mpick' ? { per: 'mes', mes: m.querySelector('#rpMes').value || pm } : v.startsWith('m:') ? { per: 'mes', mes: v.slice(2) } : { per: 'anio', anio: v.slice(2) };
        btn.disabled = true; btn.lastChild.textContent = 'Generando…';
        try { await fiscalPDF({ ...per, fac: m.querySelector('#rpFac').value, movs: m.querySelector('#rpMov').checked }); close(); }
        catch (e) { console.error(e); toast(e.message || 'No se pudo generar el PDF', true); btn.disabled = false; btn.lastChild.textContent = 'Generar PDF'; }
      };
    }
  });
}
async function fiscalPDF(o) {
  if (!window.jspdf || !window.jspdf.jsPDF) throw new Error('No se pudo cargar el generador de PDF (revisa la conexión)');
  const saved = { ...FS };
  Object.assign(FS, { per: o.per, mes: o.mes || FS.mes, anio: o.anio || (o.mes ? o.mes.slice(0, 4) : FS.anio), fac: o.fac, tipo: 'todo', cat: '', cuenta: '', q: '' });
  try {
    const L = fMovs(), I = L.filter(m => m.tipo === 'ingreso'), E = L.filter(m => m.tipo === 'egreso');
    const ti = sumBy(I, m => m.total), te = sumBy(E, m => m.total), ut = r2(ti - te);
    const sp = l => { const a = sumBy(l.filter(m => m.facturado === true), m => m.total), b = sumBy(l.filter(m => m.facturado === false), m => m.total), c = sumBy(l.filter(m => m.facturado == null), m => m.total); return `Con factura ${k$(a)} · sin factura ${k$(b)}${c ? ' · sin clasificar ' + k$(c) : ''}`; };
    const periodo = FS.per === 'mes' ? `${MES_L[+FS.mes.slice(5) - 1]} ${FS.mes.slice(0, 4)}` : FS.per === 'anio' ? `Año ${FS.anio}` : 'Global (todo el historial)';
    const y = FS.per === 'mes' ? FS.mes.slice(0, 4) : FS.per === 'anio' ? FS.anio : todayISO().slice(0, 4);
    const base = allMovs().filter(m => String(m.fecha).startsWith(y) && (FS.fac === 'todo' || facKey(m.facturado) === FS.fac));
    const mensual = Array.from({ length: 12 }, (_, i) => { const mk = `${y}-${pad(i + 1)}`, l = base.filter(m => String(m.fecha).startsWith(mk)); const g = (t, f) => sumBy(l.filter(m => m.tipo === t && (f ? m.facturado === true : m.facturado !== true)), m => m.total); return { l: MES[i], sel: FS.per === 'mes' && mk === FS.mes, iF: g('ingreso', 1), iN: g('ingreso', 0), eF: g('egreso', 1), eN: g('egreso', 0) }; });
    const months = FS.per === 'mes' ? [FS.mes] : FS.per === 'anio' ? Array.from({ length: 12 }, (_, i) => `${FS.anio}-${pad(i + 1)}`) : [...new Set(allMovs().map(m => String(m.fecha).slice(0, 7)))];
    const t = months.map(taxMonth).reduce((a, x) => { Object.keys(x).forEach(k => { a[k] = r2((a[k] || 0) + x[k]); }); return a; }, {});
    t.tasaTxt = FS.per === 'mes' ? resicoTasa(t.baseF || 0).toFixed(2) + '%' : '1% – 2.5% (por mes)';
    const cats = tipo => { const map = new Map(); L.filter(m => m.tipo === tipo).forEach(m => { const k = m.categoria || 'Sin categoría', x = map.get(k) || { k, f: 0, n: 0 }; x[m.facturado === true ? 'f' : 'n'] += +m.total || 0; map.set(k, x); }); return [...map.values()].sort((a, b) => (b.f + b.n) - (a.f + a.n)); };
    const R0 = {
      periodo, hoy: todayISO(), usuario: userName(), anioGrafica: y,
      filtroFac: { todo: 'Con y sin factura', si: 'Solo con factura', no: 'Solo sin factura', nc: 'Solo sin clasificar' }[FS.fac],
      incluye: FS.cob ? 'Capturas, Cobranza y facturas' : 'Solo capturas manuales',
      kpi: { ti, te, ut, si: sp(I), se: sp(E), margen: ti ? `Margen ${(ut / ti * 100).toFixed(1)}% · ${L.length} movimientos` : `${L.length} movimientos` },
      mensual, tax: { ivaT: 0, ivaR: 0, ivaA: 0, iva: 0, baseF: 0, baseN: 0, ret: 0, isrPagarF: 0, isrPagarA: 0, ...t }, catI: cats('ingreso'), catE: cats('egreso'),
      movs: o.movs ? L.sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))).map(m => ({ ...m, fac: FAC_L[m.facturado === true ? 'true' : m.facturado === false ? 'false' : 'null'], subtotal: m.subtotal != null ? m.subtotal : m.total })) : []
    };
    await loadPdfFonts();
    const doc = buildFiscalPDF(R0, { jsPDF: window.jspdf.jsPDF, logos: window.AGIS_LOGOS, fonts: window.AGIS_PDF_FONTS });
    const name = `TRIDI MX Reporte fiscal ${periodo}`.replace(/[^\w\-. ]+/g, '_') + '.pdf';
    savePDF(doc, name); toast('PDF generado: ' + name);
  } finally { Object.assign(FS, saved); }
}
function exportFiscal() {
  const L = fMovs().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
  const rows = [['Fecha', 'Tipo', 'Categoría', 'Concepto', 'Cliente/Proveedor', 'Factura', 'Cuenta', 'Forma de pago', 'Subtotal', 'IVA', 'Ret. ISR', 'Ret. IVA', 'Total', 'Folio/UUID', 'Origen', 'Notas']];
  L.forEach(m => rows.push([m.fecha, m.tipo, m.categoria, m.descripcion, m.contraparte, FAC_L[String(m.facturado === true ? true : m.facturado === false ? false : null)], m.cuenta, m.forma, m.subtotal ?? m.total, m.iva || 0, m.retIsr || 0, m.retIva || 0, (m.tipo === 'egreso' ? -1 : 1) * m.total, m.folio || '', m.auto ? 'Cobranza' : 'Manual', m.notas || '']));
  const csv = '﻿' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  download(`fiscal-tridi-${FS.per === 'mes' ? FS.mes : FS.per === 'anio' ? FS.anio : 'todo'}.csv`, new Blob([csv], { type: 'text/csv;charset=utf-8' }));
}
/* Importar transacciones.json de TRIDI Finanzas (la app anterior) */
function importFinanzas() {
  openModal({
    title: 'Importar de TRIDI Finanzas', size: 'narrow',
    body: `<p class="meta-line" style="margin-top:0">Sube <b>transacciones.json</b> (volumen <code>/app/data</code> de la app de finanzas). Como esa app no distinguía facturas, todo entra como <b>«Sin clasificar»</b> para que lo marques con o sin factura. Los repetidos se omiten.</p>
      <div class="field"><label>transacciones.json</label><input type="file" class="input" accept=".json,application/json" id="fiFile"></div>
      <div class="field"><label>Marcar como</label><select class="input" id="fiFac"><option value="nc">Sin clasificar (recomendado)</option><option value="si">Con factura</option><option value="no">Sin factura</option></select></div>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-go>${ICON.download}Importar</button>`,
    onMount(md, close) {
      md.querySelector('[data-go]').onclick = async () => {
        const fl = md.querySelector('#fiFile').files[0]; if (!fl) return toast('Elige el archivo', true);
        let arr; try { arr = JSON.parse(await fl.text()); } catch (e) { return toast('El archivo no es un JSON válido', true); }
        if (!Array.isArray(arr)) arr = arr.transacciones || arr.data || [];
        if (!Array.isArray(arr) || !arr.length) return toast('No se encontraron transacciones', true);
        const fv = { si: true, no: false, nc: null }[md.querySelector('#fiFac').value];
        Store.data.movimientos = Store.data.movimientos || [];
        const seen = new Set(Store.data.movimientos.map(m => m.origenId || `${m.tipo}|${m.fecha}|${m.total}|${m.descripcion}`));
        let n = 0, skip = 0;
        arr.forEach(t => {
          const tipo = t.tipo === 'egreso' ? 'egreso' : 'ingreso', total = r2(+t.monto || 0), fecha = String(t.fecha || '').slice(0, 10);
          if (!(total > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) { skip++; return; }
          const key = t.id ? 'fin:' + t.id : `${tipo}|${fecha}|${total}|${t.descripcion || ''}`;
          if (seen.has(key)) { skip++; return; } seen.add(key);
          const d = fv === true ? desglose(total, true, true, false) : { subtotal: total, iva: 0, retIsr: 0 };
          Store.data.movimientos.push({ id: uid(), origenId: key, creado: new Date().toISOString(), tipo, fecha, categoria: t.categoria || (tipo === 'egreso' ? 'Otro gasto' : 'Otro ingreso'), descripcion: t.descripcion || t.categoria || '', contraparte: '', clienteId: '', proyectoId: '', total, facturado: fv, conIva: fv === true, conRet: false, ...d, retIva: 0, cuenta: fv === false ? (catList('cuentas')[1] || '') : catList('cuentas')[0], forma: t.metodoPago || '', folio: '', notas: [t.notas, 'Importado de TRIDI Finanzas'].filter(Boolean).join(' · '), by: ME.username });
          n++;
        });
        Store.save('movimientos'); close(); FS.per = 'todo'; FS.fac = fv === null ? 'nc' : 'todo'; drawFiscal();
        toast(`${n} movimientos importados${skip ? ` · ${skip} omitidos (repetidos o sin datos)` : ''}`);
      };
    }
  });
}

/* ================= FACTURAS (Cobranza) ================= */
/* { id, uuid, folio, fecha, tipo: emitida|recibida, nombre, rfc, clienteId, proveedorId, proyectoId, presupuestoId,
     subtotal, iva, retIsr, retIva, total, moneda, metodo, docs:[{id,nombre}], estado: pendiente|pagada|cancelada, fechaPago, formaPago, notas } */
const FAC_EST = { pendiente: { l: 'Pendiente de cobro', lr: 'Por pagar', c: '#b45309', bg: '#fff4e5' }, pagada: { l: 'Liquidada', lr: 'Pagada', c: '#15803d', bg: '#ecfdf3' }, cancelada: { l: 'Cancelada', lr: 'Cancelada', c: '#9aa1ad', bg: '#f5f6f8' } };
const FB = { view: 'cuentas', tab: 'pendientes', q: '' };
const facLinked = f => !!(f.presupuestoId || f.proyectoId || f.clienteId || f.proveedorId);
const facPill = f => { if (f.estado === 'pendiente' && (f.pagos || []).length) return cobPill('parcial'); const e = FAC_EST[f.estado] || FAC_EST.pendiente; return `<span class="cob-pill" style="--cc:${e.c};--cb:${e.bg}">${f.tipo === 'recibida' ? e.lr : e.l}</span>`; };
const normFolio = s => String(s || '').toUpperCase().replace(/[-_]?REV\.?\s?\d+$/, '').replace(/\s/g, '');
/* Busca a qué presupuesto/proyecto/cliente pertenece una factura importada */
function facAutoLink(r) {
  const out = { presupuestoId: '', proyectoId: '', clienteId: '', proveedorId: '', por: '' };
  const refs = (r.refs || []).map(x => String(x).toUpperCase());
  const bud = Store.data.presupuestos.find(b => b.folio && refs.some(x => normFolio(x) === normFolio(b.folio)));
  if (bud) { out.presupuestoId = bud.id; out.proyectoId = bud.proyectoId || ''; out.clienteId = bud.clienteId || ''; out.por = 'folio del presupuesto'; }
  const pj = !out.proyectoId && Store.data.proyectos.find(p => p.codigo && refs.includes(String(p.codigo).toUpperCase()));
  if (pj) { out.proyectoId = pj.id; out.clienteId = out.clienteId || pj.clienteId || ''; out.por = out.por || 'código de proyecto'; }
  const rfc = (r.cliente.rfc || '').toUpperCase();
  if (!out.clienteId && rfc && !RFC_GENERICOS.includes(rfc)) { const c = Store.data.clientes.find(x => (x.rfc || '').toUpperCase() === rfc); if (c) { out.clienteId = c.id; out.por = out.por || 'RFC del cliente'; } }
  if (rfc) { const pv = (Store.data.proveedores || []).find(x => (x.rfc || '').toUpperCase() === rfc); if (pv) out.proveedorId = pv.id; }
  // sin identificador: mismo cliente y mismo total que un presupuesto
  if (!out.presupuestoId && out.clienteId && r.doc.total != null) {
    const b = Store.data.presupuestos.find(x => x.clienteId === out.clienteId && Math.abs((+x.total || 0) - r.doc.total) < 0.5);
    if (b) { out.presupuestoId = b.id; out.proyectoId = out.proyectoId || b.proyectoId || ''; out.por = 'cliente y total'; }
  }
  return out;
}
async function analyzeFile(f) {
  const r = await fetch('/api/import/doc', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ filename: f.name, data: await fileToB64(f) }) });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401) { sessionExpired(); throw new Error('Sesión expirada'); }
  if (!r.ok) throw new Error(`${f.name}: ${d.error || 'no se pudo leer'}`);
  return d;
}
function importFacturasPick() {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.multiple = true; inp.accept = '.pdf,.xml,application/pdf,text/xml,application/xml';
  inp.onchange = async () => {
    const files = [...inp.files].filter(f => f.size <= 10 * 1048576); if (!files.length) return;
    toast(`Leyendo ${files.length} archivo${files.length > 1 ? 's' : ''}…`);
    const res = [];
    for (const f of files) { try { res.push(await analyzeFile(f)); } catch (e) { toast(e.message, true); } }
    // XML + PDF de la misma factura se juntan por UUID (o folio + total)
    const groups = [];
    res.forEach(r => {
      const k = r.doc.uuid || `${r.doc.folio}|${r.doc.total}`;
      const g = groups.find(x => x.k === k && k !== '|null');
      if (g) { if (r.fuente === 'xml') { r.docs = [...g.r.docs, { id: r.docId, nombre: r.archivo }]; g.r = r; } else g.r.docs.push({ id: r.docId, nombre: r.archivo }); }
      else { r.docs = [{ id: r.docId, nombre: r.archivo }]; groups.push({ k, r }); }
    });
    const queue = groups.map(g => g.r);
    const next = () => { const r = queue.shift(); if (r) facturaReview(r, next); else { FB.view = 'facturas'; if (current === 'cobranza') renderCobranza($('#stage')); } };
    next();
  };
  inp.click();
}
function facLinkFields(f) {
  const clientes = [...Store.data.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre));
  const provs = (Store.data.proveedores || []).slice().sort((a, b) => a.nombre.localeCompare(b.nombre));
  return `<div class="grid2 fac-link">
    <div class="field" data-for="emitida"><label>Cliente</label><select class="input" data-lf="clienteId"><option value="">Por ligar</option>${clientes.map(c => `<option value="${esc(c.id)}" ${f.clienteId === c.id ? 'selected' : ''}>${esc(clientLabel(c))}</option>`).join('')}</select></div>
    <div class="field" data-for="recibida"><label>Proveedor</label><select class="input" data-lf="proveedorId"><option value="">Por ligar</option>${provs.map(p => `<option value="${esc(p.id)}" ${f.proveedorId === p.id ? 'selected' : ''}>${esc(p.nombre)}</option>`).join('')}</select></div>
    <div class="field"><label>Proyecto</label><select class="input" data-lf="proyectoId"><option value="">Por ligar</option>${Store.data.proyectos.map(p => `<option value="${esc(p.id)}" ${f.proyectoId === p.id ? 'selected' : ''}>${esc(p.codigo)} · ${esc(p.nombre)}</option>`).join('')}</select></div>
    <div class="field" data-for="emitida"><label>Presupuesto</label><select class="input" data-lf="presupuestoId"><option value="">Por ligar</option>${Store.data.presupuestos.map(b => `<option value="${esc(b.id)}" ${f.presupuestoId === b.id ? 'selected' : ''}>${esc(b.folio || 'Sin folio')} · ${esc(b.clienteNombre || '')} · $${AGIS_money(b.total)}</option>`).join('')}</select></div>
  </div>`;
}
function bindLinkFields(m, f) {
  m.addEventListener('change', e => {
    const k = e.target.dataset.lf; if (!k) return;
    f[k] = e.target.value;
    if (k === 'presupuestoId' && f.presupuestoId) { const b = Store.data.presupuestos.find(x => x.id === f.presupuestoId); if (b) { if (b.clienteId) { f.clienteId = b.clienteId; m.querySelector('[data-lf=clienteId]').value = b.clienteId; } if (b.proyectoId) { f.proyectoId = b.proyectoId; m.querySelector('[data-lf=proyectoId]').value = b.proyectoId; } } }
    if (k === 'proyectoId' && f.proyectoId && !f.clienteId) { const p = Store.data.proyectos.find(x => x.id === f.proyectoId); if (p && p.clienteId) { f.clienteId = p.clienteId; m.querySelector('[data-lf=clienteId]').value = p.clienteId; } }
  });
}
function facturaReview(r, onDone) {
  const d = r.doc, c = r.cliente;
  const dup = Store.data.facturas.find(x => (d.uuid && x.uuid === d.uuid));
  if (dup) { toast(`La factura ${d.folio || d.uuid.slice(0, 8)} ya estaba registrada`, true); return onDone && onDone(); }
  const auto = facAutoLink(r);
  if (r.forceProyectoId) { auto.proyectoId = r.forceProyectoId; if (!auto.clienteId) auto.clienteId = r.forceClienteId || ''; auto.por = auto.por || 'proyecto'; }
  const recibida = r.tipo === 'factura recibida' || (!!auto.proveedorId && !auto.clienteId);
  const f = { id: uid(), uuid: d.uuid || '', folio: d.folio || '', fecha: d.fecha || todayISO(), tipo: recibida ? 'recibida' : 'emitida', nombre: c.razonSocial || c.nombre || '', rfc: c.rfc || '',
    clienteId: auto.clienteId, proveedorId: auto.proveedorId, proyectoId: auto.proyectoId, presupuestoId: auto.presupuestoId,
    subtotal: d.subtotal, iva: d.iva || 0, retIsr: d.retIsr || 0, retIva: 0, total: d.total, moneda: d.moneda || 'MXN', metodo: d.metodoPago || '', docs: r.docs || [{ id: r.docId, nombre: r.archivo }],
    estado: 'pendiente', fechaPago: '', formaPago: 'Transferencia', notas: '', conceptos: (r.conceptos || []).slice(0, 15).map(k => k.descripcion) };
  const st = f.presupuestoId && cobState(f.presupuestoId);
  if (st && st.estado === 'pagado') { f.estado = 'pagada'; f.fechaPago = ((st.c.pagos || []).slice(-1)[0] || {}).fecha || f.fecha; }
  const money = n => n == null ? '—' : '$' + AGIS_money(n) + ' ' + f.moneda;
  openModal({
    title: 'Importar factura', size: 'wide',
    body: `<div class="imp-head">${ICON.receipt}<div><b>${esc(f.folio ? 'Factura ' + f.folio : 'Factura')}${f.uuid ? ' · UUID ' + esc(f.uuid.slice(0, 8)) + '…' : ''}</b><small>${esc(f.nombre || 'Sin nombre')}${f.rfc ? ' · ' + esc(f.rfc) : ''} · ${fmtDate(f.fecha)} · ${f.docs.map(x => esc(x.nombre)).join(' + ')}</small></div><b class="imp-tot">${money(f.total)}</b></div>
      ${r.fuente !== 'xml' ? '<p class="imp-warn">' + ICON.lock + 'Leída desde PDF: revisa los importes. Si tienes el XML, súbelo junto con el PDF para datos exactos.</p>' : ''}
      <div class="imp-sum"><div><small>Subtotal</small><b>${money(f.subtotal)}</b></div><div><small>IVA</small><b>${money(f.iva)}</b></div><div><small>Ret. ISR</small><b>${f.retIsr ? money(f.retIsr) : '—'}</b></div><div><small>Total</small><b>${money(f.total)}</b></div><div><small>Método</small><b>${esc(f.metodo || '—')}</b></div></div>
      <div class="seg" id="fTipoSeg"><button type="button" data-ft="emitida">Emitida por TRIDI (ingreso)</button><button type="button" data-ft="recibida">Recibida de proveedor (egreso)</button></div>
      <div class="sec-h" style="margin-top:14px"><h2>Liga</h2>${auto.por ? `<span class="imp-ok">✓ Ligada por ${esc(auto.por)}</span>` : '<span class="chip warn">No se encontró identificador: queda por ligar</span>'}</div>
      ${facLinkFields(f)}
      <div class="sec-h" style="margin-top:6px"><h2>Estado de cobro</h2></div>
      <div class="grid3">
        <div class="field"><label>Estado</label><select class="input" id="fEst"><option value="pendiente">Pendiente</option><option value="pagada" ${f.estado === 'pagada' ? 'selected' : ''}>Liquidada</option><option value="cancelada">Cancelada</option></select></div>
        <div class="field"><label>Fecha de pago</label><input class="input" type="date" id="fFP" value="${esc(f.fechaPago)}"></div>
        <div class="field"><label>Forma de pago</label><select class="input" id="fFoP">${catList('formasPago').map(x => `<option ${f.formaPago === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
      </div>
      ${st ? `<p class="meta-line">El presupuesto ligado está en Cobranza (${COB_EST[st.estado].l}); sus pagos ya cuentan en Fiscal, así que esta factura no se suma dos veces.</p>` : ''}`,
    foot: `<button class="btn" data-x>Omitir</button><button class="btn primary" data-go>${ICON.save}Guardar factura</button>`,
    onClose: () => setTimeout(() => onDone && onDone(), 220),
    onMount(m, close) {
      const ui = () => { $$('#fTipoSeg button', m).forEach(b => b.classList.toggle('on', b.dataset.ft === f.tipo)); $$('[data-for]', m).forEach(x => { x.style.display = x.dataset.for !== f.tipo ? 'none' : ''; }); m.querySelector('#fFP').closest('.field').style.opacity = m.querySelector('#fEst').value === 'pagada' ? 1 : .45; };
      ui(); bindLinkFields(m, f);
      m.querySelector('#fTipoSeg').onclick = e => { const b = e.target.closest('[data-ft]'); if (b) { f.tipo = b.dataset.ft; ui(); } };
      m.querySelector('#fEst').onchange = e => { if (e.target.value === 'pagada' && !m.querySelector('#fFP').value) m.querySelector('#fFP').value = todayISO(); ui(); };
      m.querySelector('[data-go]').onclick = () => {
        f.estado = m.querySelector('#fEst').value; f.fechaPago = f.estado === 'pagada' ? (m.querySelector('#fFP').value || todayISO()) : ''; f.formaPago = m.querySelector('#fFoP').value;
        if (f.tipo === 'recibida') { f.clienteId = ''; f.presupuestoId = ''; } else f.proveedorId = '';
        f.creado = new Date().toISOString(); f.by = ME.username;
        Store.data.facturas.unshift(f); Store.save('facturas');
        toast(`Factura ${f.folio || ''} guardada${facLinked(f) ? '' : ' · queda por ligar'}`); close();
      };
    }
  });
}
function facturaDetail(id, onDone) {
  const f = Store.data.facturas.find(x => x.id === id); if (!f) return;
  const ed = { ...f };
  const proj = f.proyectoId && projById(f.proyectoId), bud = f.presupuestoId && Store.data.presupuestos.find(b => b.id === f.presupuestoId);
  openModal({
    title: `Factura ${f.folio || ''}`, size: 'wide',
    body: `<div class="imp-head">${ICON.receipt}<div><b>${esc(f.nombre || '—')}${f.rfc ? ' · ' + esc(f.rfc) : ''}</b><small>${f.tipo === 'recibida' ? 'Recibida de proveedor' : 'Emitida por TRIDI'} · ${fmtDate(f.fecha)}${f.uuid ? ' · UUID ' + esc(f.uuid) : ''}${f.metodo ? ' · ' + esc(f.metodo) : ''}</small></div><b class="imp-tot">$${AGIS_money(f.total)} ${esc(f.moneda)}</b></div>
      <div class="imp-sum"><div><small>Subtotal</small><b>$${AGIS_money(f.subtotal)}</b></div><div><small>IVA</small><b>$${AGIS_money(f.iva)}</b></div><div><small>Ret. ISR</small><b>${f.retIsr ? '$' + AGIS_money(f.retIsr) : '—'}</b></div><div><small>Estado</small>${facPill(f)}</div></div>
      ${(f.conceptos || []).length ? `<div class="imp-conc"><small>Conceptos</small>${f.conceptos.map(k => `<div><span>${esc(k)}</span></div>`).join('')}</div>` : ''}
      ${facPagosHTML(f)}
      <div class="sec-h" style="margin-top:14px"><h2>Liga</h2>${facLinked(f) ? '' : '<span class="chip warn">Por ligar</span>'}</div>
      ${facLinkFields(ed)}
      <div class="sec-h"><h2>Estado de cobro</h2></div>
      <div class="grid3">
        <div class="field"><label>Estado</label><select class="input" id="dEst">${Object.entries(FAC_EST).map(([k, v]) => `<option value="${k}" ${f.estado === k ? 'selected' : ''}>${f.tipo === 'recibida' ? v.lr : v.l}</option>`).join('')}</select></div>
        <div class="field"><label>Fecha de pago</label><input class="input" type="date" id="dFP" value="${esc(f.fechaPago || '')}"></div>
        <div class="field"><label>Forma de pago</label><select class="input" id="dFoP">${catList('formasPago').map(x => `<option ${f.formaPago === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
        <div class="field span3"><label>Notas</label><input class="input" id="dNot" value="${esc(f.notas || '')}"></div>
      </div>
      <div class="fac-docs">${(f.docs || []).map(x => `<a class="mail-att" href="/api/docs/${esc(x.id)}">${ICON.download}<span><b>${esc(x.nombre)}</b></span></a>`).join('')}${proj ? `<button type="button" class="btn sm ghost" data-gop>${ICON.folder}Ver proyecto</button>` : ''}${bud ? `<button type="button" class="btn sm ghost" data-gob>${ICON.cash}Ver presupuesto</button>` : ''}</div>`,
    foot: `<button class="btn danger left" data-del>${ICON.trash}Eliminar</button><button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}Guardar</button>`,
    onClose: () => onDone && setTimeout(onDone, 220),
    onMount(m, close) {
      $$('[data-for]', m).forEach(x => { x.style.display = x.dataset.for !== f.tipo ? 'none' : ''; });
      bindLinkFields(m, ed);
      m.querySelector('#dEst').onchange = e => { if (e.target.value === 'pagada' && !m.querySelector('#dFP').value) m.querySelector('#dFP').value = todayISO(); };
      const gp = m.querySelector('[data-gop]'); if (gp) gp.onclick = () => { close(); openProject(proj.id); };
      const gb = m.querySelector('[data-gob]'); if (gb) gb.onclick = () => { close(); openBudget(bud.id); };
      m.addEventListener('click', async e => { const pd = e.target.closest('[data-fpdel]'); if (!pd) return; if (!await confirmDialog('Eliminar pago', '¿Eliminar este pago registrado?')) return; f.pagos = (f.pagos || []).filter(p => p.id !== pd.dataset.fpdel); if (!f.pagos.length) { f.estado = 'pendiente'; f.fechaPago = ''; } else facSync(f); Store.save('facturas'); close(); drawFacturas(); setTimeout(() => facturaDetail(f.id, onDone), 230); });
      m.querySelector('[data-del]').onclick = async () => { if (!await confirmDialog('Eliminar factura', 'Se quita del registro de Cobranza y de Fiscal. Los archivos originales se conservan.')) return; Store.data.facturas = Store.data.facturas.filter(x => x.id !== f.id); Store.save('facturas'); close(); drawFacturas(); };
      m.querySelector('[data-save]').onclick = () => {
        Object.assign(f, { clienteId: ed.clienteId, proveedorId: ed.proveedorId, proyectoId: ed.proyectoId, presupuestoId: ed.presupuestoId, estado: m.querySelector('#dEst').value, formaPago: m.querySelector('#dFoP').value, notas: m.querySelector('#dNot').value.trim(), modificado: new Date().toISOString() });
        f.fechaPago = f.estado === 'pagada' ? (m.querySelector('#dFP').value || todayISO()) : '';
        facSync(f);
        Store.save('facturas'); close(); drawFacturas(); toast('Factura actualizada');
      };
    }
  });
}
const FAC_TABS = [
  { k: 'pendientes', l: 'Pendientes', f: x => x.estado === 'pendiente' && x.tipo === 'emitida' },
  { k: 'pagadas', l: 'Liquidadas', f: x => x.estado === 'pagada' && x.tipo === 'emitida' },
  { k: 'porligar', l: 'Por ligar', f: x => !facLinked(x) && x.estado !== 'cancelada' },
  { k: 'recibidas', l: 'De proveedores', f: x => x.tipo === 'recibida' },
  { k: 'todas', l: 'Todas', f: () => true }
];
function drawFacturas() {
  const el = $('#cbFact'); if (!el) return;
  const all = Store.data.facturas || [];
  const em = all.filter(x => x.tipo === 'emitida' && x.moneda !== 'USD');
  const pend = em.filter(x => x.estado === 'pendiente'), ym = todayISO().slice(0, 7);
  const cob = em.filter(x => x.estado === 'pagada' && String(x.fechaPago).startsWith(ym));
  const nl = all.filter(x => !facLinked(x) && x.estado !== 'cancelada').length, porPagar = all.filter(x => x.tipo === 'recibida' && x.estado === 'pendiente');
  const q = normKey(FB.q), tab = FAC_TABS.find(t => t.k === FB.tab) || FAC_TABS[0];
  const list = all.filter(tab.f).filter(x => !q || normKey([x.folio, x.uuid, x.nombre, x.rfc, x.notas].join(' ')).includes(q)).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  const linkTxt = x => { const p = x.proyectoId && projById(x.proyectoId), b = x.presupuestoId && Store.data.presupuestos.find(y => y.id === x.presupuestoId), pv = x.proveedorId && (Store.data.proveedores || []).find(y => y.id === x.proveedorId), c = x.clienteId && Store.data.clientes.find(y => y.id === x.clienteId);
    const parts = [p && p.codigo, b && b.folio, !p && !b && (c ? c.nombre : pv ? pv.nombre : '')].filter(Boolean); return parts.length ? `<small>${esc(parts.join(' · '))}</small>` : '<span class="chip warn">Por ligar</span>'; };
  el.innerHTML = `
    <div class="kpis cob-kpis">
      <div class="kpi"><small>Facturado por cobrar</small><b>$${AGIS_money(pend.reduce((a, x) => a + Math.max(0, (+x.total || 0) - facPaid(x)), 0))}</b><span>${pend.length} factura${pend.length === 1 ? '' : 's'}</span></div>
      <div class="kpi"><small>Cobrado este mes</small><b>$${AGIS_money(cob.reduce((a, x) => a + (+x.total || 0), 0))}</b><span>${cob.length} liquidada${cob.length === 1 ? '' : 's'}</span></div>
      <div class="kpi ${nl ? 'warn' : ''}"><small>Por ligar</small><b>${nl}</b><span>sin cliente / proyecto</span></div>
      <div class="kpi"><small>Proveedores por pagar</small><b>$${AGIS_money(porPagar.reduce((a, x) => a + (+x.total || 0), 0))}</b><span>${porPagar.length} factura${porPagar.length === 1 ? '' : 's'}</span></div>
    </div>
    <div class="tabs">${FAC_TABS.map(t => `<button class="tab ${FB.tab === t.k ? 'on' : ''}" data-fbtab="${t.k}">${t.l} <span class="badge">${pad(all.filter(t.f).length)}</span></button>`).join('')}</div>
    <div class="toolbar"><div class="search">${ICON.search}<input class="input" id="fbSearch" placeholder="Buscar folio, UUID, cliente, RFC…" value="${esc(FB.q)}"></div></div>
    <div class="table-wrap"><div class="table-scroll"><table class="dt cob-dt"><thead><tr><th>Fecha</th><th>Folio</th><th>Cliente / proveedor</th><th>Liga</th><th>Método</th><th class="r">Total</th><th>Estado</th><th>Pagada</th><th></th></tr></thead><tbody>
    ${list.length ? list.map(x => `<tr class="cob-row" data-fid="${esc(x.id)}">
      <td>${fmtDate(x.fecha)}</td><td><div class="cname"><b class="mono">${esc(x.folio || '—')}</b><small>${x.tipo === 'recibida' ? 'Recibida' : 'Emitida'}${x.uuid ? ' · ' + esc(x.uuid.slice(0, 8)) : ''}</small></div></td>
      <td><div class="cname"><b>${esc(x.nombre || '—')}</b><small class="mono">${esc(x.rfc || '')}</small></div></td>
      <td>${linkTxt(x)}</td><td>${x.metodo ? `<span class="chip">${esc(x.metodo)}</span>` : '—'}</td>
      <td class="r money"><b>$${AGIS_money(x.total)}</b>${x.moneda === 'USD' ? ' <small>USD</small>' : ''}</td>
      <td><button class="fac-est" data-fquick="${esc(x.id)}" title="Cambiar estado">${facPill(x)}</button></td><td>${x.fechaPago ? fmtDate(x.fechaPago) : '—'}</td>
      <td class="act"><span class="icon-btn">${ICON.right}</span></td></tr>`).join('')
      : `<tr><td colspan="9"><div class="empty" style="padding:30px">${ICON.receipt}<b>Sin facturas en esta vista</b>Usa «Importar facturas» para subir los XML/PDF.</div></td></tr>`}
    </tbody></table></div></div>`;
  const s = el.querySelector('#fbSearch'); s.addEventListener('input', debounce(e => { FB.q = e.target.value; drawFacturas(); setTimeout(() => { const n = $('#fbSearch'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }); }, 250));
}
function facQuick(btn) {
  const f = Store.data.facturas.find(x => x.id === btn.dataset.fquick); if (!f) return;
  const set = (estado, fecha) => { f.estado = estado; f.fechaPago = estado === 'pagada' ? fecha || todayISO() : ''; f.modificado = new Date().toISOString(); Store.save('facturas'); drawFacturas(); };
  popMenu(btn, [
    { label: f.tipo === 'recibida' ? 'Marcar pagada hoy' : 'Marcar liquidada hoy', icon: 'check', run: () => set('pagada', todayISO()) },
    { label: 'Liquidada en otra fecha…', icon: 'edit', run: () => promptDialog('Fecha de pago', 'AAAA-MM-DD', todayISO()).then(v => { if (v && /^\d{4}-\d{2}-\d{2}$/.test(v)) set('pagada', v); else if (v) toast('Usa el formato AAAA-MM-DD', true); }) },
    { label: 'Pendiente', icon: 'reset', run: () => set('pendiente') },
    '-',
    { label: 'Cancelada', icon: 'x', run: () => set('cancelada') }
  ]);
}
/* Movimientos automáticos para Fiscal desde facturas liquidadas (sin duplicar los pagos de Cobranza ni capturas manuales) */
function facturaMovs() {
  const manual = new Set((Store.data.movimientos || []).flatMap(m => [String(m.folio || '').toUpperCase()]).filter(Boolean));
  const out = [];
  (Store.data.facturas || []).filter(f => f.estado !== 'cancelada').filter(f => {
    if (f.tipo === 'emitida' && f.presupuestoId) { const c = (Store.data.cobranza || {})[f.presupuestoId]; if (c && (c.pagos || []).length) return false; }
    return !(f.uuid && manual.has(f.uuid.toUpperCase())) && !(f.folio && manual.has(String(f.folio).toUpperCase()));
  }).forEach(f => {
    const base = { auto: true, autoFac: f.id, tipo: f.tipo === 'recibida' ? 'egreso' : 'ingreso', categoria: f.tipo === 'recibida' ? 'Factura de proveedor' : 'Factura cobrada', descripcion: `Factura ${f.folio || ''}`.trim() + (f.conceptos && f.conceptos[0] ? ' · ' + f.conceptos[0].slice(0, 60) : ''), contraparte: f.nombre, clienteId: f.clienteId, proyectoId: f.proyectoId, facturado: true, cuenta: catList('cuentas')[0], folio: f.uuid || f.folio, moneda: f.moneda || 'MXN' };
    const tot = +f.total || 0;
    if ((f.pagos || []).length) {
      f.pagos.forEach(p => { const sh = tot ? (+p.monto || 0) / tot : 0; out.push({ ...base, id: 'fac:' + f.id + ':' + p.id, fecha: p.fecha, categoria: base.categoria + ' · pago', total: +p.monto || 0, subtotal: r2((+f.subtotal || 0) * sh), iva: r2((+f.iva || 0) * sh), retIsr: f.tipo === 'emitida' ? r2((+f.retIsr || 0) * sh) : 0, retIva: r2((+f.retIva || 0) * sh), forma: p.forma || '' }); });
    } else if (f.estado === 'pagada' && f.fechaPago) {
      out.push({ ...base, id: 'fac:' + f.id, fecha: f.fechaPago, total: tot, subtotal: +f.subtotal || 0, iva: +f.iva || 0, retIsr: f.tipo === 'emitida' ? +f.retIsr || 0 : 0, retIva: +f.retIva || 0, forma: f.formaPago || '' });
    }
  });
  return out;
}

/* ================= REGISTRO DE PAGO (comprobante PDF / captura → monto, fecha, rastreo) ================= */
const facPaid = f => (f.pagos || []).length ? r2(f.pagos.reduce((a, p) => a + (+p.monto || 0), 0)) : f.estado === 'pagada' ? r2(f.total) : 0;
/* Estado de la factura según sus pagos registrados */
function facSync(f) {
  if (!(f.pagos || []).length || f.estado === 'cancelada') return;
  const pag = facPaid(f);
  if (pag >= r2(f.total) - 0.009) { f.estado = 'pagada'; f.fechaPago = f.pagos.map(p => p.fecha).sort().slice(-1)[0]; f.formaPago = f.pagos.slice(-1)[0].forma || f.formaPago; }
  else { f.estado = 'pendiente'; f.fechaPago = ''; }
}
/* Cuando un presupuesto queda pagado en Cobranza, sus facturas ligadas pasan a liquidadas */
function syncBudgetFacturas(bid) {
  const st = cobState(bid); if (!st) return false;
  let ch = false;
  (Store.data.facturas || []).filter(f => f.presupuestoId === bid && f.tipo === 'emitida' && f.estado !== 'cancelada' && !(f.pagos || []).length).forEach(f => {
    const est = st.estado === 'pagado' ? 'pagada' : 'pendiente';
    if (f.estado !== est) { f.estado = est; f.fechaPago = est === 'pagada' ? ((st.c.pagos || []).map(p => p.fecha).sort().slice(-1)[0] || todayISO()) : ''; ch = true; }
  });
  if (ch) Store.save('facturas');
  return ch;
}
/* Todos los pagos registrados (para detectar duplicados por clave de rastreo) */
function allPagos() {
  const out = [];
  Object.entries(Store.data.cobranza || {}).forEach(([bid, c]) => (c.pagos || []).forEach(p => out.push({ ...p, donde: (budgetById(bid) || {}).folio || 'presupuesto' })));
  (Store.data.facturas || []).forEach(f => (f.pagos || []).forEach(p => out.push({ ...p, donde: 'Factura ' + (f.folio || (f.uuid || '').slice(0, 8)) })));
  return out;
}
async function analyzeReceipt(file) {
  const r = await fetch('/api/import/receipt', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ filename: file.name || 'captura.png', data: await fileToB64(file) }) });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401) { sessionExpired(); throw new Error('Sesión expirada'); }
  if (!r.ok) throw new Error(d.error || 'No se pudo leer el comprobante');
  return d;
}
/* Paso 1: subir, arrastrar o pegar (Ctrl+V) el comprobante */
function pagoStart() {
  openModal({
    title: 'Registrar pago', size: 'narrow',
    body: `<div class="rp-drop" id="rpDrop" tabindex="0">${ICON.download.replace('width="20" height="20"', 'width="28" height="28"')}<b>Sube el comprobante de pago</b><small>PDF del banco o captura de pantalla (PNG / JPG)<br><span class="only-desk">Arrástralo aquí, haz clic, o pega la captura con <kbd>Ctrl</kbd>+<kbd>V</kbd></span><span class="only-touch">Toca aquí para elegirlo de tus archivos o fotos</span></small></div>
      <p class="meta-line" id="rpMsg" style="text-align:center;min-height:18px"></p>`,
    foot: `<button class="btn left" data-manual>Registrar sin comprobante</button><button class="btn" data-x>Cancelar</button>`,
    onMount(m, close) {
      const drop = m.querySelector('#rpDrop'), msg = m.querySelector('#rpMsg');
      let busy = false;
      const go = async file => {
        if (busy || !file) return;
        if (file.size > 10 * 1048576) return toast('El archivo no debe pasar de 10 MB', true);
        busy = true; drop.classList.add('busy'); msg.textContent = /pdf/i.test(file.type) ? 'Leyendo PDF…' : 'Leyendo captura (OCR)… puede tardar unos segundos';
        try { const r = await analyzeReceipt(file); close(); setTimeout(() => pagoReview(r), 200); }
        catch (e) { msg.textContent = ''; toast(e.message, true); }
        finally { busy = false; drop.classList.remove('busy'); }
      };
      const pick = () => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/*'; inp.onchange = () => go(inp.files[0]); inp.click(); };
      drop.onclick = pick; drop.onkeydown = e => { if (e.key === 'Enter') pick(); };
      drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over');
      drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); go(e.dataTransfer.files[0]); };
      const paste = e => { const it = [...(e.clipboardData || {}).items || []].find(x => x.kind === 'file'); if (it) { e.preventDefault(); const f = it.getAsFile(); go(new File([f], f.name && f.name !== 'image.png' ? f.name : `captura-${todayISO()}.png`, { type: f.type })); } };
      document.addEventListener('paste', paste);
      const obs = new MutationObserver(() => { if (!document.body.contains(m)) { document.removeEventListener('paste', paste); obs.disconnect(); } }); obs.observe(document.body, { childList: true, subtree: true });
      m.querySelector('[data-manual]').onclick = () => { close(); setTimeout(() => pagoReview({ monto: null, fecha: todayISO(), refs: [], fuente: 'manual' }), 200); };
      drop.focus();
    }
  });
}
/* Candidatos a ligar: cuentas de Cobranza abiertas, facturas emitidas pendientes, presupuestos sin Cobranza */
function pagoTargets() {
  const out = [], seen = new Set();
  cobAll().filter(st => !['pagado', 'cancelado'].includes(st.estado)).forEach(st => { seen.add(st.b.id); out.push({ key: 'b:' + st.b.id, g: 'Cuentas en Cobranza', l: `${st.b.folio || 'Sin folio'} · ${st.b.clienteNombre || ''}`, saldo: Math.max(0, st.saldo), total: st.total, clienteId: st.b.clienteId, proyectoId: st.b.proyectoId, folio: st.b.folio, metodo: st.c.metodo, nPagos: (st.c.pagos || []).length }); });
  (Store.data.facturas || []).filter(f => f.tipo === 'emitida' && f.estado === 'pendiente').forEach(f => {
    if (f.presupuestoId && seen.has(f.presupuestoId)) return;
    const saldo = Math.max(0, r2(f.total - facPaid(f)));
    out.push({ key: 'f:' + f.id, g: 'Facturas pendientes', l: `Factura ${f.folio || (f.uuid || '').slice(0, 8)} · ${f.nombre || ''}`, saldo, total: r2(f.total), clienteId: f.clienteId, proyectoId: f.proyectoId, folio: f.folio, uuid: f.uuid, metodo: f.metodo, presupuestoId: f.presupuestoId, nPagos: (f.pagos || []).length });
  });
  Store.data.presupuestos.filter(b => !cobMap()[b.id] && !seen.has(b.id)).forEach(b => out.push({ key: 'b:' + b.id, g: 'Presupuestos (aún no en Cobranza)', l: `${b.folio || 'Sin folio'} · ${b.clienteNombre || ''}`, saldo: r2(b.total), total: r2(b.total), clienteId: b.clienteId, proyectoId: b.proyectoId, folio: b.folio, nPagos: 0, nuevo: true }));
  return out;
}
const STOPW = new Set(['sa', 'de', 'cv', 'rl', 'sc', 'sapi', 'sas', 'del', 'la', 'las', 'los', 'y', 'ac', 'srl']);
const nameTokens = s => normKey(s).split(' ').filter(t => t.length > 1 && !STOPW.has(t));
function clientByName(nombre) {
  const tk = nameTokens(nombre); if (tk.length < 2) return null;
  let best = null;
  Store.data.clientes.forEach(c => { const ct = new Set([...nameTokens(c.nombre), ...nameTokens(c.razonSocial)]); const hit = tk.filter(t => ct.has(t)).length, sc = hit / Math.min(tk.length, Math.max(1, ct.size)); if (hit >= 2 && sc >= 0.6 && (!best || sc > best.sc)) best = { c, sc }; });
  return best && best.c;
}
function scoreTarget(t, r, cli) {
  let sc = 0; const why = [];
  const refs = (r.refs || []).map(x => String(x).toUpperCase());
  const pj = t.proyectoId && projById(t.proyectoId);
  if (t.folio && refs.some(x => normFolio(x) === normFolio(t.folio))) { sc += 100; why.push('folio en el concepto'); }
  if (pj && refs.includes(String(pj.codigo).toUpperCase())) { sc += 80; why.push('código de proyecto'); }
  if (t.folio && refs.includes('FAC:' + String(t.folio).toUpperCase().replace(/^[A-Z]+-?/, m => m.replace('-', '')))) { sc += 90; why.push('folio de factura'); }
  if (cli && t.clienteId === cli.id) { sc += 40; why.push('cliente'); }
  if (r.monto) { if (Math.abs(t.saldo - r.monto) < 1) { sc += 50; why.push('monto = saldo'); } else if (Math.abs(t.total - r.monto) < 1) { sc += 30; why.push('monto = total'); } else if (r.monto < t.saldo) sc += 5; }
  if (t.nuevo && sc < 100) sc -= 20;
  return { sc, why };
}
/* Paso 2: revisar datos leídos y ligar */
function pagoReview(r) {
  const cli = clientByName(r.ordenante) || null;
  const T = pagoTargets().map(t => ({ ...t, ...scoreTarget(t, r, cli) })).sort((a, b) => b.sc - a.sc);
  const best = T[0] && T[0].sc >= 40 ? T[0] : null;
  const dup = r.rastreo && allPagos().find(p => p.rastreo && p.rastreo.toUpperCase() === r.rastreo.toUpperCase());
  const groups = [...new Set(T.map(t => t.g))];
  const fp = catList('formasPago'), defForma = fp.find(x => /transfer/i.test(x)) || fp[0] || 'Transferencia';
  const leido = [['Ordenante', r.ordenante], ['Banco', r.banco], ['Beneficiario', r.beneficiario], ['Cuenta destino', r.cuentaDestino], ['Folio de operación', r.folioOp]].filter(x => x[1]);
  openModal({
    title: 'Registrar pago', size: 'wide',
    body: `${r.docId ? `<div class="imp-head">${ICON.receipt}<div><b>${esc(r.archivo || 'Comprobante')}</b><small>${r.fuente === 'ocr' ? 'Leído de la captura (OCR): revisa monto y fecha' : 'Leído del PDF'}${r.concepto ? ' · ' + esc(r.concepto) : ''}</small></div><b class="imp-tot">${r.monto != null ? '$' + AGIS_money(r.monto) : '—'}</b></div>` : ''}
      ${dup ? `<p class="imp-warn">${ICON.lock}Esta clave de rastreo ya está registrada (${esc(dup.donde)} · $${AGIS_money(dup.monto)} · ${fmtDate(dup.fecha)}). Probablemente es un pago duplicado.</p>` : ''}
      ${leido.length ? `<div class="rp-leido">${leido.map(([k, v]) => `<span><small>${k}</small><b>${esc(v)}</b></span>`).join('')}</div>` : ''}
      <div class="sec-h" style="margin-top:14px"><span class="n">01</span><h2>Datos del pago</h2></div>
      <div class="grid3">
        <div class="field"><label>Fecha <span class="req">*</span></label><input class="input" type="date" id="rpF" value="${esc(r.fecha || todayISO())}"></div>
        <div class="field"><label>Monto <span class="req">*</span></label><input class="input" type="number" min="0" step="0.01" inputmode="decimal" id="rpM" value="${r.monto != null ? r.monto : ''}" placeholder="0.00"></div>
        <div class="field"><label>Forma de pago</label><select class="input" id="rpFo">${fp.map(x => `<option ${x === defForma ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
        <div class="field"><label>Clave de rastreo</label><input class="input mono" id="rpR" value="${esc(r.rastreo || '')}" maxlength="40"></div>
        <div class="field"><label>Referencia / folio</label><input class="input" id="rpRef" value="${esc(r.referencia || r.folioOp || '')}" maxlength="60"></div>
        <div class="field"><label>Nota</label><input class="input" id="rpN" value="${esc([r.concepto, r.ordenante && 'Ordenante: ' + r.ordenante].filter(Boolean).join(' · ').slice(0, 160))}" maxlength="160"></div>
      </div>
      <div class="sec-h" style="margin-top:6px"><span class="n">02</span><h2>¿A qué corresponde?</h2>${best ? `<span class="imp-ok">✓ Sugerido por ${esc(best.why.join(', '))}</span>` : T.length ? '<span class="chip warn">Elige la cuenta o factura</span>' : ''}</div>
      ${T.length ? `<div class="field"><select class="input" id="rpT"><option value="">Elegir…</option>${groups.map(g => `<optgroup label="${esc(g)}">${T.filter(t => t.g === g).map(t => `<option value="${esc(t.key)}" ${best && best.key === t.key ? 'selected' : ''}>${esc(t.l)} · saldo $${AGIS_money(t.saldo)}</option>`).join('')}</optgroup>`).join('')}</select></div>
      <div id="rpInfo"></div>` : '<p class="meta-line">No hay cuentas ni facturas pendientes. Agrega un presupuesto a Cobranza o importa la factura primero.</p>'}`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save ${T.length ? '' : 'disabled'}>${ICON.save}Guardar pago</button>`,
    onMount(m, close) {
      const $m = q => m.querySelector(q), tsel = $m('#rpT');
      const info = () => {
        if (!tsel) return;
        const t = T.find(x => x.key === tsel.value), box = $m('#rpInfo'), monto = r2(parseFloat($m('#rpM').value) || 0);
        if (!t) { box.innerHTML = ''; return; }
        const queda = r2(t.saldo - monto), ppd = t.metodo === 'PPD';
        box.innerHTML = `<div class="rp-info"><div><small>Saldo actual</small><b>$${AGIS_money(t.saldo)}</b></div><div><small>Este pago</small><b>$${AGIS_money(monto)}</b></div><div><small>Queda</small><b class="${queda < -0.009 ? 'neg' : ''}">$${AGIS_money(queda)}</b></div><div><small>Resultado</small>${queda <= 0.009 ? cobPill('pagado') : cobPill(monto > 0 ? 'parcial' : 'pendiente')}</div></div>
          ${t.nuevo ? '<p class="meta-line">Este presupuesto se agregará a Cobranza con este pago.</p>' : ''}${t.presupuestoId ? '<p class="meta-line">La factura está ligada a un presupuesto: el pago se registra en su cuenta de Cobranza y la factura se actualiza sola.</p>' : ''}
          ${ppd ? '<p class="imp-warn">' + ICON.lock + 'Factura PPD: este pago requiere complemento de pago (REP). Quedará como «REP pendiente» hasta la Fase 3 (PAC).</p>' : ''}${queda < -0.009 ? '<p class="imp-warn">' + ICON.lock + 'El pago es mayor al saldo.</p>' : ''}`;
      };
      info(); if (tsel) tsel.onchange = info; $m('#rpM').oninput = info;
      $m('[data-save]').onclick = async () => {
        const monto = r2(parseFloat($m('#rpM').value)), fecha = $m('#rpF').value, t = T.find(x => x.key === (tsel && tsel.value));
        if (!fecha) { $m('#rpF').classList.add('invalid'); return; }
        if (!(monto > 0)) { $m('#rpM').classList.add('invalid'); $m('#rpM').focus(); return; }
        if (!t) { tsel.classList.add('invalid'); tsel.focus(); return toast('Elige a qué corresponde el pago', true); }
        const rastreo = $m('#rpR').value.trim().toUpperCase();
        const d2 = rastreo && allPagos().find(p => p.rastreo && p.rastreo.toUpperCase() === rastreo);
        if (d2 && !await confirmDialog('Pago duplicado', `La clave de rastreo ya está registrada en <b>${esc(d2.donde)}</b> ($${AGIS_money(d2.monto)}, ${fmtDate(d2.fecha)}). ¿Registrarlo de todos modos?`, 'Registrar', false)) return;
        if (monto > t.saldo + 0.009 && !await confirmDialog('Monto mayor al saldo', `El pago ($${AGIS_money(monto)}) es mayor al saldo ($${AGIS_money(t.saldo)}). ¿Registrarlo de todos modos?`, 'Registrar', false)) return;
        const rec = { id: uid(), fecha, monto, forma: $m('#rpFo').value, ref: $m('#rpRef').value.trim(), rastreo, nota: $m('#rpN').value.trim(), docId: r.docId || '', docNombre: r.archivo || '', ordenante: r.ordenante || '', banco: r.banco || '', rep: false, by: ME.username, at: new Date().toISOString() };
        let bid = t.key.startsWith('b:') ? t.key.slice(2) : t.presupuestoId || '';
        if (bid) {
          const c = cobMap()[bid] || addToCobranza(bid); if (!c) return;
          if (t.metodo && !c.pagos.length && cobMap()[bid].metodo !== t.metodo && t.key.startsWith('f:')) c.metodo = t.metodo;
          const st = cobState(bid), saldo = st ? st.saldo : monto;
          rec.tipo = monto >= saldo - 0.009 ? 'liquidacion' : (c.pagos || []).length ? 'pago' : 'anticipo';
          (c.pagos = c.pagos || []).push(rec); Store.save('cobranza'); syncBudgetFacturas(bid); cobBadge();
        } else {
          const f = Store.data.facturas.find(x => x.id === t.key.slice(2)); if (!f) return;
          rec.tipo = monto >= r2(f.total - facPaid(f)) - 0.009 ? 'liquidacion' : 'pago';
          (f.pagos = f.pagos || []).push(rec); facSync(f); f.modificado = rec.at; Store.save('facturas');
        }
        close(); toast(`Pago de $${AGIS_money(monto)} registrado`);
        if (current === 'cobranza') { if (FB.view === 'facturas') drawFacturas(); else drawCobranza(); }
      };
    }
  });
}
/* Pagos de una factura (detalle) */
function facPagosHTML(f) {
  if (!(f.pagos || []).length) return '';
  const pag = facPaid(f);
  return `<div class="sec-h" style="margin-top:14px"><h2>Pagos registrados</h2><span class="meta-line">$${AGIS_money(pag)} de $${AGIS_money(f.total)}</span></div>
    <div class="cob-pagos">${f.pagos.slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))).map(p => `<div class="cob-pago"><span class="cob-pi">${ICON.cash.replace('width="20" height="20"', 'width="16" height="16"')}</span>
      <span class="cob-pt"><b>$${AGIS_money(p.monto)} · ${esc(TIPOS_PAGO[p.tipo] || 'Pago')}</b><small>${fmtDate(p.fecha)} · ${esc(p.forma || '')}${p.rastreo ? ' · Rastreo ' + esc(p.rastreo) : ''}${p.ref ? ' · Ref. ' + esc(p.ref) : ''}</small></span>
      ${f.metodo === 'PPD' ? `<span class="chip ${p.rep ? 'ok' : 'warn'}">${p.rep ? 'REP emitido' : 'REP pendiente'}</span>` : ''}
      ${p.docId ? `<a class="icon-btn" href="/api/docs/${esc(p.docId)}" title="Comprobante">${ICON.download}</a>` : ''}<button type="button" class="icon-btn danger" data-fpdel="${esc(p.id)}" title="Eliminar pago">${ICON.trash}</button></div>`).join('')}</div>`;
}

/* ---- Importar presupuestos anteriores (PDF de Google Sheets, Excel o del propio Gestor) ---- */
function importBudgetPick() {
  guardBudget(() => {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.pdf,application/pdf';
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      if (f.size > 10 * 1048576) return toast('El archivo no debe pasar de 10 MB', true);
      toast('Leyendo ' + f.name + '…');
      try { budgetImportReview(await analyzeFile(f)); } catch (e) { toast(e.message, true); }
    };
    inp.click();
  });
}
function budgetImportReview(r) {
  const c = r.cliente, d = r.doc, parts = r.partidas || [];
  const clientes = [...Store.data.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre));
  const sumParts = r2(parts.reduce((a, p) => a + r2((+p.cantidad || 0) * (+p.precio || 0)), 0));
  const cuadra = d.subtotal == null || Math.abs(sumParts - d.subtotal) < 1;
  const dupe = d.folio && Store.data.presupuestos.find(b => normFolio(b.folio) === normFolio(d.folio) && String(b.folio).toUpperCase() === String(d.folio).toUpperCase());
  const money = n => n == null ? '—' : '$' + AGIS_money(n);
  openModal({
    title: 'Importar presupuesto anterior', size: 'wide',
    body: `<div class="imp-head">${ICON.pdf}<div><b>${esc(d.folio || 'Sin folio detectado')}</b><small>${esc(r.archivo)} · ${d.fecha ? fmtDate(d.fecha) : 'sin fecha'}${r.proyecto.nombre ? ' · ' + esc(r.proyecto.nombre) : ''}</small></div><b class="imp-tot">${money(d.total)} ${esc(d.moneda || 'MXN')}</b></div>
      ${dupe ? `<p class="imp-warn">${ICON.lock}Ya existe un presupuesto guardado con el folio ${esc(dupe.folio)}. Si continúas se guardará como otro registro.</p>` : ''}
      <div class="sec-h" style="margin-top:14px"><span class="n">01</span><h2>Cliente</h2>${r.match ? `<span class="imp-ok">✓ Coincide con ${esc(r.match.nombre)} por ${esc(r.match.por)}</span>` : ''}</div>
      <div class="seg imp-seg" id="biMode"><button type="button" data-bm="exist">Cliente existente</button><button type="button" data-bm="new">Crear cliente nuevo</button></div>
      <div id="biExist" class="field"><select class="input" id="biCli"><option value="">Seleccionar…</option>${clientes.map(k => `<option value="${esc(k.id)}" ${r.match && r.match.id === k.id ? 'selected' : ''}>${esc(clientLabel(k))}</option>`).join('')}</select></div>
      <div id="biNew" class="grid2">
        <div class="field"><label>Nombre del cliente</label><input class="input ${c.nombre ? '' : 'imp-miss'}" id="biNom" value="${esc(c.nombre || c.razonSocial || '')}" placeholder="Falta · escribe el nombre"></div>
        <div class="field"><label>RFC</label><input class="input mono ${c.rfc ? '' : 'imp-miss'}" id="biRfc" value="${esc(c.rfc || '')}" maxlength="13" placeholder="Opcional · llenar después"></div>
      </div>
      <div class="sec-h" style="margin-top:16px"><span class="n">02</span><h2>Conceptos detectados (${parts.length})</h2>${parts.length ? (cuadra ? '<span class="imp-ok">✓ Cuadra con el subtotal del PDF</span>' : `<span class="chip warn">Suman ${money(sumParts)} vs subtotal ${money(d.subtotal)}: revisa en el formulario</span>`) : ''}</div>
      ${parts.length ? `<div class="bi-parts">${parts.map((p, i) => `<div><span class="mono">${String(i + 1).padStart(3, '0')}</span><span>${esc(p.descripcion || '(sin descripción)')}</span><small>${esc(p.unidad || '')} ${AGIS_money(p.cantidad)} × ${AGIS_money(p.precio)}</small><b>${money(r2(p.cantidad * p.precio))}</b></div>`).join('')}</div>`
        : '<p class="imp-warn">' + ICON.lock + 'No se detectó la tabla de conceptos; se agregará un concepto por el subtotal para que lo detalles en el formulario.</p>'}
      <div class="imp-sum"><div><small>Subtotal</small><b>${money(d.subtotal)}</b></div><div><small>IVA</small><b>${money(d.iva)}</b></div><div><small>Ret. ISR</small><b>${d.retIsr ? money(d.retIsr) : '—'}</b></div><div><small>Total</small><b>${money(d.total)}</b></div></div>
      <p class="meta-line">Se llenará el formulario de Presupuesto en modo <b>precio directo</b> para que lo revises; nada se guarda hasta que presiones <b>Guardar</b>. El PDF original queda ligado al presupuesto.</p>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-go>${ICON.edit}Llenar formulario</button>`,
    onMount(m, close) {
      let mode = r.match ? 'exist' : 'new';
      const setMode = k => { mode = k; $$('#biMode button', m).forEach(b => b.classList.toggle('on', b.dataset.bm === k)); m.querySelector('#biExist').hidden = k !== 'exist'; m.querySelector('#biNew').hidden = k !== 'new'; };
      setMode(mode);
      m.querySelector('#biMode').onclick = e => { const b = e.target.closest('[data-bm]'); if (b) setMode(b.dataset.bm); };
      m.querySelector('[data-go]').onclick = () => {
        let cli;
        if (mode === 'exist') {
          cli = Store.data.clientes.find(k => k.id === m.querySelector('#biCli').value);
          if (!cli) { m.querySelector('#biCli').classList.add('invalid'); return toast('Elige el cliente o cambia a «Crear cliente nuevo»', true); }
        } else {
          const nom = m.querySelector('#biNom').value.trim(), rfc = m.querySelector('#biRfc').value.trim().toUpperCase();
          if (!nom) { m.querySelector('#biNom').classList.add('invalid'); return; }
          if (rfc && !RFC_RE.test(rfc)) { m.querySelector('#biRfc').classList.add('invalid'); return toast('RFC con formato inválido; corrígelo o déjalo vacío', true); }
          const dup = rfc && !RFC_GENERICOS.includes(rfc) && Store.data.clientes.find(k => (k.rfc || '') === rfc);
          if (dup) { setMode('exist'); m.querySelector('#biCli').value = dup.id; return toast(`El RFC ya es de ${dup.nombre}; se seleccionó ese cliente`, true); }
          const now = new Date().toISOString(), falt = CLI_FIELDS.filter(x => x.k !== 'nombre' && !(x.k === 'rfc' && rfc)).map(x => x.l);
          cli = { id: nextClientId(), creado: now, modificado: now, nombre: nom, rfc, razonSocial: '', regimen: '', cp: '', email: c.email || '', telefono: c.telefono || '', notas: `⚠ Por completar (importación de ${r.archivo}): ${falt.join(', ')}.`, porCompletar: true, pendientes: falt, demo: false };
          Store.data.clientes.unshift(cli); Store.save('clientes');
        }
        const lines = parts.length ? parts : [{ descripcion: r.proyecto.nombre || 'Concepto importado (detallar)', unidad: 'SERVICIO', cantidad: 1, precio: d.subtotal || d.total || 0 }];
        const rev = (/rev\.?\s?(\d+)$/i.exec(d.folio || '') || [])[1];
        const fecha = d.fecha || todayISO();
        PB = {
          ...newBudget(), folio: d.folio || '', rev: rev ? +rev : 0, fecha, vigenciaHasta: d.vigencia || addDaysISO(fecha, VIGENCIA_DIAS),
          clienteId: cli.id, clienteNombre: cli.nombre, clienteRfc: cli.rfc || '', obra: r.proyecto.nombre || '', lugar: r.proyecto.direccion || newBudget().lugar,
          moneda: d.moneda === 'USD' ? 'USD' : 'MXN', iva: d.subtotal && d.iva != null ? Math.round(d.iva / d.subtotal * 100) : 16, personaMoral: !!(d.retIsr && d.retIsr > 0) || (cli.rfc || '').length === 12,
          partidas: lines.map(p => ({ id: uid(), seccion: catList('secciones')[0], concepto: p.descripcion || 'Concepto', unidad: (p.unidad || 'PZA').toUpperCase(), cantidad: +p.cantidad || 1, nota: '', foto: null, costo: '', manoObra: 0, indirectos: 0, margen: 0, modo: 'directo', precio: r2(+p.precio || 0) })),
          observaciones: (r.notas || []).length ? r.notas : NOTAS_DEFAULT(d.moneda === 'USD' ? 'USD' : 'MXN'),
          docOrigen: { id: r.docId, nombre: r.archivo }, importado: true, savedId: null
        };
        budgetSnap = ''; saveBudgetDraft(); close();
        if (current !== 'presupuesto') go('presupuesto', { keepBudget: true }); else renderPresupuesto($('#stage'));
        toast('Formulario lleno: revisa los datos y presiona Guardar');
      };
    }
  });
}

/* ================= INVENTARIO de insumos ================= */
/* Store.data.inventario = { items: [{ id, tipo, nombre, marca, material, color, unidad, minimo, costoUnit, archivado, notas, creado,
     movs: [{ id, fecha, tipo: entrada|salida|ajuste, cantidad, costoTotal, costoUnit, motivo, proyectoId, proveedor, nota, movId, by, at }] }] }
   Existencia = entradas − salidas ± ajustes − consumo de los trabajos de Control Producción (campo «Material» del trabajo) */
const INV_TIPOS = {
  filamento: { l: 'Filamento', u: 'g', ico: '🧵' }, resina: { l: 'Resina', u: 'ml', ico: '🧪' }, promocional: { l: 'Artículos promocionales', u: 'pza', ico: '🎁' },
  consumible: { l: 'Otros consumibles', u: 'pza', ico: '🧰' }, empaque: { l: 'Empaques', u: 'pza', ico: '📦' }
};
const INV_UNITS = ['g', 'kg', 'ml', 'l', 'pza', 'm', 'hoja', 'rollo'];
const INV = { tab: 'todos', q: '', usage: null, usageAt: 0 };
const invData = () => (Store.data.inventario = Store.data.inventario || { items: [] });
const invItems = () => (invData().items = invData().items || []);
const invById = id => invItems().find(x => x.id === id);
/* Uso de máquinas y material desde Control Producción (se pide al servidor y se guarda 60 s) */
async function loadUsage(force) {
  if (!force && INV.usage && Date.now() - INV.usageAt < 60000) return INV.usage;
  try { const r = await fetch('/api/prod/usage', { credentials: 'same-origin' }); if (r.ok) { INV.usage = await r.json(); INV.usageAt = Date.now(); } } catch (e) {}
  return INV.usage || { printers: [], jobs: [] };
}
const usageJobs = () => (INV.usage && INV.usage.jobs) || [];
const startedJobs = () => { const now = Date.now(); return usageJobs().filter(j => Date.parse(j.inicio) <= now); };
/* Consumo de un trabajo: proporcional a lo que ya avanzó (completo al terminar) */
function jobFrac(j) { const s = Date.parse(j.inicio), e = Date.parse(j.fin), n = Date.now(); if (n >= e) return 1; if (n <= s) return 0; return (n - s) / Math.max(1, e - s); }
function jobConsumo(j) { return j.material && j.material.id ? r2((+j.material.cant || 0) * jobFrac(j)) : 0; }
function invStock(it) {
  let st = 0;
  (it.movs || []).forEach(m => { st += m.tipo === 'entrada' ? +m.cantidad || 0 : m.tipo === 'salida' ? -(+m.cantidad || 0) : +m.cantidad || 0; });
  startedJobs().forEach(j => { if (j.material && j.material.id === it.id) st -= jobConsumo(j); });
  return r2(st);
}
const invEstado = it => { const st = invStock(it); return st <= 0 ? 'agotado' : it.minimo && st <= +it.minimo ? 'bajo' : 'ok'; };
const INV_EST = { ok: { l: 'Suficiente', c: '#15803d', bg: '#ecfdf3' }, bajo: { l: 'Bajo mínimo', c: '#b45309', bg: '#fff4e5' }, agotado: { l: 'Agotado', c: '#be1e1e', bg: '#fef1f1' } };
const invPill = e => `<span class="cob-pill" style="--cc:${INV_EST[e].c};--cb:${INV_EST[e].bg}">${INV_EST[e].l}</span>`;
const fmtQty = (n, u) => { n = r2(n); const s = (Math.abs(n) >= 100 ? Math.round(n) : n).toLocaleString('es-MX', { maximumFractionDigits: 2 }); const extra = u === 'g' && Math.abs(n) >= 1000 ? ` (${(n / 1000).toLocaleString('es-MX', { maximumFractionDigits: 2 })} kg)` : u === 'ml' && Math.abs(n) >= 1000 ? ` (${(n / 1000).toLocaleString('es-MX', { maximumFractionDigits: 2 })} l)` : ''; return `${s} ${u}${extra}`; };
const invLabel = it => [it.nombre, it.color].filter(Boolean).join(' · ');
function invLow() { return invItems().filter(it => !it.archivado && it.minimo && invEstado(it) !== 'ok'); }
function invBadge() {
  const el = $('.sb-item[data-mod=inventario]'); if (!el) return;
  const n = can('inventario') ? invLow().length : 0;
  let bd = el.querySelector('.sb-badge');
  if (!n) { if (bd) bd.remove(); return; }
  if (!bd) { bd = document.createElement('span'); bd.className = 'sb-badge'; el.appendChild(bd); }
  bd.textContent = n; bd.title = `${n} insumo${n > 1 ? 's' : ''} bajo mínimo o agotado${n > 1 ? 's' : ''}`;
}
/* Proyectos ↔ trabajos: el programador guarda el nombre del proyecto */
const projJobs = p => { const k = normKey(p.nombre); return usageJobs().filter(j => j.proyecto && normKey(j.proyecto) === k); };

function renderInventario(stage) {
  stage.innerHTML = `
  <section class="panel" id="inventario">
    <div class="view-head">
      <div><h1>Inventario</h1><p>Filamento, resina, artículos promocionales, consumibles y empaques. El consumo de los trabajos de Control Producción se descuenta solo.</p></div>
      <div class="actions" id="iActs"></div>
    </div>
    <div class="kpis cob-kpis" id="iKpis"></div>
    <div class="tabs" id="iTabs"></div>
    <div class="toolbar"><div class="search">${ICON.search}<input class="input" id="iSearch" placeholder="Buscar insumo, material, color, marca…" value="${esc(INV.q)}"></div></div>
    <div class="table-wrap"><div class="table-scroll"><table class="dt inv-dt"><thead><tr><th>Insumo</th><th>Tipo</th><th class="r">Existencia</th><th class="r">Mínimo</th><th class="r">Costo unit.</th><th class="r">Valor</th><th>Estado</th><th></th></tr></thead><tbody id="iBody"></tbody></table></div></div>
  </section>`;
  const root = $('#inventario');
  $('#iSearch').addEventListener('input', debounce(e => { INV.q = e.target.value; drawInventario(); }, 160));
  root.addEventListener('click', e => {
    const t = e.target.closest('[data-itab]'); if (t) { INV.tab = t.dataset.itab; drawInventario(); return; }
    const ib = e.target.closest('[data-iin]'); if (ib) { e.stopPropagation(); return invEntrada(ib.dataset.iin); }
    const io = e.target.closest('[data-iout]'); if (io) { e.stopPropagation(); return invSalida(io.dataset.iout); }
    const r = e.target.closest('[data-iid]'); if (r) return invDetail(r.dataset.iid);
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'inew') return invForm();
    if (a === 'ibuy') return invEntrada();
    if (a === 'iexport') return invExport();
    if (a === 'mqnew') return machForm();
    if (a === 'mqkwh') return kwhDialog();
    const mq = e.target.closest('[data-mq]'); if (mq) return machForm(mq.dataset.mq);
  });
  drawInventario();
  Promise.all([loadUsage(true), loadProdCfg()]).then(() => { if (current === 'inventario') drawInventario(); invBadge(); });
}
function drawInventario() {
  if (!$('#inventario')) return;
  const all = invItems().filter(it => !it.archivado);
  const ym = todayISO().slice(0, 7);
  const valor = all.reduce((a, it) => a + Math.max(0, invStock(it)) * (+it.costoUnit || 0), 0);
  const low = invLow();
  let cons = 0;
  all.forEach(it => (it.movs || []).filter(m => m.tipo === 'salida' && String(m.fecha).startsWith(ym)).forEach(m => { cons += (+m.cantidad || 0) * (+m.costoUnit || +it.costoUnit || 0); }));
  startedJobs().filter(j => j.material && String(j.inicio).slice(0, 7) === ym).forEach(j => { const it = invById(j.material.id); if (it) cons += jobConsumo(j) * (+it.costoUnit || 0); });
  $('#iKpis').innerHTML = `
    <div class="kpi"><small>Valor del inventario</small><b>$${AGIS_money(valor)}</b><span>${all.length} insumo${all.length === 1 ? '' : 's'} activos</span></div>
    <div class="kpi ${low.length ? 'warn' : ''}"><small>Bajo mínimo / agotados</small><b>${low.length}</b><span>${low.length ? esc(low.slice(0, 2).map(invLabel).join(', ')) + (low.length > 2 ? '…' : '') : 'todo en orden'}</span></div>
    <div class="kpi"><small>Consumo del mes</small><b>$${AGIS_money(cons)}</b><span>trabajos + salidas manuales</span></div>
    <div class="kpi"><small>Trabajos con material</small><b>${startedJobs().filter(j => j.material).length}</b><span>registrados en Control Producción</span></div>`;
  const tabs = [{ k: 'todos', l: 'Todos', f: () => true }, ...Object.entries(INV_TIPOS).map(([k, v]) => ({ k, l: v.l, f: it => it.tipo === k })), { k: 'bajo', l: 'Bajo mínimo', f: it => it.minimo && invEstado(it) !== 'ok' }, { k: 'arch', l: 'Archivados', f: () => true, arch: true }];
  const tab = INV.tab === 'maquinas' ? { k: 'maquinas' } : tabs.find(t => t.k === INV.tab) || tabs[0];
  $('#iTabs').innerHTML = `<button class="tab ${tab.k === 'maquinas' ? 'on' : ''}" data-itab="maquinas">${ICON.printer.replace('width="20" height="20"', 'width="15" height="15"')} Máquinas <span class="badge">${pad(machList().length)}</span></button><span class="tab-sep"></span>` + tabs.map(t => `<button class="tab ${t.k === tab.k ? 'on' : ''}" data-itab="${t.k}">${t.l} <span class="badge">${pad(invItems().filter(it => (t.arch ? it.archivado : !it.archivado) && t.f(it)).length)}</span></button>`).join('');
  $('#iActs').innerHTML = tab.k === 'maquinas'
    ? `<button class="btn" data-act="mqkwh" title="Precio de la luz para la tarifa sugerida">⚡ $${kwhPrecio()}/kWh</button>${can('produccion') ? `<button class="btn primary" data-act="mqnew">${ICON.plus}Nueva máquina</button>` : ''}`
    : `<button class="btn" data-act="iexport">${ICON.download}CSV</button><button class="btn" data-act="inew">${ICON.plus}Nuevo insumo</button><button class="btn primary" data-act="ibuy">${ICON.download}Registrar compra</button>`;
  $('#iSearch').placeholder = tab.k === 'maquinas' ? 'Buscar máquina, marca, modelo, serie…' : 'Buscar insumo, material, color, marca…';
  if (tab.k === 'maquinas') return drawMaquinas();
  $('#iBody').closest('table').querySelector('thead').innerHTML = '<tr><th>Insumo</th><th>Tipo</th><th class="r">Existencia</th><th class="r">Mínimo</th><th class="r">Costo unit.</th><th class="r">Valor</th><th>Estado</th><th></th></tr>';
  const q = normKey(INV.q);
  const list = invItems().filter(it => (tab.arch ? it.archivado : !it.archivado) && tab.f(it)).filter(it => !q || normKey([it.nombre, it.marca, it.material, it.color, it.notas].join(' ')).includes(q)).sort((a, b) => (a.tipo + a.nombre).localeCompare(b.tipo + b.nombre));
  $('#iBody').innerHTML = list.length ? list.map(it => {
    const st = invStock(it), e = invEstado(it), pct = it.minimo ? Math.min(100, Math.max(0, st / (it.minimo * 3) * 100)) : null;
    return `<tr class="cob-row" data-iid="${esc(it.id)}">
      <td><div class="cname"><b>${esc(invLabel(it))}</b><small>${esc([it.marca, it.material].filter(Boolean).join(' · ') || '—')}</small></div></td>
      <td><span class="chip">${INV_TIPOS[it.tipo] ? INV_TIPOS[it.tipo].l : esc(it.tipo)}</span></td>
      <td class="r"><b class="mono">${fmtQty(st, it.unidad)}</b>${pct != null ? `<div class="inv-bar"><i style="width:${pct}%;background:${INV_EST[e].c}"></i></div>` : ''}</td>
      <td class="r">${it.minimo ? fmtQty(it.minimo, it.unidad) : '—'}</td>
      <td class="r">${it.costoUnit ? '$' + AGIS_money(it.costoUnit) + '<small>/' + esc(it.unidad) + '</small>' : '—'}</td>
      <td class="r money">$${AGIS_money(Math.max(0, st) * (+it.costoUnit || 0))}</td>
      <td>${invPill(e)}</td>
      <td class="r nowrap"><button class="btn sm ghost" data-iin="${esc(it.id)}" title="Registrar compra / entrada">+ Entrada</button><button class="btn sm ghost" data-iout="${esc(it.id)}" title="Consumo, merma o ajuste">− Salida</button></td></tr>`;
  }).join('') : `<tr><td colspan="8"><div class="empty" style="padding:30px">${ICON.box}<b>${invItems().length ? 'Sin insumos en esta vista' : 'Aún no hay insumos'}</b>${invItems().length ? '' : 'Da de alta tus filamentos, resinas, artículos y empaques con «Nuevo insumo».'}</div></td></tr>`;
  invBadge();
}
function invForm(id, onDone) {
  const ex = id && invById(id);
  const it = ex ? { ...ex } : { tipo: INV.tab in INV_TIPOS ? INV.tab : 'filamento', nombre: '', marca: '', material: '', color: '', unidad: '', minimo: '', costoUnit: '', notas: '' };
  if (!it.unidad) it.unidad = INV_TIPOS[it.tipo].u;
  openModal({
    title: ex ? 'Editar insumo' : 'Nuevo insumo',
    body: `<div class="grid2">
      <div class="field"><label>Tipo</label><select class="input" name="tipo">${Object.entries(INV_TIPOS).map(([k, v]) => `<option value="${k}" ${it.tipo === k ? 'selected' : ''}>${v.l}</option>`).join('')}</select></div>
      <div class="field"><label>Nombre <span class="req">*</span></label><input class="input" name="nombre" value="${esc(it.nombre)}" maxlength="80" placeholder="Ej. PLA Silk, Resina estándar, Termo 600 ml"></div>
      <div class="field"><label>Material / modelo</label><input class="input" name="material" value="${esc(it.material || '')}" maxlength="60" placeholder="PLA, PETG, ABS, acero…"></div>
      <div class="field"><label>Color</label><input class="input" name="color" value="${esc(it.color || '')}" maxlength="40"></div>
      <div class="field"><label>Marca / proveedor</label><input class="input" name="marca" value="${esc(it.marca || '')}" maxlength="60"></div>
      <div class="field"><label>Unidad de control</label><select class="input" name="unidad">${INV_UNITS.map(u => `<option ${it.unidad === u ? 'selected' : ''}>${u}</option>`).join('')}</select><small class="meta-line">Filamento en g, resina en ml, artículos en pza.</small></div>
      <div class="field"><label>Existencia mínima</label><input class="input" name="minimo" type="number" min="0" step="any" value="${esc(it.minimo)}" placeholder="Avisar cuando quede esto"></div>
      <div class="field"><label>Costo por unidad</label><input class="input" name="costoUnit" type="number" min="0" step="any" value="${esc(it.costoUnit)}" placeholder="Se calcula con las compras"><small class="meta-line">Ej. rollo de 1,000 g a $350 → 0.35 por g.</small></div>
      ${ex ? '' : `<div class="field"><label>Existencia inicial</label><input class="input" name="inicial" type="number" min="0" step="any" placeholder="0"></div>`}
      <div class="field ${ex ? 'span2' : ''}"><label>Notas</label><input class="input" name="notas" value="${esc(it.notas || '')}" maxlength="200"></div>
    </div>`,
    foot: `${ex ? `<button class="btn left" data-arch>${ex.archivado ? 'Reactivar' : 'Archivar'}</button>` : ''}<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}Guardar</button>`,
    onMount(m, close) {
      const f = n => m.querySelector(`[name=${n}]`);
      f('tipo').onchange = () => { if (!ex) f('unidad').value = INV_TIPOS[f('tipo').value].u; };
      const ar = m.querySelector('[data-arch]'); if (ar) ar.onclick = () => { ex.archivado = !ex.archivado; Store.save('inventario'); close(); drawInventario(); onDone && onDone(); };
      m.querySelector('[data-save]').onclick = () => {
        const nombre = f('nombre').value.trim(); if (!nombre) { f('nombre').classList.add('invalid'); f('nombre').focus(); return; }
        const rec = { tipo: f('tipo').value, nombre, material: f('material').value.trim(), color: f('color').value.trim(), marca: f('marca').value.trim(), unidad: f('unidad').value, minimo: parseFloat(f('minimo').value) || 0, costoUnit: parseFloat(f('costoUnit').value) || 0, notas: f('notas').value.trim(), modificado: new Date().toISOString() };
        if (ex) Object.assign(ex, rec);
        else {
          const ini = parseFloat(f('inicial').value) || 0, n = { id: uid(), creado: rec.modificado, movs: [], ...rec };
          if (ini > 0) n.movs.push({ id: uid(), fecha: todayISO(), tipo: 'ajuste', cantidad: ini, motivo: 'Existencia inicial', costoUnit: rec.costoUnit, by: ME.username, at: rec.modificado });
          invItems().push(n);
        }
        Store.save('inventario'); close(); toast(ex ? 'Insumo actualizado' : 'Insumo dado de alta'); drawInventario(); onDone && onDone();
      };
    }
  });
}
const invOptions = (sel, filter = () => true) => Object.entries(INV_TIPOS).map(([k, v]) => { const its = invItems().filter(it => !it.archivado && it.tipo === k && filter(it)); return its.length ? `<optgroup label="${v.l}">${its.map(it => `<option value="${esc(it.id)}" ${it.id === sel ? 'selected' : ''}>${esc(invLabel(it))} · ${fmtQty(invStock(it), it.unidad)}</option>`).join('')}</optgroup>` : ''; }).join('');
/* Compra / entrada: piezas × contenido, costo total, opcional gasto en Fiscal */
function invEntrada(id) {
  if (!invItems().some(it => !it.archivado)) { toast('Primero da de alta el insumo'); return invForm(); }
  const fp = catList('formasPago');
  openModal({
    title: 'Registrar compra / entrada',
    body: `<div class="grid2">
      <div class="field span2"><label>Insumo <span class="req">*</span></label><select class="input" name="item"><option value="">Elegir…</option>${invOptions(id)}</select></div>
      <div class="field"><label>Piezas compradas</label><input class="input" name="piezas" type="number" min="0" step="any" value="1"></div>
      <div class="field"><label>Contenido por pieza <span class="u-lbl"></span></label><input class="input" name="cont" type="number" min="0" step="any" placeholder="Ej. 1000"></div>
      <div class="field"><label>Cantidad total <span class="u-lbl"></span></label><input class="input" name="cant" type="number" min="0" step="any"></div>
      <div class="field"><label>Costo total (lo que pagaste)</label><input class="input" name="costo" type="number" min="0" step="0.01" placeholder="0.00"></div>
      <div class="field"><label>Fecha</label><input class="input" name="fecha" type="date" value="${todayISO()}"></div>
      <div class="field"><label>Proveedor</label><input class="input" name="prov" maxlength="80"></div>
      <div class="field span2"><label>Nota</label><input class="input" name="nota" maxlength="160"></div>
      ${can('fiscal') ? `<label class="tq-check span2"><input type="checkbox" name="fis"><span>Registrar también el <b>gasto en Fiscal</b> (no lo marques si vas a importar la factura del proveedor)</span></label>
      <div class="field span2 fis-only" hidden><label>Comprobante</label><select class="input" name="fac"><option value="si">Con factura (el costo incluye IVA)</option><option value="no">Sin factura</option></select></div>` : ''}
    </div><p class="meta-line" id="eqInfo"></p>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}Guardar entrada</button>`,
    onMount(m, close) {
      const f = n => m.querySelector(`[name=${n}]`);
      const it = () => invById(f('item').value);
      const sync = () => { const x = it(); $$('.u-lbl', m).forEach(s => s.textContent = x ? `(${x.unidad})` : ''); if (x && !f('cont').value) f('cont').value = x.tipo === 'filamento' ? 1000 : x.tipo === 'resina' ? 1000 : 1; calc(); };
      const calc = () => { const p = parseFloat(f('piezas').value) || 0, c = parseFloat(f('cont').value) || 0; if (p && c) f('cant').value = r2(p * c); info(); };
      const info = () => { const x = it(), q = parseFloat(f('cant').value) || 0, c = parseFloat(f('costo').value) || 0; m.querySelector('#eqInfo').innerHTML = x && q && c ? `Costo por ${esc(x.unidad)}: <b>$${(c / q).toFixed(4)}</b> · costo promedio nuevo: <b>$${invAvgCost(x, q, c).toFixed(4)}</b>` : ''; };
      f('item').onchange = sync; f('piezas').oninput = calc; f('cont').oninput = calc; f('cant').oninput = info; f('costo').oninput = info;
      const fis = f('fis'); if (fis) fis.onchange = () => { m.querySelector('.fis-only').hidden = !fis.checked; };
      sync();
      m.querySelector('[data-save]').onclick = () => {
        const x = it(); if (!x) { f('item').classList.add('invalid'); return; }
        const q = r2(parseFloat(f('cant').value) || 0); if (!(q > 0)) { f('cant').classList.add('invalid'); f('cant').focus(); return; }
        const costo = r2(parseFloat(f('costo').value) || 0), fecha = f('fecha').value || todayISO(), now = new Date().toISOString();
        if (costo > 0) x.costoUnit = Math.round(invAvgCost(x, q, costo) * 10000) / 10000;
        const mv = { id: uid(), fecha, tipo: 'entrada', cantidad: q, costoTotal: costo, costoUnit: costo ? r2(costo / q * 10000) / 10000 : +x.costoUnit || 0, proveedor: f('prov').value.trim(), nota: f('nota').value.trim(), by: ME.username, at: now };
        if (fis && fis.checked && costo > 0) {
          const facV = f('fac').value === 'si', d = desglose(costo, facV, true, false), movId = uid();
          Store.data.movimientos = Store.data.movimientos || [];
          Store.data.movimientos.unshift({ id: movId, creado: now, modificado: now, tipo: 'egreso', fecha, categoria: 'Materia prima / insumos', descripcion: `Compra ${invLabel(x)} · ${fmtQty(q, x.unidad)}`, contraparte: mv.proveedor, clienteId: '', proyectoId: '', total: costo, facturado: facV, conIva: facV, conRet: false, ...d, retIva: 0, cuenta: facV ? catList('cuentas')[0] : (catList('cuentas')[1] || ''), forma: fp[0] || '', folio: '', notas: 'Desde Inventario', by: ME.username });
          mv.movId = movId; Store.save('movimientos');
        }
        (x.movs = x.movs || []).push(mv);
        Store.save('inventario'); close(); toast(`Entrada de ${fmtQty(q, x.unidad)} registrada`); drawInventario();
      };
    }
  });
}
function invAvgCost(it, q, costo) { const st = Math.max(0, invStock(it)), cu = +it.costoUnit || 0; return st > 0 && cu > 0 ? (st * cu + costo) / (st + q) : costo / q; }
/* Salida: consumo en proyecto, merma, venta, o ajuste por conteo físico */
function invSalida(id, proyectoId, onDone) {
  if (!invItems().some(it => !it.archivado)) { toast('Primero da de alta el insumo'); return invForm(); }
  const projs = Store.data.proyectos.filter(p => !['cerrado'].includes(p.estatus) || p.id === proyectoId);
  openModal({
    title: proyectoId ? 'Registrar material usado' : 'Salida o ajuste de inventario',
    body: `<div class="grid2">
      <div class="field span2"><label>Insumo <span class="req">*</span></label><select class="input" name="item"><option value="">Elegir…</option>${invOptions(id)}</select></div>
      ${proyectoId ? '<input type="hidden" name="motivo" value="proyecto">' : `<div class="field span2"><div class="seg" id="sMot"><button type="button" data-m="proyecto">Consumo en proyecto</button><button type="button" data-m="merma">Merma / falla</button><button type="button" data-m="conteo">Ajuste por conteo</button></div><input type="hidden" name="motivo" value="proyecto"></div>`}
      <div class="field span2 m-proy"><label>Proyecto</label><select class="input" name="proy"><option value="">Sin proyecto</option>${projs.map(p => `<option value="${esc(p.id)}" ${p.id === proyectoId ? 'selected' : ''}>${esc(p.codigo)} · ${esc(p.nombre)}</option>`).join('')}</select></div>
      <div class="field"><label class="q-lbl">Cantidad usada <span class="u-lbl"></span></label><input class="input" name="cant" type="number" min="0" step="any"></div>
      <div class="field"><label>Fecha</label><input class="input" name="fecha" type="date" value="${todayISO()}"></div>
      <div class="field span2"><label>Nota</label><input class="input" name="nota" maxlength="160"></div>
    </div><p class="meta-line" id="sInfo"></p>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}Guardar</button>`,
    onMount(m, close) {
      const f = n => m.querySelector(`[name=${n}]`), it = () => invById(f('item').value);
      const ui = () => {
        const mot = f('motivo').value, x = it();
        $$('#sMot [data-m]', m).forEach(b => b.classList.toggle('on', b.dataset.m === mot));
        m.querySelector('.m-proy').style.display = mot === 'proyecto' ? '' : 'none';
        m.querySelector('.q-lbl').firstChild.textContent = mot === 'conteo' ? 'Existencia real contada ' : mot === 'merma' ? 'Cantidad perdida ' : 'Cantidad usada ';
        $$('.u-lbl', m).forEach(s => s.textContent = x ? `(${x.unidad})` : '');
        const q = parseFloat(f('cant').value) || 0;
        m.querySelector('#sInfo').innerHTML = x ? `Existencia actual: <b>${fmtQty(invStock(x), x.unidad)}</b>${mot === 'conteo' && f('cant').value !== '' ? ` · diferencia: <b>${fmtQty(q - invStock(x), x.unidad)}</b>` : x.costoUnit && q ? ` · costo: <b>$${AGIS_money(q * x.costoUnit)}</b>` : ''}` : '';
      };
      const seg = m.querySelector('#sMot'); if (seg) seg.onclick = e => { const b = e.target.closest('[data-m]'); if (b) { f('motivo').value = b.dataset.m; ui(); } };
      f('item').onchange = ui; f('cant').oninput = ui; ui();
      m.querySelector('[data-save]').onclick = () => {
        const x = it(); if (!x) { f('item').classList.add('invalid'); return; }
        const mot = f('motivo').value, raw = parseFloat(f('cant').value);
        if (!(raw >= 0) || (mot !== 'conteo' && !(raw > 0))) { f('cant').classList.add('invalid'); f('cant').focus(); return; }
        const now = new Date().toISOString(), base = { id: uid(), fecha: f('fecha').value || todayISO(), nota: f('nota').value.trim(), costoUnit: +x.costoUnit || 0, by: ME.username, at: now };
        if (mot === 'conteo') { const dif = r2(raw - invStock(x)); if (Math.abs(dif) < 0.005) { toast('La existencia ya coincide'); close(); return; } (x.movs = x.movs || []).push({ ...base, tipo: 'ajuste', cantidad: dif, motivo: 'Ajuste por conteo' }); }
        else (x.movs = x.movs || []).push({ ...base, tipo: 'salida', cantidad: r2(raw), motivo: mot === 'merma' ? 'Merma / falla' : 'Consumo en proyecto', proyectoId: mot === 'proyecto' ? f('proy').value : '' });
        Store.save('inventario'); close(); toast('Movimiento registrado'); if (current === 'inventario') drawInventario(); onDone && onDone();
      };
    }
  });
}
function invDetail(id) {
  const it = invById(id); if (!it) return;
  const rows = [...(it.movs || []).map(m => ({ fecha: m.fecha, t: m.tipo, q: m.tipo === 'entrada' ? +m.cantidad : m.tipo === 'salida' ? -m.cantidad : +m.cantidad, txt: m.tipo === 'entrada' ? `Compra${m.proveedor ? ' · ' + m.proveedor : ''}${m.costoTotal ? ' · $' + AGIS_money(m.costoTotal) : ''}` : (m.motivo || '') + (m.proyectoId && projById(m.proyectoId) ? ' · ' + projById(m.proyectoId).nombre : ''), nota: m.nota, id: m.id })),
    ...startedJobs().filter(j => j.material && j.material.id === id).map(j => ({ fecha: j.inicio.slice(0, 10), t: 'trabajo', q: -jobConsumo(j), txt: `Trabajo ${j.archivo}${j.proyecto ? ' · ' + j.proyecto : ''}${jobFrac(j) < 1 ? ' (en curso)' : ''}`, nota: '' }))].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  openModal({
    title: invLabel(it), size: 'wide',
    body: `<div class="imp-sum"><div><small>Existencia</small><b>${fmtQty(invStock(it), it.unidad)}</b></div><div><small>Mínimo</small><b>${it.minimo ? fmtQty(it.minimo, it.unidad) : '—'}</b></div><div><small>Costo unit.</small><b>${it.costoUnit ? '$' + (+it.costoUnit).toFixed(4) : '—'}</b></div><div><small>Valor</small><b>$${AGIS_money(Math.max(0, invStock(it)) * (+it.costoUnit || 0))}</b></div><div><small>Estado</small>${invPill(invEstado(it))}</div></div>
      <div class="sec-h" style="margin-top:14px"><h2>Movimientos</h2><span class="meta-line">${INV_TIPOS[it.tipo] ? INV_TIPOS[it.tipo].l : ''}${it.marca ? ' · ' + esc(it.marca) : ''}${it.material ? ' · ' + esc(it.material) : ''}</span></div>
      <div class="inv-movs">${rows.length ? rows.map(r => `<div class="inv-mv"><span class="mono">${fmtDate(r.fecha)}</span><span class="chip ${r.q > 0 ? 'ok' : ''}">${{ entrada: 'Entrada', salida: 'Salida', ajuste: 'Ajuste', trabajo: 'Producción' }[r.t]}</span><span class="t">${esc(r.txt)}${r.nota ? `<small>${esc(r.nota)}</small>` : ''}</span><b class="${r.q < 0 ? 'neg' : 'pos'}">${r.q > 0 ? '+' : ''}${fmtQty(r.q, it.unidad)}</b>${r.id ? `<button class="icon-btn danger" data-mdel="${esc(r.id)}" title="Eliminar movimiento">${ICON.trash}</button>` : '<span></span>'}</div>`).join('') : '<p class="meta-line">Sin movimientos.</p>'}</div>`,
    foot: `<button class="btn left" data-edit>${ICON.edit}Editar insumo</button><button class="btn" data-out>− Salida / ajuste</button><button class="btn primary" data-in>+ Entrada</button>`,
    onMount(m, close) {
      m.querySelector('[data-edit]').onclick = () => { close(); setTimeout(() => invForm(id), 200); };
      m.querySelector('[data-in]').onclick = () => { close(); setTimeout(() => invEntrada(id), 200); };
      m.querySelector('[data-out]').onclick = () => { close(); setTimeout(() => invSalida(id), 200); };
      m.addEventListener('click', async e => { const d = e.target.closest('[data-mdel]'); if (!d) return; if (!await confirmDialog('Eliminar movimiento', '¿Eliminar este movimiento? La existencia se recalcula.')) return; it.movs = it.movs.filter(x => x.id !== d.dataset.mdel); Store.save('inventario'); close(); drawInventario(); setTimeout(() => invDetail(id), 200); });
    }
  });
}
function invExport() {
  const rows = [['Tipo', 'Insumo', 'Material', 'Color', 'Marca', 'Unidad', 'Existencia', 'Mínimo', 'Costo unitario', 'Valor', 'Estado']];
  invItems().filter(it => !it.archivado).forEach(it => { const st = invStock(it); rows.push([INV_TIPOS[it.tipo] ? INV_TIPOS[it.tipo].l : it.tipo, it.nombre, it.material || '', it.color || '', it.marca || '', it.unidad, st, it.minimo || '', it.costoUnit || '', r2(Math.max(0, st) * (+it.costoUnit || 0)), INV_EST[invEstado(it)].l]); });
  const csv = '\ufeff' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  download(`inventario-tridi-${todayISO()}.csv`, new Blob([csv], { type: 'text/csv;charset=utf-8' }));
}
/* ---- Máquinas: alta / edición / baja (configuración de Control Producción) + datos de compra y tarifa ----
   Datos base (alias, tipo, marca, modelo, multicolor, mantenimiento) → prod:config (los usa el programador y la pantalla del taller)
   Compra, serie, tarifa, vida útil, potencia → Store.data.inventario.maquinas[id] (no se muestran en la pantalla del taller) */
const MQ_TIPOS = { '3d': '3D FDM', sla: '3D SLA', laser: 'Láser', uvdtf: 'UV DTF' };
const PROD_HORARIO_DEF = [0, 1, 2, 3, 4, 5, 6].map(d => ({ activo: d >= 1 && d <= 5, inicio: '09:00', fin: '18:00' }));
const machInfo = id => ((invData().maquinas = invData().maquinas || {})[id] = invData().maquinas[id] || {});
const machInfoR = id => (invData().maquinas || {})[id] || {};
const machTarifa = id => +((invData().maquinas || {})[id] || {}).tarifa || +(((Store.data.catalogos || {}).tarifasMaquina || {})[id]) || 0;
const kwhPrecio = () => +((invData().cfg || {}).kwh) || 3.5;
let PRODCFG = null;
async function loadProdCfg() {
  if (!can('produccion')) return null;
  try { const r = await fetch('/api/prod/config', { credentials: 'same-origin', cache: 'no-store' }); if (r.ok) PRODCFG = await r.json(); } catch (e) {}
  return PRODCFG;
}
async function saveProdCfg(printers) {
  const horario = Array.isArray(PRODCFG && PRODCFG.horario) && PRODCFG.horario.length === 7 ? PRODCFG.horario : PROD_HORARIO_DEF;
  const r = await fetch('/api/prod/config', { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ printers, horario }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'No se pudo guardar la máquina');
  PRODCFG = { ...(PRODCFG || {}), printers, horario };
}
const machList = () => (PRODCFG && Array.isArray(PRODCFG.printers) ? PRODCFG.printers : ((INV.usage && INV.usage.printers) || []).map(p => ({ id: p.id, alias: p.nombre, tipo: p.tipo })));
const machName = p => p.alias || [p.marca, p.modelo].filter(Boolean).join(' ') || p.id;
const machHoras = id => r2(startedJobs().filter(j => j.printerId === id).reduce((a, j) => a + (+j.horas || 0) * jobFrac(j), 0));
function drawMaquinas() {
  const list = machList(), q = normKey(INV.q);
  const rows = list.filter(p => !q || normKey([machName(p), p.marca, p.modelo, (machInfoR(p.id).serie || '')].join(' ')).includes(q));
  $('#iBody').closest('table').querySelector('thead').innerHTML = '<tr><th>Máquina</th><th>Tipo</th><th>Estado</th><th class="r">Tarifa</th><th class="r">Horas trabajadas</th><th class="r">Costo de compra</th><th>Compra</th><th></th></tr>';
  $('#iBody').innerHTML = rows.length ? rows.map(p => { const I = machInfoR(p.id), h = machHoras(p.id); return `<tr class="cob-row" data-mq="${esc(p.id)}">
      <td><div class="cname"><b>${esc(machName(p))}</b><small>${esc([p.marca, p.modelo].filter(Boolean).join(' ') || '—')}${I.serie ? ' · S/N ' + esc(I.serie) : ''}</small></div></td>
      <td><span class="chip">${esc(MQ_TIPOS[p.tipo] || p.tipo || '—')}${p.multicolor ? ' · MC' : ''}</span></td>
      <td>${p.mantenimiento ? '<span class="cob-pill" style="--cc:#be1e1e;--cb:#fef1f1">Mantenimiento</span>' : '<span class="cob-pill" style="--cc:#15803d;--cb:#ecfdf3">Activa</span>'}</td>
      <td class="r">${machTarifa(p.id) ? '$' + AGIS_money(machTarifa(p.id)) + '<small>/h</small>' : '<span class="chip warn">Sin tarifa</span>'}</td>
      <td class="r">${h ? h.toLocaleString('es-MX', { maximumFractionDigits: 1 }) + ' h' : '—'}${I.vidaUtil && h ? `<small> · ${Math.round(h / I.vidaUtil * 100)}% vida útil</small>` : ''}</td>
      <td class="r money">${I.costo ? '$' + AGIS_money(I.costo) : '—'}</td>
      <td>${I.fechaCompra ? fmtDate(I.fechaCompra) : '—'}${I.movId ? ' <small class="meta-line">· en Fiscal</small>' : ''}</td>
      <td class="r"><button class="btn sm ghost" data-mq="${esc(p.id)}">Editar</button></td></tr>`; }).join('')
    : `<tr><td colspan="8"><div class="empty" style="padding:30px">${ICON.printer}<b>Sin máquinas</b>${can('produccion') ? 'Agrega tu primera máquina con «Nueva máquina».' : 'Las máquinas se configuran con el permiso de Control Producción.'}</div></td></tr>`;
}
async function machForm(id) {
  if (can('produccion')) await loadProdCfg();
  if (can('produccion') && PRODCFG && !Array.isArray(PRODCFG.printers) && !id && !await confirmDialog('Configuración de máquinas', 'Control Producción aún no tiene máquinas guardadas (usa las de ejemplo). Si continúas, la lista empezará solo con esta máquina. Ábrela primero en Control Producción si quieres conservar las de ejemplo.', 'Continuar', false)) return;
  const list = machList(), ex = id && list.find(p => p.id === id);
  const p = ex ? { ...ex } : { tipo: '3d', alias: '', marca: '', modelo: '', multicolor: false, mantenimiento: false };
  const I = { ...(id ? machInfoR(id) : {}) };
  const edit = can('produccion'), dis = edit ? '' : 'disabled';
  const usedH = id ? machHoras(id) : 0, nJobs = id ? usageJobs().filter(j => j.printerId === id).length : 0;
  openModal({
    title: ex ? `Máquina · ${machName(p)}` : 'Nueva máquina', size: 'wide',
    body: `${edit ? '' : '<p class="imp-warn">' + ICON.lock + 'Solo usuarios con permiso de Control Producción pueden cambiar los datos de la máquina; aquí puedes capturar compra y tarifa.</p>'}
      <div class="sec-h"><span class="n">01</span><h2>Máquina</h2>${ex ? `<span class="meta-line">${usedH.toLocaleString('es-MX', { maximumFractionDigits: 1 })} h trabajadas · ${nJobs} trabajo${nJobs === 1 ? '' : 's'}</span>` : ''}</div>
      <div class="grid3">
        <div class="field"><label>Alias <span class="req">*</span></label><input class="input" name="alias" value="${esc(p.alias || '')}" maxlength="40" placeholder="Ej. Centauri 7" ${dis}></div>
        <div class="field"><label>Tipo</label><select class="input" name="tipo" ${dis}>${Object.entries(MQ_TIPOS).map(([k, v]) => `<option value="${k}" ${p.tipo === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
        <div class="field mq-mc"><label>Multicolor</label><select class="input" name="multicolor" ${dis}><option value="no">No</option><option value="si" ${p.multicolor ? 'selected' : ''}>Sí</option></select></div>
        <div class="field"><label>Marca</label><input class="input" name="marca" value="${esc(p.marca || '')}" maxlength="40" ${dis}></div>
        <div class="field"><label>Modelo</label><input class="input" name="modelo" value="${esc(p.modelo || '')}" maxlength="40" ${dis}></div>
        <div class="field"><label>No. de serie</label><input class="input" name="serie" value="${esc(I.serie || '')}" maxlength="60"></div>
        <label class="tq-check span3"><input type="checkbox" name="mant" ${p.mantenimiento ? 'checked' : ''} ${dis}><span><b>En mantenimiento</b>: no recibe trabajos nuevos en Control Producción</span></label>
      </div>
      <div class="sec-h" style="margin-top:6px"><span class="n">02</span><h2>Compra</h2>${I.movId ? '<span class="imp-ok">✓ Registrada en Fiscal</span>' : ''}</div>
      <div class="grid3">
        <div class="field"><label>Costo de compra (total pagado)</label><input class="input" name="costo" type="number" min="0" step="0.01" value="${esc(I.costo || '')}" placeholder="0.00"></div>
        <div class="field"><label>Fecha de compra</label><input class="input" name="fecha" type="date" value="${esc(I.fechaCompra || '')}"></div>
        <div class="field"><label>Proveedor</label><input class="input" name="prov" value="${esc(I.proveedor || '')}" maxlength="80"></div>
        ${can('fiscal') ? `<label class="tq-check span2"><input type="checkbox" name="fis" ${I.movId ? 'checked' : ''}><span>Registrar la compra como <b>gasto en Fiscal</b> (Equipo y mantenimiento)${I.movId ? ' · se actualiza el mismo movimiento' : ''}</span></label>
        <div class="field mq-fis"><label>Comprobante</label><select class="input" name="fac"><option value="si" ${I.conFactura !== false ? 'selected' : ''}>Con factura (incluye IVA)</option><option value="no" ${I.conFactura === false ? 'selected' : ''}>Sin factura</option></select></div>` : ''}
      </div>
      <div class="sec-h" style="margin-top:6px"><span class="n">03</span><h2>Costo por hora</h2><span class="meta-line">para la rentabilidad de los proyectos</span></div>
      <div class="grid3">
        <div class="field"><label>Vida útil estimada (horas)</label><input class="input" name="vida" type="number" min="0" step="100" value="${esc(I.vidaUtil || '')}" placeholder="Ej. 5000"></div>
        <div class="field"><label>Potencia promedio (W)</label><input class="input" name="watts" type="number" min="0" step="10" value="${esc(I.watts || '')}" placeholder="Ej. 350"></div>
        <div class="field"><label>Mantenimiento por hora</label><input class="input" name="mant_h" type="number" min="0" step="0.1" value="${esc(I.mantHora || '')}" placeholder="refacciones, boquillas…"></div>
        <div class="field"><label>Tarifa por hora <span class="req">*</span></label><div style="display:flex;gap:6px"><input class="input" name="tarifa" type="number" min="0" step="0.1" value="${esc(I.tarifa || machTarifa(id || '') || '')}" placeholder="0.00"><button type="button" class="btn sm" data-sug>Usar sugerida</button></div></div>
        <div class="field span2"><label>&nbsp;</label><p class="meta-line" id="mqSug" style="margin:6px 0 0"></p></div>
        <div class="field span3"><label>Notas</label><input class="input" name="notas" value="${esc(I.notas || '')}" maxlength="200"></div>
      </div>`,
    foot: `${ex && edit ? `<button class="btn danger left" data-del>${ICON.trash}Eliminar</button>` : ''}<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}Guardar</button>`,
    onMount(m, close) {
      const f = n => m.querySelector(`[name=${n}]`);
      const sug = () => { const c = +f('costo').value || 0, v = +f('vida').value || 0, w = +f('watts').value || 0, mh = +f('mant_h').value || 0; const dep = v ? c / v : 0, luz = w / 1000 * kwhPrecio(); return { t: r2(dep + luz + mh), dep, luz, mh }; };
      const ui = () => {
        m.querySelector('.mq-mc').style.display = f('tipo').value === '3d' ? '' : 'none';
        const fs = f('fis'); if (fs) m.querySelector('.mq-fis').style.display = fs.checked ? '' : 'none';
        const s = sug(); m.querySelector('#mqSug').innerHTML = s.t ? `Sugerida: <b>$${AGIS_money(s.t)}/h</b> = depreciación $${AGIS_money(s.dep)} + luz $${AGIS_money(s.luz)} (a $${kwhPrecio()}/kWh) + mantenimiento $${AGIS_money(s.mh)}` : 'Captura costo + vida útil y potencia para calcular una tarifa sugerida.';
      };
      m.addEventListener('input', ui); m.addEventListener('change', ui); ui();
      m.querySelector('[data-sug]').onclick = () => { const s = sug(); if (s.t) f('tarifa').value = s.t; };
      const del = m.querySelector('[data-del]');
      if (del) del.onclick = async () => {
        const future = usageJobs().filter(j => j.printerId === id && Date.parse(j.fin) > Date.now()).length;
        if (future) return toast(`Tiene ${future} trabajo${future > 1 ? 's' : ''} programado${future > 1 ? 's' : ''}: reasígnalos o elimínalos en Control Producción primero (o márcala en mantenimiento)`, true);
        if (!await confirmDialog('Eliminar máquina', `¿Eliminar <b>${esc(machName(p))}</b>? Su historial de trabajos terminados se conserva para la rentabilidad. Si solo está fuera de servicio, mejor márcala <b>En mantenimiento</b>.`)) return;
        try { await saveProdCfg(machList().filter(x => x.id !== id)); delete invData().maquinas[id]; Store.save('inventario'); close(); toast('Máquina eliminada'); loadUsage(true).then(() => drawInventario()); }
        catch (e) { toast(e.message, true); }
      };
      m.querySelector('[data-save]').onclick = async () => {
        const alias = f('alias').value.trim();
        if (edit && !alias && !f('marca').value.trim() && !f('modelo').value.trim()) { f('alias').classList.add('invalid'); f('alias').focus(); return; }
        const mid = id || 'p_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        if (edit) {
          const core = { tipo: f('tipo').value, alias, marca: f('marca').value.trim(), modelo: f('modelo').value.trim(), multicolor: f('tipo').value === '3d' && f('multicolor').value === 'si', mantenimiento: f('mant').checked };
          const list2 = machList().map(x => ({ ...x }));
          if (ex) Object.assign(list2.find(x => x.id === id), core); else list2.push({ id: mid, ...core });
          if (ex && ex.tipo !== core.tipo && usageJobs().some(j => j.printerId === id && Date.parse(j.fin) > Date.now()) && !await confirmDialog('Cambio de tipo', 'La máquina tiene trabajos programados de otro tipo. Revisa en Control Producción después de guardar.', 'Guardar', false)) return;
          try { await saveProdCfg(list2); } catch (e) { return toast(e.message, true); }
        }
        const info = machInfo(mid), now = new Date().toISOString(), costo = r2(+f('costo').value || 0);
        Object.assign(info, { serie: f('serie').value.trim(), costo, fechaCompra: f('fecha').value, proveedor: f('prov').value.trim(), vidaUtil: +f('vida').value || 0, watts: +f('watts').value || 0, mantHora: +f('mant_h').value || 0, tarifa: +f('tarifa').value || 0, notas: f('notas').value.trim(), modificado: now });
        const fs = f('fis');
        if (fs && can('fiscal')) {
          Store.data.movimientos = Store.data.movimientos || [];
          const exMov = info.movId && Store.data.movimientos.find(x => x.id === info.movId);
          if (fs.checked && costo > 0) {
            const facV = f('fac').value === 'si', d = desglose(costo, facV, true, false), nombre = alias || [f('marca').value, f('modelo').value].join(' ').trim();
            const rec = { tipo: 'egreso', fecha: info.fechaCompra || todayISO(), categoria: 'Equipo y mantenimiento', descripcion: `Compra de máquina: ${nombre}${info.serie ? ' (S/N ' + info.serie + ')' : ''}`, contraparte: info.proveedor, clienteId: '', proyectoId: '', total: costo, facturado: facV, conIva: facV, conRet: false, ...d, retIva: 0, cuenta: facV ? catList('cuentas')[0] : (catList('cuentas')[1] || ''), forma: '', folio: '', notas: 'Desde Inventario › Máquinas', modificado: now, by: ME.username };
            if (exMov) Object.assign(exMov, rec); else { info.movId = uid(); Store.data.movimientos.unshift({ id: info.movId, creado: now, ...rec }); }
            info.conFactura = facV; Store.save('movimientos');
          } else if (!fs.checked && exMov) {
            if (await confirmDialog('Quitar de Fiscal', '¿Eliminar también el gasto de esta compra en Fiscal?', 'Eliminar')) { Store.data.movimientos = Store.data.movimientos.filter(x => x.id !== info.movId); delete info.movId; Store.save('movimientos'); }
          }
        }
        Store.save('inventario'); close(); toast(ex ? 'Máquina actualizada' : 'Máquina agregada'); loadUsage(true).then(() => drawInventario());
      };
    }
  });
}
/* Precio de la luz para la tarifa sugerida */
function kwhDialog() {
  promptDialog('Precio de la luz', 'Pesos por kWh (recibo de CFE ÷ kWh consumidos)', String(kwhPrecio())).then(v => { if (v == null) return; const n = parseFloat(v); if (!(n > 0)) return toast('Escribe un número mayor a 0', true); invData().cfg = { ...(invData().cfg || {}), kwh: n }; Store.save('inventario'); toast('Precio de kWh guardado'); });
}

/* ================= RENTABILIDAD por proyecto ================= */
/* Ingreso (sin IVA) − material − horas máquina − egresos ligados al proyecto */
function projRent(p) {
  const buds = projBudgets(p).filter(b => !(cobMap()[b.id] && cobMap()[b.id].cancelado));
  const budIds = new Set(buds.map(b => b.id));
  let ingreso = buds.reduce((a, b) => a + (+b.subtotal || r2((+b.total || 0) / 1.16)), 0), fuenteIng = buds.length ? `${buds.length} presupuesto${buds.length > 1 ? 's' : ''}` : '';
  const facs = (Store.data.facturas || []).filter(f => f.proyectoId === p.id && f.tipo === 'emitida' && f.estado !== 'cancelada' && !(f.presupuestoId && budIds.has(f.presupuestoId)));
  if (facs.length) { ingreso += facs.reduce((a, f) => a + (+f.subtotal || 0), 0); fuenteIng += (fuenteIng ? ' + ' : '') + `${facs.length} factura${facs.length > 1 ? 's' : ''}`; }
  if (!ingreso && p.importe) { ingreso = r2(p.importe / 1.16); fuenteIng = 'importe del documento importado'; }
  const jobs = projJobs(p).filter(j => Date.parse(j.inicio) <= Date.now());
  let horas = 0, maquina = 0, sinTarifa = new Set(), matJobs = 0;
  const mat = {};
  jobs.forEach(j => {
    const fr = jobFrac(j), h = (+j.horas || 0) * fr; horas += h;
    const t = machTarifa(j.printerId); if (t) maquina += h * t; else sinTarifa.add(j.printerId);
    if (j.material && j.material.id) { const it = invById(j.material.id), q = jobConsumo(j); matJobs++; const k = j.material.id; mat[k] = mat[k] || { it, q: 0, costo: 0 }; mat[k].q += q; mat[k].costo += q * (+(it && it.costoUnit) || 0); }
  });
  invItems().forEach(it => (it.movs || []).filter(m => m.tipo === 'salida' && m.proyectoId === p.id).forEach(m => { const k = it.id; mat[k] = mat[k] || { it, q: 0, costo: 0 }; mat[k].q += +m.cantidad || 0; mat[k].costo += (+m.cantidad || 0) * (+m.costoUnit || +it.costoUnit || 0); }));
  const material = Object.values(mat).reduce((a, x) => a + x.costo, 0);
  const egr = [...(Store.data.movimientos || []).filter(m => m.tipo === 'egreso' && m.proyectoId === p.id), ...(typeof facturaMovs === 'function' ? facturaMovs().filter(m => m.tipo === 'egreso' && m.proyectoId === p.id) : [])];
  const egresos = egr.reduce((a, m) => a + (m.facturado ? +m.subtotal || +m.total || 0 : +m.total || 0), 0);
  const costo = material + maquina + egresos, util = ingreso - costo;
  // margen presupuestado: conceptos con costo capturado
  let presCosto = 0, presVenta = 0;
  buds.forEach(b => ((b.data && b.data.partidas) || []).forEach(x => { const c = (+x.costo || 0) + (+x.manoObra || 0); if (c > 0) { presCosto += c * (+x.cantidad || 0); presVenta += (+x.precio || 0) * (+x.cantidad || 0); } }));
  return { ingreso: r2(ingreso), fuenteIng, material: r2(material), mat: Object.values(mat), maquina: r2(maquina), horas: Math.round(horas * 10) / 10, sinTarifa: [...sinTarifa], egresos: r2(egresos), nEgr: egr.length, costo: r2(costo), util: r2(util), margen: ingreso ? util / ingreso * 100 : null, margenPres: presVenta ? (presVenta - presCosto) / presVenta * 100 : null, jobs: jobs.length, matJobs };
}
const pctTxt = v => v == null ? '—' : (Math.round(v * 10) / 10).toFixed(1) + '%';
function rentCardHTML(p) {
  const R = projRent(p), canMoney = can('fiscal') || isAdmin();
  const matList = R.mat.length ? `<div class="pc-list">${R.mat.map(x => `<div class="pc-it"><span><b>${esc(x.it ? invLabel(x.it) : 'Material eliminado')}</b><small>${fmtQty(x.q, x.it ? x.it.unidad : '')}</small></span>${canMoney ? `<b class="mono">$${AGIS_money(x.costo)}</b>` : ''}</div>`).join('')}</div>` : '<p class="meta-line">Sin material registrado. Se toma del campo «Material» de los trabajos en Control Producción, o regístralo aquí.</p>';
  return `<div class="card" id="rentCard">
    <div class="card-h"><h2>${canMoney ? 'Rentabilidad' : 'Materiales usados'}</h2>${can('inventario') || can('proyectos') ? `<button class="btn sm" data-act="pmat">${ICON.plus}Material</button>` : ''}</div>
    ${canMoney ? `<div class="rent-sum"><div><small>Ingreso (sin IVA)</small><b>$${AGIS_money(R.ingreso)}</b><span>${esc(R.fuenteIng || 'sin presupuesto ni factura')}</span></div>
      <div><small>Costos</small><b>$${AGIS_money(R.costo)}</b><span>material + máquina + gastos</span></div>
      <div class="${R.util < 0 ? 'neg' : 'pos'}"><small>Utilidad</small><b>$${AGIS_money(R.util)}</b><span>margen ${pctTxt(R.margen)}${R.margenPres != null ? ` · presupuestado ${pctTxt(R.margenPres)}` : ''}</span></div></div>
      <div class="rent-rows">
        <div><span>Material</span><b>$${AGIS_money(R.material)}</b></div>
        <div><span>Máquina · ${R.horas} h en ${R.jobs} trabajo${R.jobs === 1 ? '' : 's'}</span><b>$${AGIS_money(R.maquina)}</b></div>
        <div><span>Gastos ligados en Fiscal (${R.nEgr})</span><b>$${AGIS_money(R.egresos)}</b></div>
      </div>
      ${R.sinTarifa.length ? `<p class="meta-line">⚠ ${R.sinTarifa.length} máquina${R.sinTarifa.length > 1 ? 's' : ''} sin tarifa por hora${can('inventario') ? ' — configúrala en Inventario › Máquinas' : ''}.</p>` : ''}` : ''}
    <div class="sec-h" style="margin:12px 0 4px"><h2 style="font-size:12px">Material</h2></div>${matList}
  </div>`;
}
function rentReport() {
  const ps = Store.data.proyectos.filter(p => p.estatus !== 'prospecto').map(p => ({ p, R: projRent(p) })).filter(x => x.R.ingreso || x.R.costo).sort((a, b) => (b.R.ingreso || 0) - (a.R.ingreso || 0));
  const tot = ps.reduce((a, x) => ({ ing: a.ing + x.R.ingreso, cos: a.cos + x.R.costo, ut: a.ut + x.R.util }), { ing: 0, cos: 0, ut: 0 });
  openModal({
    title: 'Rentabilidad por proyecto', size: 'wide',
    body: `<div class="imp-sum"><div><small>Ingreso (sin IVA)</small><b>$${AGIS_money(tot.ing)}</b></div><div><small>Costos</small><b>$${AGIS_money(tot.cos)}</b></div><div><small>Utilidad</small><b>$${AGIS_money(tot.ut)}</b></div><div><small>Margen</small><b>${pctTxt(tot.ing ? tot.ut / tot.ing * 100 : null)}</b></div></div>
      <div class="table-wrap" style="margin-top:12px"><div class="table-scroll"><table class="dt rent-dt"><thead><tr><th>Proyecto</th><th class="r">Ingreso</th><th class="r">Material</th><th class="r">Máquina</th><th class="r">Gastos</th><th class="r">Utilidad</th><th class="r">Margen</th><th class="r">Presup.</th></tr></thead><tbody>
      ${ps.length ? ps.map(({ p, R }) => `<tr class="cob-row" data-gop="${esc(p.id)}"><td><div class="cname"><b>${esc(p.nombre)}</b><small>${esc(p.codigo)} · ${esc(p.clienteNombre || '')}</small></div></td><td class="r">$${AGIS_money(R.ingreso)}</td><td class="r">$${AGIS_money(R.material)}</td><td class="r">$${AGIS_money(R.maquina)}<small> ${R.horas}h</small></td><td class="r">$${AGIS_money(R.egresos)}</td><td class="r"><b class="${R.util < 0 ? 'neg' : ''}">$${AGIS_money(R.util)}</b></td><td class="r"><b class="${R.margen != null && R.margenPres != null && R.margen < R.margenPres - 5 ? 'neg' : ''}">${pctTxt(R.margen)}</b></td><td class="r">${pctTxt(R.margenPres)}</td></tr>`).join('') : '<tr><td colspan="8"><p class="meta-line" style="padding:14px">Sin proyectos con ingresos o costos registrados.</p></td></tr>'}
      </tbody></table></div></div>
      <p class="meta-line">Material: trabajos de Control Producción con material asignado + salidas de inventario al proyecto, a costo promedio. Máquina: horas × tarifa. Gastos: egresos de Fiscal y facturas de proveedor ligados al proyecto. «Presup.» es el margen de los conceptos que tienen costo capturado en el presupuesto; en rojo si el real está más de 5 puntos abajo.</p>`,
    foot: `<button class="btn" data-x>Cerrar</button>`,
    onMount(m, close) { m.addEventListener('click', e => { const g = e.target.closest('[data-gop]'); if (g && can('proyectos')) { close(); go('proyectos'); setTimeout(() => openProject(g.dataset.gop), 60); } }); }
  });
}

/* ================= SEGUIMIENTO de presupuestos ================= */
/* b.seg = { estado: enviado|aceptado|rechazado, enviado: fecha, respuesta: fecha, motivo, proximo: fecha, notas: [{fecha, nota, by}] }
   Aceptado automático: si está en Cobranza o ligado a un proyecto. Vencido: enviado sin respuesta y pasó la vigencia. */
const SEG_DIAS = 3;
const SEG_EST = {
  borrador: { l: 'Sin enviar', c: '#64748b', bg: '#f2f4f7' }, enviado: { l: 'Enviado', c: '#1d4ed8', bg: '#eef3ff' }, seguimiento: { l: 'Dar seguimiento', c: '#b45309', bg: '#fff4e5' },
  aceptado: { l: 'Aceptado', c: '#15803d', bg: '#ecfdf3' }, rechazado: { l: 'Rechazado', c: '#be1e1e', bg: '#fef1f1' }, vencido: { l: 'Vencido', c: '#9aa1ad', bg: '#f5f6f8' }
};
const MOTIVOS_RECHAZO = ['Precio', 'Tiempo de entrega', 'Eligió otro proveedor', 'Proyecto cancelado / pospuesto', 'Sin respuesta', 'Otro'];
const segPill = k => `<span class="cob-pill" style="--cc:${SEG_EST[k].c};--cb:${SEG_EST[k].bg}">${SEG_EST[k].l}</span>`;
function budSeg(b) {
  const s = b.seg || {}, today = todayISO();
  const auto = !!(cobMap()[b.id] && !cobMap()[b.id].cancelado) || !!(b.proyectoId && projById(b.proyectoId) && projById(b.proyectoId).estatus !== 'prospecto');
  let k = s.estado === 'rechazado' ? 'rechazado' : s.estado === 'aceptado' || auto ? 'aceptado' : s.estado === 'enviado' ? 'enviado' : 'borrador';
  const dias = s.enviado && k === 'enviado' ? Math.max(0, daysFrom(s.enviado)) : 0;
  if (k === 'enviado') {
    if (b.vigenciaHasta && b.vigenciaHasta < today) k = 'vencido';
    else if ((s.proximo && s.proximo <= today) || (!s.proximo && dias >= SEG_DIAS)) k = 'seguimiento';
  }
  return { k, dias, s, auto: auto && s.estado !== 'rechazado' };
}
const budPend = () => Store.data.presupuestos.filter(b => budSeg(b).k === 'seguimiento');
function budBadge() { prospBadge(); }
function markBudgetSent(b) {
  const s = b.seg = b.seg || {};
  if (s.estado === 'aceptado' || s.estado === 'rechazado') return;
  s.estado = 'enviado'; s.enviado = s.enviado || todayISO(); s.proximo = addDaysISO(todayISO(), SEG_DIAS);
  (s.notas = s.notas || []).push({ fecha: todayISO(), nota: 'Enviado por correo', by: ME.username });
  Store.save('presupuestos'); drawBudgets(); budBadge();
}
/* Diálogo de seguimiento de un presupuesto */
function segDialog(id, onDone) {
  const b = Store.data.presupuestos.find(x => x.id === id); if (!b) return;
  const S = budSeg(b), s = { ...(b.seg || {}) }, cl = Store.data.clientes.find(c => c.id === b.clienteId) || {};
  const wa = waNumber(cl.telefono);
  const waTxt = encodeURIComponent(`Hola ${cl.nombre || ''}, ¿pudiste revisar la propuesta ${b.folio || ''}${b.titulo ? ' para ' + b.titulo : ''}? Quedo atento a cualquier duda. Saludos, TRIDI MX`);
  let est = s.estado || (S.auto ? 'aceptado' : 'borrador');
  openModal({
    title: `Seguimiento · ${b.folio || 'Sin folio'}`,
    body: `<div class="imp-head">${ICON.cash}<div><b>${esc(b.clienteNombre || 'Sin cliente')}</b><small>${esc(b.titulo || '')} · ${fmtDate(b.fecha)} · vigente hasta ${fmtDate(b.vigenciaHasta)}</small></div><b class="imp-tot">$${AGIS_money(b.total)} ${esc(b.moneda || '')}</b></div>
      ${S.auto ? '<p class="meta-line">✓ Marcado como aceptado automáticamente (está en Cobranza o ligado a un proyecto).</p>' : ''}
      <div class="field" style="margin-top:12px"><label>Estado</label><div class="seg" id="sgEst">${['borrador', 'enviado', 'aceptado', 'rechazado'].map(k => `<button type="button" data-e="${k}">${SEG_EST[k].l}</button>`).join('')}</div></div>
      <div class="grid3">
        <div class="field sg-env"><label>Enviado el</label><input class="input" type="date" id="sgF" value="${esc(s.enviado || '')}"></div>
        <div class="field sg-env"><label>Próximo seguimiento</label><input class="input" type="date" id="sgP" value="${esc(s.proximo || '')}"></div>
        <div class="field sg-resp"><label>Respuesta el</label><input class="input" type="date" id="sgR" value="${esc(s.respuesta || '')}"></div>
        <div class="field sg-rech"><label>Motivo</label><select class="input" id="sgM"><option value="">Elegir…</option>${MOTIVOS_RECHAZO.map(x => `<option ${s.motivo === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      </div>
      <div class="sec-h" style="margin-top:8px"><h2>Bitácora</h2>${wa ? `<a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${waTxt}">${ICON.wa}WhatsApp al cliente</a>` : ''}</div>
      <div class="sg-log">${(s.notas || []).slice().reverse().map(n => `<div><span class="mono">${fmtDate(n.fecha)}</span><span>${esc(n.nota)}</span><small>${esc(n.by || '')}</small></div>`).join('') || '<p class="meta-line">Sin notas.</p>'}</div>
      <div class="sg-add"><input class="input" id="sgN" maxlength="200" placeholder="Ej. Llamé, lo revisa con su jefe el jueves"></div>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}Guardar</button>`,
    onMount(m, close) {
      const ui = () => {
        $$('#sgEst [data-e]', m).forEach(x => x.classList.toggle('on', x.dataset.e === est));
        $$('.sg-env', m).forEach(x => x.style.display = est === 'borrador' ? 'none' : '');
        m.querySelector('.sg-env + .sg-env').style.display = est === 'enviado' ? '' : 'none';
        m.querySelector('.sg-resp').style.display = est === 'aceptado' || est === 'rechazado' ? '' : 'none';
        m.querySelector('.sg-rech').style.display = est === 'rechazado' ? '' : 'none';
      };
      m.querySelector('#sgEst').onclick = e => { const x = e.target.closest('[data-e]'); if (!x) return; est = x.dataset.e;
        if (est === 'enviado') { if (!m.querySelector('#sgF').value) m.querySelector('#sgF').value = todayISO(); if (!m.querySelector('#sgP').value) m.querySelector('#sgP').value = addDaysISO(todayISO(), SEG_DIAS); }
        if ((est === 'aceptado' || est === 'rechazado') && !m.querySelector('#sgR').value) m.querySelector('#sgR').value = todayISO();
        ui(); };
      ui();
      m.querySelector('[data-save]').onclick = () => {
        const prev = (b.seg || {}).estado, n = m.querySelector('#sgN').value.trim();
        if (est === 'rechazado' && !m.querySelector('#sgM').value) { m.querySelector('#sgM').classList.add('invalid'); return toast('Elige el motivo del rechazo', true); }
        const seg = b.seg = { ...(b.seg || {}), estado: est === 'borrador' ? '' : est, enviado: est === 'borrador' ? '' : m.querySelector('#sgF').value || todayISO(), proximo: est === 'enviado' ? m.querySelector('#sgP').value : '', respuesta: est === 'aceptado' || est === 'rechazado' ? m.querySelector('#sgR').value || todayISO() : '', motivo: est === 'rechazado' ? m.querySelector('#sgM').value : '' };
        seg.notas = seg.notas || [];
        if (prev !== seg.estado && seg.estado) seg.notas.push({ fecha: todayISO(), nota: `Estado: ${SEG_EST[seg.estado].l}${seg.motivo ? ' (' + seg.motivo + ')' : ''}`, by: ME.username });
        if (n) seg.notas.push({ fecha: todayISO(), nota: n, by: ME.username });
        Store.save('presupuestos'); close(); toast('Seguimiento guardado'); drawBudgets(); budBadge(); onDone && onDone();
      };
    }
  });
}
/* Tablero de seguimiento: tasa de cierre, monto en negociación, pendientes */
const SG = { tab: 'abiertos' };
function segBoard() {
  const all = Store.data.presupuestos.map(b => ({ b, S: budSeg(b) }));
  const desde = addDaysISO(todayISO(), -90);
  const dec = all.filter(x => ['aceptado', 'rechazado'].includes(x.S.k) && String(x.S.s.respuesta || x.b.fecha) >= desde);
  const acc = dec.filter(x => x.S.k === 'aceptado');
  const tasa = dec.length ? acc.length / dec.length * 100 : null;
  const abiertos = all.filter(x => ['enviado', 'seguimiento'].includes(x.S.k));
  const neg = abiertos.reduce((a, x) => a + (x.b.moneda === 'USD' ? 0 : +x.b.total || 0), 0);
  const resp = all.filter(x => x.S.s.enviado && x.S.s.respuesta).map(x => Math.max(0, (parseD(x.S.s.respuesta) - parseD(x.S.s.enviado)) / 864e5));
  const motivos = {}; all.filter(x => x.S.k === 'rechazado').forEach(x => { const k = x.S.s.motivo || 'Sin motivo'; motivos[k] = (motivos[k] || 0) + 1; });
  const tabs = [
    { k: 'abiertos', l: 'En negociación', f: x => ['enviado', 'seguimiento'].includes(x.S.k) },
    { k: 'seguimiento', l: 'Dar seguimiento', f: x => x.S.k === 'seguimiento' },
    { k: 'borrador', l: 'Sin enviar', f: x => x.S.k === 'borrador' },
    { k: 'aceptado', l: 'Aceptados', f: x => x.S.k === 'aceptado' },
    { k: 'rechazado', l: 'Rechazados', f: x => x.S.k === 'rechazado' },
    { k: 'vencido', l: 'Vencidos', f: x => x.S.k === 'vencido' },
    { k: 'todos', l: 'Todos', f: () => true }
  ];
  const body = () => {
    const tab = tabs.find(t => t.k === SG.tab) || tabs[0];
    const list = all.filter(tab.f).sort((a, b) => String(a.S.s.proximo || a.b.fecha).localeCompare(String(b.S.s.proximo || b.b.fecha)));
    return `<div class="tabs">${tabs.map(t => `<button class="tab ${t.k === tab.k ? 'on' : ''}" data-sgtab="${t.k}">${t.l} <span class="badge">${pad(all.filter(t.f).length)}</span></button>`).join('')}</div>
      <div class="table-wrap"><div class="table-scroll"><table class="dt"><thead><tr><th>Folio</th><th>Cliente</th><th class="r">Total</th><th>Enviado</th><th>Próximo</th><th>Estado</th><th></th></tr></thead><tbody>
      ${list.length ? list.map(({ b, S }) => `<tr class="cob-row" data-sg="${esc(b.id)}"><td><div class="cname"><b class="mono">${esc(b.folio || '—')}</b><small>${esc(b.titulo || '')}</small></div></td><td>${esc(b.clienteNombre || '—')}</td><td class="r money">$${AGIS_money(b.total)}</td>
        <td>${S.s.enviado ? fmtDate(S.s.enviado) + (S.dias ? `<small class="meta-line"> · hace ${S.dias} d</small>` : '') : '—'}</td><td>${S.s.proximo && ['enviado', 'seguimiento'].includes(S.k) ? fmtDate(S.s.proximo) : S.s.motivo ? `<small>${esc(S.s.motivo)}</small>` : '—'}</td><td>${segPill(S.k)}</td><td class="r"><button class="btn sm ghost" data-sg="${esc(b.id)}">Seguimiento</button></td></tr>`).join('') : '<tr><td colspan="7"><p class="meta-line" style="padding:14px">Nada en esta vista.</p></td></tr>'}
      </tbody></table></div></div>`;
  };
  openModal({
    title: 'Seguimiento de presupuestos', size: 'wide',
    body: `<div class="imp-sum"><div><small>Tasa de cierre (90 días)</small><b>${tasa == null ? '—' : Math.round(tasa) + '%'}</b></div><div><small>En negociación</small><b>$${AGIS_money(neg)}</b></div><div><small>Por dar seguimiento</small><b>${all.filter(x => x.S.k === 'seguimiento').length}</b></div><div><small>Respuesta promedio</small><b>${resp.length ? Math.round(resp.reduce((a, x) => a + x, 0) / resp.length) + ' días' : '—'}</b></div></div>
      ${Object.keys(motivos).length ? `<p class="meta-line" style="margin-top:8px">Motivos de rechazo: ${Object.entries(motivos).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${esc(k)} (${n})`).join(' · ')}</p>` : ''}
      <div id="sgBody" style="margin-top:10px">${body()}</div>
      <p class="meta-line">Se marcan como «Enviado» al mandarlos por correo desde el Gestor; «Aceptado» en automático al pasarlos a Cobranza o ligarlos a un proyecto. Sin fecha de próximo seguimiento, se avisa a los ${SEG_DIAS} días del envío.</p>`,
    foot: `<button class="btn" data-x>Cerrar</button>`,
    onMount(m) {
      m.addEventListener('click', e => {
        const t = e.target.closest('[data-sgtab]'); if (t) { SG.tab = t.dataset.sgtab; m.querySelector('#sgBody').innerHTML = body(); return; }
        const r = e.target.closest('[data-sg]'); if (r) return segDialog(r.dataset.sg, () => { all.splice(0, all.length, ...Store.data.presupuestos.map(b => ({ b, S: budSeg(b) }))); m.querySelector('#sgBody').innerHTML = body(); });
      });
    }
  });
}

/* ================= Visor de archivos dentro de la app =================
   En iPhone (app instalada en inicio) abrir un PDF navegaba fuera de la app y al volver quedaba la pantalla negra.
   Ahora los adjuntos de correo y documentos (/api/docs) se abren aquí: PDF con pdf.js, imágenes y texto; lo demás se comparte o descarga. */
let pdfjsP = null;
function loadPdfJs() {
  if (!pdfjsP) pdfjsP = import('/vendor/pdfjs/pdf.min.mjs').then(lib => { lib.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs'; return lib; }).catch(e => { pdfjsP = null; throw new Error('No se pudo cargar el visor de PDF'); });
  return pdfjsP;
}
function sniffKind(name, bytes) {
  const ext = (/\.([a-z0-9]+)$/i.exec(name || '') || [])[1]?.toLowerCase() || '';
  const h = String.fromCharCode(...bytes.slice(0, 8));
  if (h.startsWith('%PDF') || ext === 'pdf') return { k: 'pdf', mime: 'application/pdf' };
  if (/^\x89PNG/.test(h) || ext === 'png') return { k: 'img', mime: 'image/png' };
  if (/^\xff\xd8\xff/.test(h) || /^jpe?g$/.test(ext)) return { k: 'img', mime: 'image/jpeg' };
  if (/^GIF8/.test(h) || ext === 'gif') return { k: 'img', mime: 'image/gif' };
  if (/^RIFF/.test(h) && ext === 'webp' || ext === 'webp') return { k: 'img', mime: 'image/webp' };
  if (['xml', 'txt', 'csv', 'json', 'log'].includes(ext) || h.startsWith('<?xml')) return { k: 'txt', mime: ext === 'csv' ? 'text/csv' : ext === 'json' ? 'application/json' : 'text/plain' };
  const M = { doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', zip: 'application/zip' };
  return { k: 'other', mime: M[ext] || 'application/octet-stream' };
}
async function fileViewer(url, name) {
  const ov = document.createElement('div'); ov.className = 'fv'; ov.setAttribute('role', 'dialog');
  ov.innerHTML = `<div class="fv-bar"><button class="fv-btn" data-fvx aria-label="Cerrar">${ICON.x}</button><b class="fv-name">${esc(name || 'Archivo')}</b><span class="fv-acts"></span></div><div class="fv-body"><div class="fv-msg">Cargando…</div></div>`;
  document.body.appendChild(ov); document.body.classList.add('fv-open');
  let objUrl = '', closed = false;
  const close = () => { if (closed) return; closed = true; ov.remove(); document.body.classList.remove('fv-open'); if (objUrl) setTimeout(() => URL.revokeObjectURL(objUrl), 1000); document.removeEventListener('keydown', key); window.removeEventListener('popstate', pop); if (history.state && history.state.fv) history.back(); };
  const key = e => { if (e.key === 'Escape') close(); };
  const pop = () => { if (!closed) { closed = true; ov.remove(); document.body.classList.remove('fv-open'); document.removeEventListener('keydown', key); window.removeEventListener('popstate', pop); } };
  document.addEventListener('keydown', key); history.pushState({ fv: 1 }, ''); window.addEventListener('popstate', pop);
  ov.querySelector('[data-fvx]').onclick = close;
  const body = ov.querySelector('.fv-body'), msg = t => { body.innerHTML = `<div class="fv-msg">${t}</div>`; };
  try {
    let buf;
    if (url instanceof Blob) buf = new Uint8Array(await url.arrayBuffer());
    else {
      const r = await fetch(url, { credentials: 'same-origin' });
      if (r.status === 401) { close(); return sessionExpired(); }
      if (!r.ok) throw new Error(r.status === 404 || r.status === 410 ? 'El archivo ya no existe' : 'No se pudo abrir el archivo');
      buf = new Uint8Array(await r.arrayBuffer());
    }
    const kind = sniffKind(name, buf);
    const blob = new Blob([buf], { type: kind.mime }); objUrl = URL.createObjectURL(blob);
    const file = new File([blob], name || 'archivo', { type: kind.mime });
    const canShare = navigator.canShare && navigator.canShare({ files: [file] });
    ov.querySelector('.fv-acts').innerHTML = `${canShare ? `<button class="fv-btn" data-fvsh title="Compartir / guardar">${ICON.share}<span>Compartir</span></button>` : ''}<a class="fv-btn" href="${objUrl}" download="${esc(name || 'archivo')}" title="Descargar">${ICON.download}<span>Descargar</span></a>`;
    const sh = ov.querySelector('[data-fvsh]'); if (sh) sh.onclick = () => navigator.share({ files: [file], title: name }).catch(() => {});
    if (closed) return;
    if (kind.k === 'img') { body.innerHTML = `<img class="fv-img" src="${objUrl}" alt="${esc(name || '')}">`; return; }
    if (kind.k === 'txt') { const t = new TextDecoder('utf-8').decode(buf); body.innerHTML = `<pre class="fv-pre">${esc(t.length > 400000 ? t.slice(0, 400000) + '\n…' : t)}</pre>`; return; }
    if (kind.k !== 'pdf') { msg(`${ICON.receipt}<b>${esc(name || 'Archivo')}</b><span>Este tipo de archivo no se puede ver aquí.</span><span>${canShare ? 'Usa «Compartir» para abrirlo en otra app o guardarlo en Archivos.' : 'Usa «Descargar».'}</span>`); return; }
    const lib = await loadPdfJs(); if (closed) return;
    const pdf = await lib.getDocument({ data: buf, isEvalSupported: false }).promise; if (closed) return;
    body.innerHTML = `<div class="fv-pages"></div><div class="fv-count">${pdf.numPages} página${pdf.numPages > 1 ? 's' : ''}</div>`;
    const pages = body.querySelector('.fv-pages'), W = Math.min(body.clientWidth - 16, 980), dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (let i = 1; i <= Math.min(pdf.numPages, 60); i++) {
      if (closed) return;
      const pg = await pdf.getPage(i), vp0 = pg.getViewport({ scale: 1 }), sc = W / vp0.width, vp = pg.getViewport({ scale: sc * dpr });
      const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; cv.style.width = Math.round(vp.width / dpr) + 'px'; cv.style.height = Math.round(vp.height / dpr) + 'px';
      pages.appendChild(cv);
      await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
    }
    if (pdf.numPages > 60) pages.insertAdjacentHTML('beforeend', '<div class="fv-msg">Se muestran las primeras 60 páginas. Descárgalo para verlo completo.</div>');
  } catch (e) { if (!closed) msg(`<b>${esc(e.message)}</b>`); }
}
/* Intercepta enlaces a adjuntos y documentos para abrirlos en el visor */
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const href = a.getAttribute('href');
  if (!/^\/api\/(docs\/[a-f0-9]+|mail\/msg\/[^/]+\/att\/\d+)$/.test(href)) return;
  e.preventDefault();
  const name = a.dataset.name || (a.querySelector('b') && a.querySelector('b').textContent) || a.getAttribute('title') || a.textContent.trim() || 'archivo';
  fileViewer(href, name.trim().slice(0, 140));
});

/* ================= Presupuestos a clientes no registrados (prospectos) =================
   PB.prospecto = { nombre, empresa, email, telefono, rfc } mientras no exista en Clientes.
   Al guardar se pregunta: dar de alta, ligar a un cliente existente, o decidir después (aviso en campana, Monitor y la lista). */
function prospSync() { const p = PB.prospecto || {}; PB.clienteNombre = (p.empresa || p.nombre || '').trim(); PB.clienteRfc = (p.rfc || '').trim(); if (p.rfc && !RFC_GENERICOS.includes(p.rfc) && RFC_RE.test(p.rfc)) { PB.personaMoral = p.rfc.length === 12; const ck = $('[data-bchk=personaMoral]'); if (ck) ck.checked = PB.personaMoral; drawBudgetTotals(); } }
function drawProsp(focus) {
  const box = $('#prospBox'); if (!box) return;
  const on = !!(PB.prospecto && !PB.clienteId); box.hidden = !on;
  if (!on) return;
  $$('[data-pr]', box).forEach(el => { el.value = PB.prospecto[el.dataset.pr] || ''; });
  if (focus) $('[data-pr=nombre]', box).focus();
}
const prospPend = () => Store.data.presupuestos.filter(b => b.prospecto && !b.clienteId);
function prospBadge() { /* aviso del menú Presupuesto: seguimiento + clientes sin registrar */
  const el = $('.sb-item[data-mod=presupuesto]'); if (!el) return;
  const n = can('presupuesto') ? budPend().length + prospPend().length : 0;
  let bd = el.querySelector('.sb-badge');
  if (!n) { if (bd) bd.remove(); return; }
  if (!bd) { bd = document.createElement('span'); bd.className = 'sb-badge'; el.appendChild(bd); }
  bd.textContent = n; bd.title = [budPend().length && `${budPend().length} por dar seguimiento`, prospPend().length && `${prospPend().length} con cliente sin registrar`].filter(Boolean).join(' · ');
}
function prospMatches(p) {
  const em = String(p.email || '').toLowerCase().trim(), rfc = String(p.rfc || '').toUpperCase().trim(), tel = String(p.telefono || '').replace(/\D/g, '').slice(-10);
  const tk = nameTokens([p.nombre, p.empresa].join(' '));
  return Store.data.clientes.map(c => {
    let sc = 0;
    if (rfc && !RFC_GENERICOS.includes(rfc) && c.rfc === rfc) sc += 100;
    if (em && String(c.email || '').toLowerCase().split(/[,;\s]+/).includes(em)) sc += 80;
    if (tel.length === 10 && String(c.telefono || '').replace(/\D/g, '').slice(-10) === tel) sc += 60;
    const ct = new Set([...nameTokens(c.nombre), ...nameTokens(c.razonSocial)]), hit = tk.filter(t => ct.has(t)).length;
    if (hit) sc += hit * 15;
    return { c, sc };
  }).filter(x => x.sc >= 30).sort((a, b) => b.sc - a.sc).slice(0, 5);
}
async function prospNotify(b) {
  try {
    const dir = await Api.directory().catch(() => []);
    const to = [...new Set([ME.username, ...dir.filter(u => u.role === 'admin' || (u.modules || []).includes('presupuesto')).map(u => u.username)])];
    await Api.notif.send({ to, title: `Cliente por registrar · ${b.folio || 'presupuesto'}`, body: `${b.prospecto.empresa || b.prospecto.nombre}${b.prospecto.email ? ' · ' + b.prospecto.email : ''}${b.prospecto.telefono ? ' · ' + b.prospecto.telefono : ''} — decide si lo das de alta en Clientes.`, link: { type: 'budget', id: b.id } });
    refreshNotifs();
  } catch (e) {}
}
/* Liga el presupuesto (y su borrador abierto) a un cliente */
function prospLink(b, cli) {
  b.clienteId = cli.id; b.clienteNombre = cli.nombre; b.prospDecision = 'registrado';
  if (b.data) { b.data.clienteId = cli.id; b.data.clienteNombre = cli.nombre; b.data.clienteRfc = cli.rfc || b.data.clienteRfc || ''; b.data.prospecto = null; }
  const prev = b.prospecto; b.prospecto = null;
  if (PB && PB.savedId === b.id) { PB.clienteId = cli.id; PB.clienteNombre = cli.nombre; PB.clienteRfc = cli.rfc || PB.clienteRfc; PB.prospecto = null; snapBudget(); saveBudgetDraft(); }
  Store.save('presupuestos');
  // quita los avisos de la campana de este presupuesto
  NOTIFS.filter(n => n.link && n.link.type === 'budget' && n.link.id === b.id).forEach(n => Api.notif.remove(n.id).catch(() => {}));
  NOTIFS = NOTIFS.filter(n => !(n.link && n.link.type === 'budget' && n.link.id === b.id)); drawBell(); drawNotifPanel();
  if (current === 'presupuesto' && PB && PB.savedId === b.id) renderPresupuesto($('#stage')); else drawBudgets();
  prospBadge();
  return prev;
}
function prospDecide(id, fromSave) {
  const b = Store.data.presupuestos.find(x => x.id === id); if (!b) return;
  if (!b.prospecto || b.clienteId) return toast('Este presupuesto ya tiene cliente registrado');
  const p = b.prospecto, M = prospMatches(p);
  let mode = M.length && M[0].sc >= 60 ? 'exist' : 'alta';
  openModal({
    title: 'Cliente no registrado', size: 'narrow',
    body: `<div class="imp-head">${ICON.user || ICON.cash}<div><b>${esc(p.empresa || p.nombre)}</b><small>${esc([p.empresa && p.nombre, p.email, p.telefono, p.rfc].filter(Boolean).join(' · ') || 'Sin datos de contacto')}</small></div></div>
      <p class="meta-line" style="margin-top:10px">${fromSave ? `El presupuesto <b>${esc(b.folio || '')}</b> se guardó. ` : `Presupuesto <b>${esc(b.folio || '')}</b> · $${AGIS_money(b.total)}. `}¿Qué hacemos con este cliente?</p>
      <div class="seg" id="prMode" style="margin:10px 0"><button type="button" data-m="alta">Dar de alta</button>${M.length ? '<button type="button" data-m="exist">Ya existe</button>' : ''}</div>
      <div data-show="alta"><p class="meta-line">Se crea en Clientes con estos datos y queda marcado «por completar» (régimen, C.P., etc.).</p></div>
      ${M.length ? `<div data-show="exist" class="field"><label>Ligar a</label><select class="input" id="prCli">${M.map(x => `<option value="${esc(x.c.id)}">${esc(clientLabel(x.c))}</option>`).join('')}</select><small class="meta-line">Coincidencias por RFC, correo, teléfono o nombre.</small></div>` : ''}`,
    foot: `<button class="btn left" data-later>Decidir después</button><button class="btn primary" data-ok>${ICON.save}<span id="prOkTxt">Dar de alta</span></button>`,
    onMount(m, close) {
      const ui = () => { $$('#prMode [data-m]', m).forEach(x => x.classList.toggle('on', x.dataset.m === mode)); $$('[data-show]', m).forEach(x => x.style.display = x.dataset.show === mode ? '' : 'none'); m.querySelector('#prOkTxt').textContent = mode === 'exist' ? 'Ligar al cliente' : 'Dar de alta'; };
      m.querySelector('#prMode').onclick = e => { const x = e.target.closest('[data-m]'); if (x) { mode = x.dataset.m; ui(); } }; ui();
      m.querySelector('[data-later]').onclick = () => {
        const first = b.prospDecision !== 'despues'; b.prospDecision = 'despues'; Store.save('presupuestos'); close(); drawBudgets(); prospBadge();
        if (first) prospNotify(b);
        toast('Listo: te queda el aviso en la campana y en la lista');
      };
      m.querySelector('[data-ok]').onclick = () => {
        let cli;
        if (mode === 'exist') { cli = Store.data.clientes.find(c => c.id === m.querySelector('#prCli').value); if (!cli) return; }
        else {
          const rfc = String(p.rfc || '').toUpperCase().trim();
          if (rfc && !RFC_RE.test(rfc)) return toast('El RFC del cliente nuevo no tiene formato válido; corrígelo en el presupuesto o déjalo vacío', true);
          const dup = rfc && !RFC_GENERICOS.includes(rfc) && Store.data.clientes.find(k => k.rfc === rfc);
          if (dup) { toast(`El RFC ya es de ${dup.nombre}; se ligó a ese cliente`); cli = dup; }
          else {
            const now = new Date().toISOString(), nom = (p.nombre || p.empresa || '').trim();
            const tiene = { nombre: nom, rfc, razonSocial: p.empresa || '', email: p.email || '', telefono: p.telefono || '' };
            const falt = CLI_FIELDS.filter(x => !tiene[x.k]).map(x => x.l);
            cli = { id: nextClientId(), creado: now, modificado: now, nombre: nom, rfc, razonSocial: p.empresa || '', regimen: '', cp: '', email: p.email || '', telefono: p.telefono || '', notas: falt.length ? `⚠ Por completar (alta desde presupuesto ${b.folio || ''}): ${falt.join(', ')}.` : `Alta desde presupuesto ${b.folio || ''}.`, porCompletar: !!falt.length, pendientes: falt, demo: false };
            Store.data.clientes.unshift(cli); Store.save('clientes');
          }
        }
        // otros presupuestos del mismo prospecto (mismo correo o nombre)
        const same = prospPend().filter(x => x.id !== b.id && ((p.email && x.prospecto.email && x.prospecto.email.toLowerCase() === p.email.toLowerCase()) || normKey(x.prospecto.nombre) === normKey(p.nombre)));
        prospLink(b, cli); same.forEach(x => prospLink(x, cli));
        close(); toast(mode === 'exist' ? `Presupuesto ligado a ${cli.nombre}` : `${cli.nombre} dado de alta en Clientes${same.length ? ` · ${same.length + 1} presupuestos ligados` : ''}`);
      };
    }
  });
}

/* ================= Respaldos (solo admin) ================= */
async function apiJ(path, method = 'GET', body) {
  const r = await fetch(path, { method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401) { sessionExpired(); throw new Error('Sesión expirada'); }
  if (!r.ok) throw new Error(d.error || 'Error ' + r.status);
  return d;
}
async function backupDialog() {
  let S; try { S = await apiJ('/api/backup/status'); } catch (e) { return toast(e.message, true); }
  const L = S.last, sz = S.sizes;
  const lastTxt = !L ? '<span class="chip warn">Aún no se ha enviado ningún respaldo</span>'
    : L.ok ? `<span class="chip ok">✓ ${fmtDate(L.day)} · ${esc(L.reason)}</span><small class="meta-line">${fmtBytes(L.dbBytes)} de base + ${L.files} archivo${L.files === 1 ? '' : 's'} nuevo${L.files === 1 ? '' : 's'} · ${L.mails} correo${L.mails === 1 ? '' : 's'} a ${esc(L.to)}</small>`
    : `<span class="chip bad">Falló: ${esc(L.error || '')}</span><small class="meta-line">Se reintenta cada hora. Último exitoso: ${L.day ? fmtDate(L.day) : '—'}</small>`;
  openModal({
    title: 'Respaldos',
    body: `<div class="bk-sizes"><div><small>Base de datos</small><b>${fmtBytes(sz.db)}</b></div><div><small>Archivos (PDF, XML, comprobantes)</small><b>${fmtBytes(sz.files)}</b><span>${sz.nFiles} archivos</span></div></div>
      <div class="sec-h" style="margin-top:14px"><h2>Último respaldo por correo</h2></div><div class="bk-last">${lastTxt}</div>
      ${S.mail ? '' : '<p class="imp-warn">' + ICON.lock + 'El correo no está configurado (MAIL_USER / MAIL_PASS): no se pueden enviar respaldos.</p>'}
      <div class="sec-h" style="margin-top:14px"><h2>Configuración</h2></div>
      <div class="grid2">
        <div class="field span2"><label>Enviar a</label><input class="input" id="bkTo" type="email" value="${esc(S.cfg.to || '')}" placeholder="correo@ejemplo.com"><small class="meta-line">Usa un correo distinto al de Hostinger (p. ej. Gmail) para que el respaldo quede fuera del servidor.</small></div>
        <div class="field"><label>Hora diaria (CDMX)</label><input class="input" id="bkH" type="time" value="${esc(S.cfg.hora || '03:00')}"></div>
        <label class="tq-check" style="align-self:end"><input type="checkbox" id="bkOn" ${S.cfg.activo ? 'checked' : ''}><span>Respaldo diario activo</span></label>
      </div>
      <p class="meta-line">Cada día se envía la base completa comprimida y los archivos nuevos desde el respaldo anterior (en partes de 18 MB si hace falta). El correo incluye las instrucciones para restaurar.</p>`,
    foot: `<a class="btn left" href="/api/backup/download">${ICON.download}Descargar completo</a><button class="btn" data-run>${ICON.receipt}Enviar ahora</button><button class="btn primary" data-save>${ICON.save}Guardar</button>`,
    onMount(m, close) {
      const cfg = () => ({ to: m.querySelector('#bkTo').value.trim(), hora: m.querySelector('#bkH').value || '03:00', activo: m.querySelector('#bkOn').checked });
      m.querySelector('[data-save]').onclick = async () => { try { await apiJ('/api/backup/config', 'PUT', cfg()); toast('Configuración de respaldo guardada'); close(); } catch (e) { toast(e.message, true); } };
      m.querySelector('[data-run]').onclick = async e => {
        const b = e.currentTarget; b.disabled = true; b.textContent = 'Enviando…';
        try { await apiJ('/api/backup/config', 'PUT', cfg()); const r = await apiJ('/api/backup/run', 'POST', {}); toast(`Respaldo enviado a ${r.to} (${r.mails} correo${r.mails > 1 ? 's' : ''})`); close(); }
        catch (err) { toast(err.message, true); b.disabled = false; b.innerHTML = ICON.receipt + 'Enviar ahora'; }
      };
    }
  });
}

/* ================= Módulos en construcción ================= */
const SOON_INFO = {
  fiscal: { t: 'Fiscal', d: 'Ingresos y egresos (de TRIDI Finanzas), IVA trasladado y acreditable, retenciones, estimado de ISR RESICO, ventas con y sin factura, factura global y timbrado CFDI 4.0 vía PAC.', f: 'Fase 3' }
};
function renderSoon(stage, k) {
  const m = SOON_INFO[k];
  stage.innerHTML = `<section class="card soon-card"><span class="soon-ico">${ICON[MODULES.find(x => x.k === k).icon]}</span><span class="soon-tag">${esc(m.f)} · en construcción</span><h2>${esc(m.t)}</h2><p>${esc(m.d)}</p></section>`;
}

/* ================= CONTROL DE PRODUCCIÓN (scheduler v8 integrado) ================= */
function renderProduccion(stage) {
  stage.innerHTML = `<section class="prod-wrap">
    <div class="prod-bar">${isAdmin() ? `<button class="btn sm ghost" data-pimport>${ICON.download}Importar del scheduler anterior</button>` : ''}<a class="btn sm" href="/produccion/" target="_blank" rel="noopener">${ICON.open}Abrir en pestaña</a></div>
    <iframe class="prod-frame" src="/produccion/" title="Control de Producción"></iframe></section>`;
  const b = stage.querySelector('[data-pimport]'); if (b) b.onclick = prodImport;
}
function renderTaller(stage) {
  stage.innerHTML = `<section class="card soon-card"><span class="soon-ico">${ICON.eye}</span><span class="soon-tag">Vista para TV / monitor</span><h2>Pantalla del taller</h2><p>Muestra en tiempo real la ocupación de cada máquina. Ábrela en el navegador de la TV del taller e inicia sesión con un usuario que tenga el permiso «Pantalla del taller».</p><p style="margin-top:18px"><a class="btn primary" href="/produccion/pantalla" target="_blank" rel="noopener">${ICON.open}Abrir pantalla</a></p></section>`;
}
function prodImport() {
  openModal({
    title: 'Importar del scheduler anterior', size: 'narrow',
    body: `<p class="meta-line">Sube los archivos de la carpeta <b>data/</b> del scheduler v8 (volumen <code>/app/data</code>). Lo actual se respalda antes de reemplazar.</p>
      <div class="field"><label>jobs.json (trabajos)</label><input type="file" class="input" accept=".json,application/json" id="impJobs"></div>
      <div class="field"><label>config.json (máquinas y horario)</label><input type="file" class="input" accept=".json,application/json" id="impCfg"></div>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-go>${ICON.save}Importar</button>`,
    onMount(m, close) {
      const read = inp => new Promise((res, rej) => { const f = inp.files[0]; if (!f) return res(undefined); const fr = new FileReader(); fr.onload = () => { try { res(JSON.parse(fr.result)); } catch (e) { rej(new Error(f.name + ' no es un JSON válido')); } }; fr.readAsText(f); });
      m.querySelector('[data-go]').onclick = async () => {
        try {
          const jobs = await read(m.querySelector('#impJobs')), config = await read(m.querySelector('#impCfg'));
          if (jobs === undefined && config === undefined) return toast('Elige al menos un archivo', true);
          const r = await fetch('/api/prod/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jobs, config }) });
          const d = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(d.error || 'No se pudo importar');
          close(); toast(`Importado: ${d.jobs} trabajos`); const fr = $('.prod-frame'); if (fr) fr.src = fr.src;
        } catch (e) { toast(e.message, true); }
      };
    }
  });
}

/* ================= MONITOR (solo administradores) ================= */
let monTimer = null, monAt = null;
function vigenciaDias(txt) { const m = /(\d+)/.exec(txt || ''); return m ? +m[1] : 30; }
function monitorData() {
  const t = todayISO();
  const activos = Store.data.proyectos.filter(p => p.estatus !== 'cerrado');
  const enCurso = activos.filter(p => p.estatus === 'en_curso' || p.estatus === 'adicionales');
  const cards = []; Store.data.board.columns.forEach(col => col.cards.forEach(k => cards.push({ col, card: k, done: !!(k.done || col.done) })));
  const vencidas = cards.filter(x => !x.done && x.card.fecha && x.card.fecha < t);
  const hoy = cards.filter(x => x.card.fecha === t).sort((a, b) => String(a.card.hora || '').localeCompare(String(b.card.hora || '')));
  const porVencer = Store.data.presupuestos.filter(b => !(b.proyectoId && projById(b.proyectoId))).map(b => {
    const exp = new Date(parseD(b.fecha)); exp.setDate(exp.getDate() + vigenciaDias(b.data && b.data.vigencia));
    return { b, dias: daysBetween(t, localISO(exp)) };
  }).filter(x => x.dias >= 0 && x.dias <= 7);
  const pcT = { MXN: 0, USD: 0 }; Store.data.proyectos.forEach(p => { const x = projSaldo(p); pcT.MXN += x.MXN; pcT.USD += x.USD; });
  const porCobrar = pcT.MXN, porCobrarUSD = pcT.USD;
  const avgProg = enCurso.length ? Math.round(enCurso.reduce((a, p) => a + projProgress(p).value, 0) / enCurso.length) : 0;
  const alerts = [];
  activos.forEach(p => { const h = projHealth(p); if (h.k === 'bad' || h.k === 'warn') alerts.push({ lvl: h.k, t: p.nombre, d: h.l, go: () => openProject(p.id) }); });
  activos.forEach(p => { if (p.estatus === 'en_curso') { const last = projCards(p.id).reduce((a, x) => (x.card.updated || x.card.created || '') > a ? (x.card.updated || x.card.created || '') : a, p.updated || p.created || ''); if (last && daysBetween(localISO(new Date(last)), t) > 10) alerts.push({ lvl: 'warn', t: p.nombre, d: `Sin movimiento hace ${daysBetween(localISO(new Date(last)), t)} días`, go: () => openProject(p.id) }); } });
  vencidas.slice(0, 20).forEach(x => alerts.push({ lvl: 'bad', t: x.card.title, d: `Actividad vencida (${fmtShort(x.card.fecha)}) · ${x.col.name}`, go: () => openCard(x.card.id) }));
  prospPend().forEach(b => alerts.push({ lvl: 'warn', t: b.folio, d: `Cliente sin registrar: ${b.prospecto.empresa || b.prospecto.nombre}`, go: () => prospDecide(b.id) }));
  budPend().forEach(b => alerts.push({ lvl: 'warn', t: b.folio, d: `Dar seguimiento al presupuesto${b.clienteNombre ? ' de ' + b.clienteNombre : ''}`, go: () => segDialog(b.id) }));
  if (can('inventario')) invLow().forEach(it => alerts.push({ lvl: invEstado(it) === 'agotado' ? 'bad' : 'warn', t: invLabel(it), d: `${INV_EST[invEstado(it)].l}: quedan ${fmtQty(invStock(it), it.unidad)}`, go: () => { go('inventario'); setTimeout(() => invDetail(it.id), 80); } }));
  porVencer.forEach(x => alerts.push({ lvl: 'warn', t: x.b.folio, d: x.dias === 0 ? 'Presupuesto vence hoy' : `Presupuesto vence en ${x.dias} día${x.dias > 1 ? 's' : ''}`, go: () => openBudget(x.b.id) }));
  return { activos, enCurso, vencidas, hoy, porVencer, porCobrar, porCobrarUSD, avgProg, alerts };
}
function renderMonitor(stage) {
  stage.innerHTML = `<section id="monitor" class="monitor"></section>`;
  drawMonitor();
  clearInterval(monTimer);
  monTimer = setInterval(async () => { if (current !== 'monitor') { clearInterval(monTimer); return; } if (document.visibilityState !== 'visible' || modalStack.length) return; try { await Store.reload(); } catch (e) {} drawMonitor(); }, 30000);
}
function drawMonitor() {
  const el = $('#monitor'); if (!el) return;
  monAt = new Date();
  const D = monitorData();
  const hc = { ok: '#15803d', warn: '#b7791f', bad: '#be1e1e', idle: '#94a3b8' };
  const byPerson = {};
  D.hoy.forEach(x => ((x.card.responsables || []).length ? x.card.responsables : ['Sin asignar']).forEach(n => (byPerson[n] = byPerson[n] || []).push(x)));
  el.innerHTML = `
    <div class="mon-head">
      <div><h1>Monitor</h1><p>Actualizado ${pad(monAt.getHours())}:${pad(monAt.getMinutes())} · se refresca cada 30 s</p></div>
      <div class="actions">${isAdmin() ? `<button class="btn" data-act="mbackup">${ICON.save}Respaldos</button>` : ''}<button class="btn" data-act="mrefresh">${ICON.reset}Actualizar</button><button class="btn primary" data-act="mtv">${document.body.classList.contains('tv') ? ICON.x + 'Salir de modo TV' : ICON.open + 'Modo TV'}</button></div>
    </div>
    <div class="kpis">
      <div class="kpi"><small>Proyectos activos</small><b>${D.activos.length}</b><span>${D.enCurso.length} en curso</span></div>
      <div class="kpi"><small>Avance promedio</small><b>${D.avgProg}%</b><span>proyectos en curso</span></div>
      <div class="kpi ${D.vencidas.length ? 'bad' : ''}"><small>Actividades vencidas</small><b>${D.vencidas.length}</b><span>sin marcar como Lista</span></div>
      <div class="kpi ${D.porVencer.length ? 'warn' : ''}"><small>Presupuestos por vencer</small><b>${D.porVencer.length}</b><span>próximos 7 días</span></div>
      <div class="kpi"><small>Por cobrar</small><b>$${AGIS_money(D.porCobrar).replace(/\.\d+$/, '')}</b><span>${D.porCobrarUSD ? '+ US$' + AGIS_money(D.porCobrarUSD).replace(/\.\d+$/, '') + ' · ' : ''}saldo en Cobranza</span></div>
    </div>
    <div class="mon-grid">
      <div class="mon-projects">${D.activos.length ? D.activos.map(p => {
        const pr = projProgress(p), h = projHealth(p), dev = deviation(p), inc = projIncidents(p).filter(x => !x.resuelta).length;
        return `<article class="mtile" data-pid="${p.id}" style="--hc:${hc[h.k]}">
          <div class="mt-h"><b>${esc(p.nombre)}</b><small>${esc(p.clienteNombre || '')}</small></div>
          <div class="mt-body">${donut(pr.value, 96, hc[h.k])}
            <div class="mt-info">
              <div><span>Inicio</span><b>${p.fechaInicio ? fmtShort(p.fechaInicio) : '—'}</b></div>
              <div><span>Fin</span><b>${p.fechaFin ? fmtShort(p.fechaFin) : '—'}</b></div>
              <div><span>Original</span><b>${p.fechaFinBase ? fmtShort(p.fechaFinBase) : '—'}${dev ? ` <em class="${dev > 0 ? 'late' : ''}">${dev > 0 ? '+' : ''}${dev}d</em>` : ''}</b></div>
            </div></div>
          <div class="mt-foot"><span>${pr.done}/${pr.total} actividades${pr.manual ? ' · manual' : ''}</span><span>${inc ? inc + ' incid.' : 'Sin incidencias'}</span></div>
          <div class="mt-status"><i></i>${esc(h.l)}</div>
        </article>`; }).join('') : `<div class="empty">${ICON.folder}<b>Sin proyectos activos</b>Crea proyectos en el módulo Proyectos.</div>`}</div>
      <aside class="mon-side">
        <div class="card"><div class="card-h"><h2>Alertas</h2><span class="badge">${D.alerts.length}</span></div>
          <div class="alerts">${D.alerts.length ? D.alerts.map((a, i) => `<div class="alert a-${a.lvl}" data-al="${i}"><i></i><span><b>${esc(a.t)}</b><small>${esc(a.d)}</small></span></div>`).join('') : '<p class="meta-line">Todo en orden.</p>'}</div></div>
        <div class="card"><div class="card-h"><h2>Equipo hoy</h2><span class="meta-line">${fmtLong(todayISO())}</span></div>
          <div class="today">${Object.keys(byPerson).length ? Object.entries(byPerson).map(([n, xs]) => `<div class="tp"><span class="avatar" style="background:${hashColor(n)}">${esc(initials(n))}</span><div><b>${esc(n)}</b>${xs.map(x => `<small>${x.card.hora ? esc(x.card.hora) + ' · ' : ''}${esc(x.card.title)}${x.card.proyectoId && projById(x.card.proyectoId) ? ' · ' + esc(projById(x.card.proyectoId).codigo) : (x.card.clienteTxt || clientName(x.card.clienteId) ? ' · ' + esc(clientName(x.card.clienteId) || x.card.clienteTxt) : '')}</small>`).join('')}</div></div>`).join('') : '<p class="meta-line">Sin actividades programadas para hoy.</p>'}</div></div>
      </aside>
    </div>`;
  el.onclick = async e => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'mrefresh') { try { await Store.reload(); } catch (_) {} drawMonitor(); toast('Monitor actualizado'); return; }
    if (a === 'mtv') { toggleTV(); return; }
    if (a === 'mbackup') return backupDialog();
    const t = e.target.closest('[data-pid]'); if (t) { exitTV(); openProject(t.dataset.pid); return; }
    const al = e.target.closest('[data-al]'); if (al) { exitTV(); D.alerts[+al.dataset.al].go(); }
  };
}
function toggleTV() {
  if (document.body.classList.contains('tv')) return exitTV();
  document.body.classList.add('tv');
  try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); } catch (e) {}
  drawMonitor();
}
function exitTV() {
  if (!document.body.classList.contains('tv')) return;
  document.body.classList.remove('tv');
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
  drawMonitor();
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('tv')) { document.body.classList.remove('tv'); drawMonitor(); } });

/* ================= PRESUPUESTO (propuesta comercial TRIDI MX) ================= */
const BANK = {
  banco: 'BBVA BANCOMER', titular: 'BRENDA GUTIERREZ ALDACO',
  mxnCuenta: '157 078 5171', mxnClabe: '012 180 01570785171 4',
  usdCuenta: '', usdClabe: '',
  correo: 'contacto@tridimx.tech', tel: '55 7335 2169',
  contacto: 'contacto@tridimx.tech · 55 7335 2169'
};
const RET_ISR_RESICO = 1.25; // % de ISR que retiene una persona moral a una persona física en RESICO
const VIGENCIA_DIAS = 15;
const NOTAS_DEFAULT = cur => [
  `Precios en ${cur === 'USD' ? 'Dólares (USD)' : 'Pesos MXN (MXN)'}, pagaderos al día de facturación.`,
  `Vigencia de cotización: ${VIGENCIA_DIAS} días naturales.`
];
const OBS_DEFAULT = NOTAS_DEFAULT('MXN');
const SECCIONES_DEF = ['Impresión 3D', 'Grabado láser', 'Corte láser', 'DTF UV', 'Promocionales', 'Modelado / diseño', 'Envío'];
const UNIDADES_DEF = ['PZA', 'LOTE', 'SERVICIO', 'HORA', 'JUEGO', 'KIT'];
const CAT_DEF = { secciones: SECCIONES_DEF, unidades: UNIDADES_DEF, sistemas: SERVICIOS, catIngreso: CAT_ING_DEF, catEgreso: CAT_EGR_DEF, cuentas: CUENTAS_DEF, formasPago: FORMAS_PAGO };
const catList = k => (Store.data.catalogos && Array.isArray(Store.data.catalogos[k]) ? Store.data.catalogos[k] : CAT_DEF[k] || []);
const r2 = n => Math.round((+n || 0) * 100) / 100;
const addDaysISO = (iso, n) => { const d = parseD(iso) || new Date(); d.setDate(d.getDate() + n); return localISO(d); };
/* Precio unitario = (Costo + Mano de obra) × (1 + Indirectos %) × (1 + Margen %) */
function calcPU(p) { return r2(((+p.costo || 0) + (+p.manoObra || 0)) * (1 + (+p.indirectos || 0) / 100) * (1 + (+p.margen || 0) / 100)); }
/* Administración de catálogos (solo admin) */
function catalogManager(key, title, onDone) {
  if (!isAdmin()) return;
  let items = [...catList(key)];
  openModal({
    title, size: 'narrow',
    body: `<p class="meta-line">Solo los administradores pueden modificar esta lista. Los presupuestos ya guardados no cambian.</p>
      <div class="cat-list" id="catList"></div>
      <div class="cat-add"><input class="input" id="catNew" placeholder="Nuevo elemento" maxlength="40"><button type="button" class="btn" id="catAddBtn">${ICON.plus}Agregar</button></div>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}Guardar lista</button>`,
    onMount(m, close) {
      const list = m.querySelector('#catList');
      const draw = () => {
        list.innerHTML = items.map((t, i) => `<div class="cat-row"><input class="input" data-ci="${i}" value="${esc(t)}" maxlength="40"><button type="button" class="icon-btn" data-cu="${i}" title="Subir" ${i === 0 ? 'disabled style="opacity:.3"' : ''}>${ICON.up}</button><button type="button" class="icon-btn danger" data-cd="${i}" title="Eliminar">${ICON.trash}</button></div>`).join('') || '<span class="meta-line">La lista está vacía.</span>';
      };
      draw();
      list.addEventListener('input', e => { const i = e.target.dataset.ci; if (i !== undefined) items[+i] = e.target.value; });
      list.addEventListener('click', e => {
        const d = e.target.closest('[data-cd]'); if (d) { items.splice(+d.dataset.cd, 1); draw(); return; }
        const u = e.target.closest('[data-cu]'); if (u) { const i = +u.dataset.cu; if (i > 0) { [items[i - 1], items[i]] = [items[i], items[i - 1]]; draw(); } }
      });
      const add = () => { const inp = m.querySelector('#catNew'), v = inp.value.trim(); if (!v) return; if (items.some(x => x.toLowerCase() === v.toLowerCase())) return toast('Ya existe en la lista', true); items.push(v); inp.value = ''; draw(); inp.focus(); };
      m.querySelector('#catAddBtn').onclick = add;
      m.querySelector('#catNew').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
      m.querySelector('[data-save]').onclick = () => {
        const clean = [...new Set(items.map(x => x.trim()).filter(Boolean))];
        if (!clean.length) return toast('La lista no puede quedar vacía', true);
        Store.data.catalogos = { ...(Store.data.catalogos || {}), [key]: clean };
        Store.save('catalogos'); close(); toast('Lista actualizada'); onDone && onDone();
      };
    }
  });
}
function newBudget() {
  const f = todayISO();
  return {
    folio: '', rev: 0, clienteId: '', clienteNombre: '', contacto: '', fecha: f, vigenciaHasta: addDaysISO(f, VIGENCIA_DIAS),
    obra: '', lugar: 'Ciudad de México, CDMX', prefijo: '',
    moneda: 'MXN', iva: 16, personaMoral: false, partidas: [],
    observaciones: NOTAS_DEFAULT('MXN'), banco: { ...BANK }, savedId: null
  };
}
let PB = null, budgetSnap = '';
const budgetDirty = () => !!PB && JSON.stringify(PB) !== budgetSnap;
const snapBudget = () => { budgetSnap = PB ? JSON.stringify(PB) : ''; };
/* Si hay cambios sin guardar en el presupuesto, pregunta antes de salir */
function guardBudget(cb) {
  if (current !== 'presupuesto' || !budgetDirty()) return cb();
  let went = false;
  openModal({
    title: 'Cambios sin guardar', size: '',
    onClose: () => { if (!went && current === 'presupuesto' && location.hash !== '#presupuesto') { try { history.replaceState(null, '', '#presupuesto'); } catch (e) {} } },
    body: `<p>El presupuesto <b>${esc(PB.folio || PB.obra || 'en edición')}</b> tiene cambios que no se han guardado.</p>`,
    foot: `<button class="btn danger left" data-discard>Descartar cambios</button><button class="btn" data-x>Cancelar</button><button class="btn primary" data-savego>${ICON.save}Guardar y continuar</button>`,
    onMount(m, close) {
      m.querySelector('[data-discard]').onclick = () => { went = true; close(); snapBudget(); cb(); };
      m.querySelector('[data-savego]').onclick = () => { went = true; close(); setTimeout(() => { if (saveBudget(true)) cb(); else if (location.hash !== '#presupuesto') { try { history.replaceState(null, '', '#presupuesto'); } catch (e) {} } }, 190); };
    }
  });
}
window.addEventListener('beforeunload', e => { if (current === 'presupuesto' && budgetDirty()) { e.preventDefault(); e.returnValue = ''; } });
const saveBudgetDraft = debounce(() => { try { localStorage.setItem('tridi-budget-draft', JSON.stringify(PB)); } catch (_) {} }, 400);
const curFmt = (n, cur) => '$' + AGIS_money(n) + ' ' + (cur || PB.moneda);
/* Prefijo de 2 letras: iniciales del proyecto (o del cliente). "PROMOCIONALES DEWA" → DW */
function budgetPrefix() {
  if (String(PB.prefijo || '').trim()) return PB.prefijo.trim().toUpperCase().slice(0, 4);
  const stop = /^(promocionales|proyecto|evento|souvenirs?|de|la|el|los|las|y|para|del|s\.?a\.?|c\.?v\.?)$/i;
  const words = String(PB.obra || PB.clienteNombre || 'TRIDI').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  const main = words.filter(w => !stop.test(w));
  const w = main.length ? main : words;
  if (w.length >= 2) return (w[0][0] + w[1][0]);
  const x = (w[0] || 'TR').replace(/[AEIOU]/g, '');
  return ((w[0] || 'TR')[0] + (x[1] || w[0][1] || 'X')).slice(0, 2);
}
/* Folio: PP-ddmmaa-PRO-###-Rev.N  (### consecutivo por día) */
function suggestBudgetFolio() {
  const d = parseD(PB.fecha) || new Date();
  const ymd = `${pad(d.getDate())}${pad(d.getMonth() + 1)}${String(d.getFullYear()).slice(2)}`;
  const re = new RegExp(`-${ymd}-PRO-(\\d{3})`);
  const n = Store.data.presupuestos.filter(x => x.id !== PB.savedId && re.test(x.folio || '')).map(x => +re.exec(x.folio)[1]).reduce((a, b) => Math.max(a, b), 0) + 1;
  return `${budgetPrefix()}-${ymd}-PRO-${String(n).padStart(3, '0')}-Rev.${PB.rev || 0}`;
}
function renderPresupuesto(stage) {
  if (!PB) { PB = newBudget(); snapBudget(); }
  const clientes = [...Store.data.clientes].sort((a, b) => a.nombre.localeCompare(b.nombre));
  const bk = { ...BANK };
  stage.innerHTML = `
  <section id="presupuesto" class="rep-layout tq">
    <div>
      <div class="card tq-doc">
        <div class="tq-head">
          <img src="${window.AGIS_LOGOS ? AGIS_LOGOS.wordmark : ''}" alt="TRIDI MX">
          <div class="tq-tag">Impresión 3D · Grabado Láser · Artículos Promocionales</div>
        </div>
        <div class="tq-band">Propuesta comercial</div>
        ${PB.docOrigen ? `<div class="bi-src">${ICON.pdf}<span>${PB.importado && !PB.savedId ? '<b>Importado, sin guardar:</b> revisa y presiona Guardar · ' : 'Original: '}<a href="/api/docs/${esc(PB.docOrigen.id)}">${esc(PB.docOrigen.nombre)}</a></span></div>` : ''}
        <div class="grid2">
          <div class="field span2 tq-row1">
            <div class="field"><label>Folio</label><div style="display:flex;gap:6px"><input class="input mono" data-b="folio" placeholder="DW-111126-PRO-001-Rev.0"><button class="icon-btn" data-act="bfolio" title="Sugerir folio" style="height:42px;width:42px;border:1px solid var(--line);flex:none">${ICON.wand}</button></div></div>
            <div class="field"><label title="Opcional: iniciales del folio">Prefijo</label><input class="input mono" data-b="prefijo" maxlength="4" placeholder="Auto"></div>
            <div class="field"><label>Moneda</label><div class="seg" id="curSeg"><button type="button" data-cur="MXN">Pesos (MXN)</button><button type="button" data-cur="USD">Dólares (USD)</button></div></div>
          </div>
          <div class="field"><label>Cliente <span class="req">*</span></label><select class="input" data-b="clienteId"><option value="">Seleccionar cliente…</option><option value="__nuevo">＋ Cliente nuevo (sin registrar)</option>${clientes.map(c => `<option value="${esc(c.id)}">${esc(clientLabel(c))}</option>`).join('')}</select></div>
          <div class="field"><label>Proyecto <span class="req">*</span></label><input class="input" data-b="obra" placeholder="Ej. PROMOCIONALES DEWA"></div>
          <div class="field"><label>Fecha <span class="req">*</span></label><input class="input" type="date" data-b="fecha"></div>
          <div class="field"><label>Vigencia hasta <span class="req">*</span></label><input class="input" type="date" data-b="vigenciaHasta"></div>
          <div class="field span2 prosp-box" id="prospBox" hidden>
            <div class="prosp-h">${ICON.user || ''}<b>Cliente nuevo</b><small>Se guarda solo en este presupuesto. Al guardar decides si lo das de alta en Clientes o lo dejas para después.</small></div>
            <div class="grid2">
              <div class="field"><label>Nombre / contacto <span class="req">*</span></label><input class="input" data-pr="nombre" maxlength="100" placeholder="Ej. Ernesto Díaz"></div>
              <div class="field"><label>Empresa / razón social</label><input class="input" data-pr="empresa" maxlength="140"></div>
              <div class="field"><label>Correo</label><input class="input" type="email" data-pr="email" maxlength="120"></div>
              <div class="field"><label>Teléfono / WhatsApp</label><input class="input" type="tel" data-pr="telefono" maxlength="30"></div>
              <div class="field"><label>RFC</label><input class="input mono" data-pr="rfc" maxlength="13" placeholder="Opcional"></div>
            </div>
          </div>
          <div class="field span2"><label>Lugar</label><input class="input" data-b="lugar"></div>
          <div class="field span2"><label class="tq-check"><input type="checkbox" data-bchk="personaMoral"><span>El cliente es <b>persona moral</b> · aplicar retención de ISR ${RET_ISR_RESICO}% (RESICO)</span></label></div>
        </div>
      </div>

      <div class="card">
        <div class="sec-h"><span class="n">01</span><h2>Conceptos</h2><button class="btn sm primary" data-act="addpart">${ICON.plus}Agregar concepto</button></div>
        <div id="partList"></div>
      </div>

      <div class="card">
        <div class="sec-h"><span class="n">02</span><h2>Notas y condiciones</h2></div>
        <div class="bullets" id="obsList"></div>
        <p class="meta-line" id="retNote" style="margin:4px 0 0"></p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="btn sm ghost" data-act="addobs">${ICON.plus}Agregar nota</button><button class="btn sm ghost" data-act="resetobs">${ICON.reset}Restaurar notas</button></div>
      </div>

      <div class="card">
        <div class="sec-h"><span class="n">03</span><h2>Datos bancarios</h2><span class="meta-line">Informativo</span></div>
        <div class="bank-grid tq-bank">
          <div><small>Banco y titular</small><b>${esc(bk.banco)}</b><span>${esc(bk.titular)}</span></div>
          <div><small>Moneda nacional (MXN)</small><b>Cuenta ${esc(bk.mxnCuenta)}</b><span>CLABE ${esc(bk.mxnClabe)}</span></div>
          <div><small>Contacto</small><b>${esc(bk.correo)}</b><span>Tel. ${esc(bk.tel)}</span></div>
        </div>
      </div>
    </div>

    <aside class="rep-side">
      <div class="card">
        <b style="font-size:14px;display:block;margin-bottom:12px">Resumen</b>
        <div class="tot-rows">
          <div><span>Subtotal</span><b id="tSub"></b></div>
          <div id="tRetRow"><span>Retención ISR (${RET_ISR_RESICO}%)</span><b id="tRet" class="neg"></b></div>
          <div><span>IVA <input class="input iva-in" type="number" min="0" max="100" step="1" data-b="iva">%</span><b id="tIva"></b></div>
          <div class="tot-main"><span>Total</span><b id="tTot"></b></div>
        </div>
        <p class="tot-letras" id="tLetras"></p>
        <div class="int-sum" id="tInt"></div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px">
          <button class="btn primary" data-act="bpdf" style="justify-content:center;height:46px">${ICON.pdf}Generar PDF</button>
          <div style="display:flex;gap:8px"><button class="btn" data-act="bsave" style="flex:1;justify-content:center">${ICON.save}Guardar</button><button class="btn" data-act="bnew" style="flex:1;justify-content:center">${ICON.reset}Nuevo</button></div>
          ${can('correo') ? `<button class="btn" data-act="bmail" style="justify-content:center">${ICON.inbox}Enviar por correo</button>` : ''}
          <button class="btn ghost" data-act="bimport" style="justify-content:center">${ICON.download}Importar PDF anterior</button>
        </div>
      </div>
      <div class="card recent">
        <div class="bud-h"><button type="button" class="bud-tog" data-act="btog" aria-expanded="false"><b style="font-size:14px">Presupuestos guardados</b><span class="badge" id="budCount"></span><span class="bud-chev">${ICON.down}</span></button><button class="btn sm ghost" data-act="bsegb">${ICON.pulse}Seguimiento</button></div>
        <div class="bud-body"><div class="search bud-search">${ICON.search}<input class="input" id="budQ" placeholder="Buscar folio o cliente…"></div><div class="rep-list" id="budList"></div></div>
      </div>
    </aside>
  </section>`;
  const root = $('#presupuesto');
  $('#budQ').addEventListener('input', debounce(drawBudgets, 150));
  $$('[data-pr]', root).forEach(el => el.addEventListener('input', () => { PB.prospecto = PB.prospecto || {}; PB.prospecto[el.dataset.pr] = el.dataset.pr === 'rfc' ? el.value.toUpperCase().trim() : el.value; el.classList.remove('invalid'); prospSync(); saveBudgetDraft(); }));
  if (PB.prospecto && !PB.clienteId) { const sel = $('[data-b=clienteId]', root); setTimeout(() => { sel.value = '__nuevo'; drawProsp(); }, 0); }
  $$('[data-b]', root).forEach(el => { el.value = PB[el.dataset.b] ?? ''; });
  $$('[data-bchk]', root).forEach(el => { el.checked = !!PB[el.dataset.bchk]; });
  root.addEventListener('input', e => {
    const k = e.target.dataset.b;
    if (k) {
      PB[k] = k === 'iva' ? Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)) : e.target.value;
      e.target.classList.remove('invalid');
      saveBudgetDraft(); drawBudgetTotals();
    }
    const oi = e.target.dataset.oi;
    if (oi !== undefined) { PB.observaciones[+oi] = e.target.value; saveBudgetDraft(); }
  });
  root.addEventListener('change', e => {
    const k = e.target.dataset.b;
    if (k === 'clienteId' && e.target.value === '__nuevo') { PB.clienteId = ''; PB.prospecto = PB.prospecto || { nombre: '', empresa: '', email: '', telefono: '', rfc: '' }; prospSync(); drawProsp(true); saveBudgetDraft(); return; }
    if (k === 'clienteId' && e.target.value) { PB.prospecto = null; drawProsp(); }
    if (k === 'clienteId') { const c = Store.data.clientes.find(x => x.id === e.target.value); PB.clienteNombre = c ? c.nombre : ''; PB.clienteRfc = c ? (c.rfc || '') : ''; if (c && c.rfc && !RFC_GENERICOS.includes(c.rfc)) { PB.personaMoral = c.rfc.length === 12; const ck = $('[data-bchk=personaMoral]'); if (ck) ck.checked = PB.personaMoral; drawBudgetTotals(); } saveBudgetDraft(); }
    if (k === 'fecha' && PB.fecha) { PB.vigenciaHasta = addDaysISO(PB.fecha, VIGENCIA_DIAS); $('[data-b=vigenciaHasta]').value = PB.vigenciaHasta; saveBudgetDraft(); }
    const ck = e.target.dataset.bchk; if (ck) { PB[ck] = e.target.checked; saveBudgetDraft(); drawBudgetTotals(); }
  });
  root.addEventListener('click', e => {
    const cur = e.target.closest('[data-cur]'); if (cur) { const prev = NOTAS_DEFAULT(PB.moneda)[0]; PB.moneda = cur.dataset.cur; if (PB.observaciones[0] === prev) { PB.observaciones[0] = NOTAS_DEFAULT(PB.moneda)[0]; drawObs(); } saveBudgetDraft(); drawBudgetTotals(); return; }
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'bfolio') { PB.folio = suggestBudgetFolio(); $('[data-b=folio]').value = PB.folio; $('[data-b=folio]').classList.remove('invalid'); saveBudgetDraft(); return; }
    if (a === 'addpart') return partForm();
    if (a === 'addobs') { PB.observaciones.push(''); drawObs(); $$('#obsList textarea').pop().focus(); saveBudgetDraft(); return; }
    if (a === 'resetobs') { PB.observaciones = NOTAS_DEFAULT(PB.moneda); drawObs(); saveBudgetDraft(); return; }
    if (a === 'bpdf') return generateBudgetPDF();
    if (a === 'bmail') { if (!saveBudget(false)) return; const rec = Store.data.presupuestos.find(x => x.id === PB.savedId); return rec && emailBudget(rec); }
    if (a === 'bsave') return saveBudget(true);
    if (a === 'bnew') return resetBudget();
    if (a === 'bimport') return importBudgetPick();
    if (a === 'btog') { const c = e.target.closest('.card.recent'), on = !c.classList.contains('open'); c.classList.toggle('open', on); e.target.closest('[data-act]').setAttribute('aria-expanded', on); if (on) setTimeout(() => c.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); return; }
    const od = e.target.closest('[data-odel]'); if (od) { PB.observaciones.splice(+od.dataset.odel, 1); drawObs(); saveBudgetDraft(); return; }
    const pe = e.target.closest('[data-pedit]'); if (pe) return partForm(+pe.dataset.pedit);
    const pd = e.target.closest('[data-pdel]'); if (pd) return delPart(+pd.dataset.pdel);
    const pu = e.target.closest('[data-pup]'); if (pu) { const i = +pu.dataset.pup; if (i > 0) { [PB.partidas[i - 1], PB.partidas[i]] = [PB.partidas[i], PB.partidas[i - 1]]; drawParts(); saveBudgetDraft(); } return; }
    const bpr = e.target.closest('[data-bprosp]'); if (bpr) { e.stopPropagation(); return prospDecide(bpr.dataset.bprosp); }
    const bsg = e.target.closest('[data-bseg]'); if (bsg) { e.stopPropagation(); return segDialog(bsg.dataset.bseg); }
    if (e.target.closest('[data-act=bsegb]')) return segBoard();
    const bo = e.target.closest('[data-bopen]'); if (bo) return openBudget(bo.dataset.bopen);
    const bm = e.target.closest('[data-bmore]'); if (bm) return budgetMenu(bm);
  });
  drawParts(); drawObs(); drawBudgetTotals(); drawBudgets();
}
function drawParts() {
  const el = $('#partList'); if (!el) return;
  if (!PB.partidas.length) { el.innerHTML = `<div class="empty" style="padding:26px">${ICON.cash}<b>Sin conceptos</b>Agrega cada concepto con su unidad, cantidad, precio y una foto de referencia opcional.</div>`; drawBudgetTotals(); return; }
  el.innerHTML = '<div class="parts">' + PB.partidas.map((p, i) => {
    const imp = r2((+p.cantidad || 0) * (+p.precio || 0));
    return `<div class="part tq-part">
      <span class="part-code mono">${String(i + 1).padStart(3, '0')}</span>
      <span class="part-con">${esc(p.concepto)}${p.nota ? `<small class="part-int">${esc(p.nota)}</small>` : ''}${p.costo !== undefined ? `<small class="part-int">${ICON.lock.replace('width="20" height="20"', 'width="11" height="11"')} ${p.modo === 'directo' ? `Precio directo${(+p.costo || +p.manoObra) ? ` · Costo ${AGIS_money((+p.costo || 0) + (+p.manoObra || 0))} · margen real ${(+p.margen || 0).toFixed(2)}%` : ' · sin costo capturado'}` : `Costo ${AGIS_money(p.costo)} · M.O. ${AGIS_money(p.manoObra)} · Ind. ${+p.indirectos || 0}% · Margen ${+p.margen || 0}%`}</small>` : ''}</span>
      <span class="tq-thumb">${p.foto && p.foto.src ? `<img src="${p.foto.src}" alt="">` : ''}</span>
      <span class="part-q"><small>${esc(p.unidad || '')}</small>${AGIS_money(p.cantidad)} × ${AGIS_money(p.precio)}</span>
      <b class="part-imp">${AGIS_money(imp)}</b>
      <span class="acts"><button class="icon-btn" data-pup="${i}" title="Subir" ${i === 0 ? 'disabled style="opacity:.3"' : ''}>${ICON.up}</button><button class="icon-btn" data-pedit="${i}" title="Editar">${ICON.edit}</button><button class="icon-btn danger" data-pdel="${i}" title="Eliminar">${ICON.trash}</button></span>
    </div>`;
  }).join('') + '</div>';
  drawBudgetTotals();
}
function drawObs() {
  const el = $('#obsList'); if (!el) return;
  el.innerHTML = PB.observaciones.map((t, i) => `<div class="bullet-row"><span class="tri"></span><textarea class="input" rows="1" data-oi="${i}" placeholder="Nota o condición">${esc(t)}</textarea><button class="icon-btn danger" data-odel="${i}" title="Quitar" style="margin-top:4px">${ICON.x}</button></div>`).join('') || '<span class="meta-line">Sin notas.</span>';
}
function drawBudgetTotals() {
  if (!$('#tSub')) return;
  const t = AGIS_budgetTotals(PB);
  $('#tSub').textContent = curFmt(t.subtotal); $('#tIva').textContent = curFmt(t.iva); $('#tTot').textContent = curFmt(t.total);
  $('#tRet').textContent = '-' + curFmt(t.retIsr); $('#tRetRow').classList.toggle('hidden', !PB.personaMoral);
  $('#tLetras').textContent = AGIS_importeLetras(t.total, PB.moneda);
  $('#retNote').innerHTML = `${ICON.lock.replace('width="20" height="20"', 'width="11" height="11"')} El PDF incluye siempre la leyenda: <b>«Para personas morales favor de considerar la retención del ${RET_ISR_RESICO}% de ISR para RESICO»</b>.`;
  const conCosto = PB.partidas.filter(p => (+p.costo || 0) + (+p.manoObra || 0) > 0), sinCosto = PB.partidas.length - conCosto.length;
  const costo = conCosto.reduce((a, p) => a + (+p.cantidad || 0) * ((+p.costo || 0) + (+p.manoObra || 0)), 0);
  const ventaCC = conCosto.reduce((a, p) => a + r2((+p.cantidad || 0) * (+p.precio || 0)), 0);
  const hasInt = PB.partidas.some(p => p.costo !== undefined);
  const util = ventaCC - costo;
  $('#tInt').innerHTML = hasInt ? `<div class="int-h">${ICON.lock.replace('width="20" height="20"', 'width="12" height="12"')} Interno · no se imprime</div>
    <div><span>Costo directo (costo + M.O.)</span><b>${curFmt(costo)}</b></div>
    <div><span>Indirectos + utilidad</span><b>${curFmt(util)}</b></div>
    <div><span>% sobre venta</span><b>${ventaCC ? (util / ventaCC * 100).toFixed(1) + '%' : '—'}</b></div>
    ${sinCosto ? `<div><span class="meta-line">${sinCosto} concepto${sinCosto > 1 ? 's' : ''} con precio directo sin costo (no entra${sinCosto > 1 ? 'n' : ''} en este cálculo)</span></div>` : ''}` : '';
  $$('#curSeg button').forEach(b => b.classList.toggle('on', b.dataset.cur === PB.moneda));
}
/* Foto de referencia del concepto: se reduce a 900 px JPEG para no inflar la base */
async function partPhoto(file) {
  const r = await processImage(file);
  if (Math.max(r.w, r.h) <= 900) return { src: r.data, w: r.w, h: r.h };
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('formato')); i.src = r.data; });
  const sc = 900 / Math.max(r.w, r.h), w = Math.round(r.w * sc), h = Math.round(r.h * sc);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(img, 0, 0, w, h);
  return { src: cv.toDataURL('image/jpeg', 0.8), w, h };
}
function partForm(i) {
  const isNew = i === undefined;
  const prev = PB.partidas[PB.partidas.length - 1] || {};
  const p = isNew
    ? { seccion: prev.seccion || catList('secciones')[0], concepto: '', unidad: 'PZA', cantidad: 1, costo: '', manoObra: '', indirectos: prev.indirectos ?? '', margen: prev.margen ?? '', nota: '', foto: null, modo: prev.modo || 'costos' }
    : { ...PB.partidas[i] };
  if (!isNew && p.costo === undefined) { p.costo = p.precio; p.manoObra = 0; p.indirectos = 0; p.margen = 0; }
  let foto = p.foto || null;
  const opts = (key, cur) => { const l = catList(key); const all = cur && !l.some(x => x.toLowerCase() === String(cur).toLowerCase()) ? [...l, cur] : l; return all.map(x => `<option ${String(cur).toLowerCase() === x.toLowerCase() ? 'selected' : ''}>${esc(x)}</option>`).join(''); };
  const gear = key => isAdmin() ? `<button type="button" class="icon-btn" data-cat="${key}" title="Editar lista (admin)" style="height:42px;width:42px;border:1px solid var(--line);flex:none">${ICON.edit}</button>` : '';
  openModal({
    title: isNew ? 'Agregar concepto' : 'Editar concepto', size: 'wide',
    body: `<div class="grid2">
      <div class="field span2"><label>Concepto / descripción <span class="req">*</span></label><textarea class="input" name="concepto" rows="3" autofocus placeholder="Ej. Torre de bloques apilables, impreso en 3D. Incluye 21 piezas, personalizadas con logo…">${esc(p.concepto)}</textarea></div>
      <div class="field"><label>Unidad</label><div style="display:flex;gap:6px"><select class="input" name="unidad">${opts('unidades', p.unidad)}</select>${gear('unidades')}</div></div>
      <div class="field"><label>Cantidad <span class="req">*</span></label><input class="input" name="cantidad" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(p.cantidad)}"></div>
      <div class="field"><label>Línea de servicio <small class="meta-line">(interno, para reportes)</small></label><div style="display:flex;gap:6px"><select class="input" name="seccion">${opts('secciones', p.seccion)}</select>${gear('secciones')}</div></div>
      <div class="field"><label>Nota <small class="meta-line">(opcional, se imprime bajo la descripción)</small></label><input class="input" name="nota" value="${esc(p.nota || '')}" maxlength="160"></div>
      <div class="field span2"><label>Foto de referencia <small class="meta-line">(columna NOTAS del PDF)</small></label>
        <div class="tq-photo" id="fDrop"><div class="tq-photo-prev" id="fPrev" title="Haz clic, arrastra una imagen o pega con Ctrl+V"></div><div class="tq-photo-side"><div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn sm">${ICON.camera}<span>Elegir imagen</span><input type="file" accept="image/*" id="fIn" hidden></label><button type="button" class="btn sm ghost" id="fDel">${ICON.x}Quitar</button></div><small class="meta-line only-desk">o arrástrala aquí · pégala con <kbd>Ctrl</kbd>+<kbd>V</kbd></small></div></div></div>
      <div class="field span2 internal-box">
        <div class="internal-h">${ICON.lock}<b>Uso interno</b><span class="meta-line">No aparece en la propuesta impresa</span></div>
        <div class="seg pm-seg" id="pmSeg"><button type="button" data-pm="costos">Calcular desde costos</button><button type="button" data-pm="directo">Precio directo</button></div>
        <div class="grid2 pm-direct" id="pmDirect">
          <div class="field"><label>Precio unitario <span class="req">*</span></label><input class="input" name="precioD" type="number" min="0" step="0.01" inputmode="decimal" value="${p.precio ? esc(p.precio) : ''}" placeholder="0.00"></div>
          <div class="field"><label>o importe total al que quieres llegar</label><input class="input" name="importeD" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0.00"></div>
        </div>
        <div class="grid4">
          <div class="field"><label>Costo unitario <span class="req" id="costoReq">*</span></label><input class="input" name="costo" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(p.costo)}" placeholder="0.00"></div>
          <div class="field"><label>Mano de obra (unitaria)</label><input class="input" name="manoObra" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(p.manoObra)}" placeholder="0.00"></div>
          <div class="field"><label>Indirectos %</label><input class="input" name="indirectos" type="number" min="0" step="0.1" inputmode="decimal" value="${esc(p.indirectos)}" placeholder="0"></div>
          <div class="field" id="margenF"><label>Margen %</label><input class="input" name="margen" type="number" min="0" step="0.1" inputmode="decimal" value="${esc(p.margen)}" placeholder="0"></div>
        </div>
        <p class="formula" id="pFormula"></p>
      </div>
      <div class="field"><label>Precio unitario (${PB.moneda})</label><div class="ro-line strong" id="puPrev"></div></div>
      <div class="field"><label>Importe</label><div class="ro-line" id="impPrev"></div></div>
    </div>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${isNew ? 'Agregar' : 'Guardar'}</button>`,
    onMount(m, close) {
      const f = n => m.querySelector(`[name=${n}]`);
      const vals = () => ({ costo: parseFloat(f('costo').value) || 0, manoObra: parseFloat(f('manoObra').value) || 0, indirectos: parseFloat(f('indirectos').value) || 0, margen: parseFloat(f('margen').value) || 0 });
      let modo = p.modo === 'directo' ? 'directo' : 'costos';
      const qty = () => parseFloat(f('cantidad').value) || 0;
      const baseOf = v => (v.costo + v.manoObra) * (1 + v.indirectos / 100);
      /* margen exacto que lleva del costo al precio indicado */
      const margenReal = (v, pu) => { const b = baseOf(v); return b > 0 ? Math.round((pu / b - 1) * 1e4) / 100 : null; };
      const priceNow = () => modo === 'directo' ? r2(parseFloat(f('precioD').value) || 0) : calcPU(vals());
      const upd = () => {
        const v = vals(), pu = priceNow(), cd = v.costo + v.manoObra, conInd = r2(baseOf(v));
        m.querySelector('#puPrev').textContent = curFmt(pu);
        m.querySelector('#impPrev').textContent = curFmt(qty() * pu);
        if (modo === 'directo') {
          const mr = margenReal(v, pu);
          m.querySelector('#pFormula').innerHTML = mr === null ? 'Captura el costo (opcional) para ver el margen real de este precio.' : `Costo con indirectos <b>${AGIS_money(conInd)}</b> → precio <b>${AGIS_money(pu)}</b> = margen real <b class="${mr < 0 ? 'neg' : ''}">${mr.toFixed(2)}%</b> · utilidad <b>${AGIS_money(r2(pu - conInd))}</b> por ${esc(f('unidad').value || 'unidad').toLowerCase()} · <b>${AGIS_money(r2((pu - conInd) * qty()))}</b> en total`;
        } else m.querySelector('#pFormula').innerHTML = `(${AGIS_money(v.costo)} + ${AGIS_money(v.manoObra)}) = <b>${AGIS_money(cd)}</b> · +${v.indirectos}% indirectos = <b>${AGIS_money(conInd)}</b> · +${v.margen}% margen = <b>${AGIS_money(pu)}</b>`;
      };
      const setModo = k => {
        if (k === 'directo' && modo === 'costos' && !f('precioD').value) { const pu = calcPU(vals()); if (pu) f('precioD').value = pu.toFixed(2); }
        if (k === 'costos' && modo === 'directo') { const mr = margenReal(vals(), priceNow()); if (mr !== null) f('margen').value = mr; }
        modo = k;
        $$('#pmSeg button', m).forEach(b => b.classList.toggle('on', b.dataset.pm === modo));
        m.querySelector('#pmDirect').hidden = modo !== 'directo';
        m.querySelector('#margenF').style.display = modo === 'directo' ? 'none' : '';
        m.querySelector('#costoReq').hidden = modo === 'directo';
        f('importeD').value = modo === 'directo' && f('precioD').value ? r2((parseFloat(f('precioD').value) || 0) * qty()).toFixed(2) : '';
        upd();
      };
      m.querySelector('#pmSeg').onclick = e => { const b = e.target.closest('[data-pm]'); if (b) setModo(b.dataset.pm); };
      f('precioD').addEventListener('input', () => { f('importeD').value = f('precioD').value ? r2((parseFloat(f('precioD').value) || 0) * qty()).toFixed(2) : ''; upd(); });
      f('importeD').addEventListener('input', () => { const t = parseFloat(f('importeD').value) || 0, q = qty(); f('precioD').value = t && q ? (Math.round(t / q * 100) / 100).toFixed(2) : ''; upd(); });
      f('cantidad').addEventListener('input', () => { if (modo === 'directo' && f('importeD').value && document.activeElement !== f('precioD')) { const t = parseFloat(f('importeD').value) || 0, q = qty(); if (q) f('precioD').value = (Math.round(t / q * 100) / 100).toFixed(2); } });
      const drawFoto = () => { m.querySelector('#fPrev').innerHTML = foto && foto.src ? `<img src="${foto.src}" alt="">` : `<span>${ICON.camera}</span>`; m.querySelector('#fDel').hidden = !foto; };
      drawFoto();
      m.querySelector('#fIn').addEventListener('change', async e => {
        const file = e.target.files[0]; if (!file) return;
        try { foto = await partPhoto(file); drawFoto(); } catch (_) { toast('No se pudo leer la imagen', true); }
        e.target.value = '';
      });
      m.querySelector('#fDel').onclick = () => { foto = null; drawFoto(); };
      const setFile = async file => {
        if (!file || !/^image\//.test(file.type)) return toast('Suelta un archivo de imagen (JPG, PNG, WEBP)', true);
        try { foto = await partPhoto(file); drawFoto(); } catch (_) { toast('No se pudo leer la imagen', true); }
      };
      const drop = m.querySelector('#fDrop'), prev = m.querySelector('#fPrev');
      prev.onclick = () => m.querySelector('#fIn').click();
      drop.addEventListener('dragover', e => { if ([...(e.dataTransfer.types || [])].includes('Files')) { e.preventDefault(); drop.classList.add('over'); } });
      drop.addEventListener('dragleave', e => { if (!drop.contains(e.relatedTarget)) drop.classList.remove('over'); });
      drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); setFile([...e.dataTransfer.files].find(f => /^image\//.test(f.type)) || e.dataTransfer.files[0]); });
      const paste = e => { const it = [...((e.clipboardData || {}).items || [])].find(x => x.kind === 'file' && /^image\//.test(x.type)); if (it) { e.preventDefault(); setFile(it.getAsFile()); } };
      document.addEventListener('paste', paste);
      const obs = new MutationObserver(() => { if (!document.body.contains(m)) { document.removeEventListener('paste', paste); obs.disconnect(); } }); obs.observe(document.body, { childList: true, subtree: true });
      ['cantidad', 'costo', 'manoObra', 'indirectos', 'margen'].forEach(n => f(n).addEventListener('input', upd)); setModo(modo);
      m.addEventListener('click', e => {
        const g = e.target.closest('[data-cat]'); if (!g) return;
        const key = g.dataset.cat, sel = f(key === 'secciones' ? 'seccion' : 'unidad'), cur = sel.value;
        catalogManager(key, key === 'secciones' ? 'Líneas de servicio' : 'Unidades', () => { sel.innerHTML = opts(key, catList(key).includes(cur) ? cur : catList(key)[0]); });
      });
      m.querySelector('[data-save]').onclick = () => {
        const con = f('concepto').value.trim(), q = parseFloat(f('cantidad').value), v = vals();
        let bad = null;
        if (!con) bad = bad || f('concepto');
        if (!(q > 0)) bad = bad || f('cantidad');
        if (modo === 'costos' && (f('costo').value === '' || v.costo < 0)) bad = bad || f('costo');
        if (modo === 'directo' && !(priceNow() > 0)) bad = bad || f('precioD');
        if (v.costo < 0) bad = bad || f('costo');
        if (v.manoObra < 0) bad = bad || f('manoObra');
        if (bad) { bad.classList.add('invalid'); bad.focus(); return; }
        if (modo === 'directo') { const mr = margenReal(v, priceNow()); v.margen = mr === null ? 0 : mr; }
        const rec = { seccion: f('seccion').value, concepto: con, unidad: f('unidad').value, cantidad: q, nota: f('nota').value.trim(), foto, ...v, modo, precio: priceNow() };
        if (isNew) PB.partidas.push({ id: uid(), ...rec }); else PB.partidas[i] = { ...PB.partidas[i], ...rec };
        drawParts(); saveBudgetDraft(); close();
      };
    }
  });
}
async function delPart(i) {
  if (!await confirmDialog('Eliminar concepto', `¿Eliminar el concepto <b>${String(i + 1).padStart(3, '0')}</b>?`)) return;
  PB.partidas.splice(i, 1); drawParts(); saveBudgetDraft();
}
function validateBudget() {
  const miss = []; let first = null;
  const need = (cond, label, sel) => { if (!cond) { miss.push(label); const el = sel && $(sel); if (el) { el.classList.add('invalid'); first = first || el; } } };
  if (PB.prospecto && !PB.clienteId) need(String(PB.prospecto.nombre || '').trim(), 'Nombre del cliente nuevo', '[data-pr=nombre]');
  else need(PB.clienteId, 'Cliente', '[data-b=clienteId]');
  need(String(PB.obra || '').trim(), 'Proyecto', '[data-b=obra]');
  need(PB.fecha, 'Fecha', '[data-b=fecha]');
  need(PB.vigenciaHasta, 'Vigencia hasta', '[data-b=vigenciaHasta]');
  need(PB.partidas.length, '01 · Al menos un concepto', '#partList');
  if (!miss.length) return true;
  if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  openModal({ title: 'Faltan datos en el presupuesto', size: 'narrow', body: `<p>Para guardar o generar el PDF completa:</p><ul class="miss-list">${miss.map(m => `<li>${esc(m)}</li>`).join('')}</ul>`, foot: `<button class="btn primary" data-x>Entendido</button>` });
  return false;
}
let budBusy = false;
function saveBudget(notify) {
  if (budBusy || !validateBudget()) return false;
  if (!String(PB.folio || '').trim()) { PB.folio = suggestBudgetFolio(); const el = $('[data-b=folio]'); if (el) el.value = PB.folio; }
  const c = Store.data.clientes.find(x => x.id === PB.clienteId); if (c) { PB.clienteNombre = c.nombre; PB.clienteRfc = c.rfc || ''; }
  const t = AGIS_budgetTotals(PB);
  if (PB.clienteId) PB.prospecto = null; else if (PB.prospecto) prospSync();
  const rec = { id: PB.savedId || uid(), folio: PB.folio, fecha: PB.fecha, vigenciaHasta: PB.vigenciaHasta, clienteId: PB.clienteId, clienteNombre: PB.clienteNombre, titulo: PB.obra, prospecto: PB.prospecto ? { ...PB.prospecto } : null, subtotal: t.subtotal, iva: t.iva, retIsr: t.retIsr, total: t.total, moneda: PB.moneda, updated: new Date().toISOString(), by: ME.username, data: null };
  const old = Store.data.presupuestos.find(x => x.id === rec.id);
  if (old && old.proyectoId) rec.proyectoId = old.proyectoId;
  if (old && old.seg) rec.seg = old.seg;
  if (rec.prospecto && old && old.prospDecision) rec.prospDecision = old.prospDecision;
  PB.savedId = rec.id; rec.data = { ...PB };
  const i = Store.data.presupuestos.findIndex(x => x.id === rec.id);
  if (i >= 0) Store.data.presupuestos[i] = rec; else Store.data.presupuestos.unshift(rec);
  Store.save('presupuestos'); saveBudgetDraft(); drawBudgets(); snapBudget(); prospBadge();
  if (notify) toast('Presupuesto guardado');
  if (rec.prospecto && !rec.prospDecision) setTimeout(() => prospDecide(rec.id, true), 250);
  return true;
}
async function makeBudgetPDF(d) {
  if (!window.jspdf || !window.jspdf.jsPDF) throw new Error('No se pudo cargar el generador de PDF (revisa la conexión)');
  await loadPdfFonts();
  const c = Store.data.clientes.find(x => x.id === d.clienteId);
  return buildBudgetPDF({ ...d, clienteRfc: (c && c.rfc) || d.clienteRfc || '', banco: { ...BANK } }, { jsPDF: window.jspdf.jsPDF, logos: window.AGIS_LOGOS, fonts: window.AGIS_PDF_FONTS });
}
const budgetFile = f => `TRIDI MX ${(f || 'Presupuesto')}`.replace(/[^\w\-. ]+/g, '_') + '.pdf';
async function generateBudgetPDF() {
  if (budBusy) return;
  if (!saveBudget(false)) return;
  budBusy = true;
  const btn = $('[data-act=bpdf]'); if (btn) { btn.disabled = true; btn.lastChild.textContent = 'Generando…'; }
  try { savePDF(await makeBudgetPDF(PB), budgetFile(PB.folio)); toast('PDF generado: ' + budgetFile(PB.folio)); }
  catch (e) { console.error(e); toast(e.message || 'Error al generar el PDF', true); }
  finally { budBusy = false; if (btn) { btn.disabled = false; btn.lastChild.textContent = 'Generar PDF'; } }
}
async function resetBudget() {
  guardBudget(() => { PB = newBudget(); snapBudget(); saveBudgetDraft(); renderPresupuesto($('#stage')); });
}
function drawBudgets() {
  const el = $('#budList'); if (!el) return;
  const cnt = $('#budCount'); if (cnt) cnt.textContent = Store.data.presupuestos.length;
  const q = normKey(($('#budQ') || {}).value || '');
  const list = Store.data.presupuestos.filter(b => !q || normKey([b.folio, b.clienteNombre, b.titulo].join(' ')).includes(q));
  el.innerHTML = list.length ? list.map(b => `
    <div class="rep-item">
      <span class="est" style="background:#e6f8f3;color:#1a8f79">${ICON.cash.replace('width="20" height="20"', 'width="15" height="15"')}</span>
      <div class="info" data-bopen="${b.id}" style="cursor:pointer"><b>${esc(b.folio || 'Sin folio')}</b><small>${fmtDate(b.fecha)} · ${esc(b.clienteNombre || '')} · $${AGIS_money(b.total)} ${esc(b.moneda || '')}</small><span class="bud-seg" data-bseg="${b.id}">${segPill(budSeg(b).k)}</span>${b.prospecto && !b.clienteId ? `<span class="bud-seg" data-bprosp="${b.id}"><span class="cob-pill" style="--cc:#b45309;--cb:#fff4e5">Cliente por registrar</span></span>` : ''}</div>
      <button class="icon-btn" data-bmore="${b.id}">${ICON.more}</button>
    </div>`).join('') : `<div class="meta-line" style="padding:8px">${q ? 'Sin resultados.' : 'Aún no hay presupuestos guardados.'}</div>`;
}
function openBudget(id) {
  const b = Store.data.presupuestos.find(x => x.id === id); if (!b || !b.data) return toast('El presupuesto ya no existe', true);
  const doOpen = () => {
    PB = { ...newBudget(), ...b.data, savedId: b.id }; snapBudget(); saveBudgetDraft();
    if (current === 'presupuesto') renderPresupuesto($('#stage')); else go('presupuesto', { keepBudget: true });
    toast('Presupuesto abierto: ' + (b.folio || ''));
    if (window.innerWidth <= 1100) window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  if (current === 'presupuesto' && PB && PB.savedId !== id) guardBudget(doOpen); else if (current === 'presupuesto' && PB && PB.savedId === id) { renderPresupuesto($('#stage')); } else doOpen();
}
function budgetMenu(btn) {
  const id = btn.dataset.bmore, b = Store.data.presupuestos.find(x => x.id === id);
  popMenu(btn, [
    { label: 'Abrir / editar', icon: 'open', run: () => openBudget(id) },
    { label: 'Seguimiento…', icon: 'pulse', run: () => segDialog(id) },
    { label: 'Descargar PDF', icon: 'download', run: async () => { try { savePDF(await makeBudgetPDF(b.data), budgetFile(b.folio)); } catch (e) { toast(e.message || 'Error al generar el PDF', true); } } },
    ...(can('correo') ? [{ label: 'Enviar por correo', icon: 'inbox', run: () => emailBudget(b) }] : []),
    ...(can('cobranza') ? [{ label: cobMap()[id] ? 'Ver en Cobranza' : 'Aprobado · enviar a Cobranza', icon: 'wallet', run: () => guardBudget(() => { if (!cobMap()[id]) { addToCobranza(id); toast('Agregado a Cobranza'); } go('cobranza'); setTimeout(() => cobDetail(id), 80); }) }] : []),
    ...(can('proyectos') ? [{ label: b.proyectoId && Store.data.proyectos.some(x => x.id === b.proyectoId) ? 'Ver proyecto' : 'Convertir en proyecto', icon: 'folder', run: () => guardBudget(() => projectFromBudget(b)) }] : []),
    { label: 'Nueva revisión', icon: 'copy', run: () => guardBudget(() => { const rev = (+b.data.rev || 0) + 1; PB = { ...newBudget(), ...b.data, savedId: null, rev, fecha: todayISO(), vigenciaHasta: addDaysISO(todayISO(), VIGENCIA_DIAS), folio: String(b.data.folio || '').replace(/[-_]Rev\.\d+$/, '') + '-Rev.' + rev }; budgetSnap = ''; saveBudgetDraft(); renderPresupuesto($('#stage')); toast('Revisión ' + rev + ' lista para editar'); }) },
    { label: 'Duplicar como nuevo', icon: 'copy', run: () => guardBudget(() => { PB = { ...newBudget(), ...b.data, savedId: null, rev: 0, folio: '', fecha: todayISO(), vigenciaHasta: addDaysISO(todayISO(), VIGENCIA_DIAS), clienteId: '', clienteNombre: '', obra: '' }; budgetSnap = ''; saveBudgetDraft(); renderPresupuesto($('#stage')); }) },
    '-',
    { label: 'Eliminar', icon: 'trash', danger: true, run: async () => { if (!await confirmDialog('Eliminar presupuesto', `¿Eliminar <b>${esc(b.folio)}</b>?`)) return; Store.data.presupuestos = Store.data.presupuestos.filter(x => x.id !== id); if (PB && PB.savedId === id) PB.savedId = null; Store.save('presupuestos'); drawBudgets(); } }
  ]);
}

/* ================= USUARIOS (solo admin) ================= */
const MOD_INFO = [
  { k: 'clientes', icon: 'users', d: 'Cartera, saldos y datos de contacto' },
  { k: 'actividades', icon: 'kanban', d: 'Tablero del equipo en campo' },
  { k: 'proyectos', icon: 'folder', d: 'Avance, fechas e incidencias' },
  { k: 'correo', icon: 'inbox', d: 'Leer y enviar correos de contacto@' },
  { k: 'presupuesto', icon: 'cash', d: 'Propuestas comerciales en PDF' },
  { k: 'cobranza', icon: 'wallet', d: 'Pagos, anticipos y saldos pendientes' },
  { k: 'fiscal', icon: 'receipt', d: 'Resumen fiscal y facturación' },
  { k: 'produccion', icon: 'printer', d: 'Programación de impresoras' },
  { k: 'taller', icon: 'eye', d: 'Vista TV del taller. Por defecto solo administradores' },
  { k: 'inventario', icon: 'box', d: 'Filamento, resina, promocionales, consumibles y empaques' }
];
const PRESETS = [
  { l: 'Operador de taller', m: ['actividades', 'produccion'] },
  { l: 'Ventas', m: ['clientes', 'proyectos', 'presupuesto'] },
  { l: 'Administración', m: ['clientes', 'presupuesto', 'cobranza', 'fiscal'] }
];
let USERS_CACHE = [];
async function renderUsuarios(stage) {
  stage.innerHTML = `
  <section class="panel" id="usuarios">
    <div class="view-head">
      <div><h1>Usuarios</h1><p>Crea accesos para tu equipo y define qué módulos puede ver cada perfil.</p></div>
      <div class="actions"><button class="btn primary" data-act="newuser">${ICON.plus}Nuevo usuario</button></div>
    </div>
    <div class="table-wrap"><div class="table-scroll"><table class="dt users-dt">
      <thead><tr><th>Usuario</th><th>Perfil</th><th>Módulos visibles</th><th>Estado</th><th>Último acceso</th><th style="width:44px"></th></tr></thead>
      <tbody id="uBody"><tr><td colspan="6"><div class="empty">Cargando…</div></td></tr></tbody>
    </table></div></div>
    ${Api.mode === 'local' ? '<p class="meta-line" style="margin-top:12px">Vista previa: los usuarios se guardan solo en este navegador. En el servidor se guardan cifrados.</p>' : ''}
  </section>`;
  const root = $('#usuarios');
  root.addEventListener('click', e => {
    if (e.target.closest('[data-act=newuser]')) return userForm();
    const mb = e.target.closest('[data-umore]');
    if (mb) {
      const u = USERS_CACHE.find(x => x.username === mb.dataset.umore);
      popMenu(mb, [
        { label: 'Editar', icon: 'edit', run: () => userForm(u) },
        { label: 'Firma de correo', icon: 'inbox', run: () => signatureEditor(u.username, u.name) },
        { label: u.active ? 'Desactivar' : 'Activar', icon: 'lock', run: () => toggleUser(u) },
        '-',
        { label: 'Eliminar', icon: 'trash', danger: true, disabled: u.username === ME.username, run: () => deleteUser(u) }
      ]);
      return;
    }
    const tr = e.target.closest('tr[data-u]');
    if (tr) { const u = USERS_CACHE.find(x => x.username === tr.dataset.u); if (u && !u.builtin) userForm(u); }
  });
  await loadUsers();
}
async function loadUsers() {
  try { USERS_CACHE = (await Api.users.list()).users; }
  catch (e) { if ($('#uBody')) $('#uBody').innerHTML = `<tr><td colspan="6"><div class="empty">${esc(e.message)}</div></td></tr>`; return; }
  const body = $('#uBody'); if (!body) return;
  body.innerHTML = USERS_CACHE.map(u => `
    <tr data-u="${esc(u.username)}" class="${u.builtin ? 'builtin' : ''}">
      <td><div class="ucell"><span class="avatar" style="background:${hashColor(u.username)}">${esc(initials(u.name || u.username))}</span><div class="cname"><b>${esc(u.name)}</b><small>@${esc(u.username)}${u.username === ME.username ? ' · tú' : ''}</small></div></div></td>
      <td data-l="Perfil"><span class="rpill ${u.role}">${esc(ROLE_LABEL[u.role] || u.role)}</span>${u.builtin ? ` <span class="meta-line" title="Definido en las variables de entorno de Easypanel">${ICON.lock.replace('width="20" height="20"', 'width="13" height="13"')} Easypanel</span>` : ''}</td>
      <td data-l="Módulos" class="svc"><div class="chips">${u.role === 'admin' ? '<span class="chip c6">Todos + Usuarios</span>' : (u.modules.length ? u.modules.map(m => `<span class="chip c${ALL_MODS.indexOf(m)}">${esc(MOD_LABEL[m])}</span>`).join('') : '<span class="meta-line">Ninguno</span>')}</div></td>
      <td data-l="Estado"><span class="upill ${u.active ? 'on' : ''}">${u.active ? 'Activo' : 'Inactivo'}</span></td>
      <td data-l="Último acceso">${u.lastLogin ? fmtDate(u.lastLogin) : '—'}</td>
      <td class="act">${u.builtin ? '' : `<button class="icon-btn" data-umore="${esc(u.username)}" aria-label="Acciones">${ICON.more}</button>`}</td>
    </tr>`).join('');
}
function userForm(u) {
  const isNew = !u;
  u = u || { username: '', name: '', role: 'colaborador', modules: ['actividades', 'produccion'], active: true };
  const mods = new Set(u.modules || []);
  openModal({
    title: isNew ? 'Nuevo usuario' : 'Editar usuario', size: 'wide',
    body: `<div class="grid2">
      <div class="field"><label>Usuario <span class="req">*</span></label><input class="input" name="username" value="${esc(u.username)}" ${isNew ? 'autofocus' : 'disabled'} autocapitalize="none" spellcheck="false" placeholder="ej. diego.h"></div>
      <div class="field"><label>Nombre completo <span class="req">*</span></label><input class="input" name="name" value="${esc(u.name)}" placeholder="Nombre y apellido"></div>
      <div class="field span2"><label>${isNew ? 'Contraseña <span class="req">*</span>' : 'Nueva contraseña <span class="meta-line">(déjala vacía para no cambiarla)</span>'}</label>
        <div class="pass-wrap"><input class="input" name="password" type="text" autocomplete="new-password" placeholder="Mínimo 8 caracteres"><button type="button" class="icon-btn" data-gen title="Generar contraseña segura">${ICON.key}</button></div></div>
      <div class="field span2"><label>Perfil</label>
        <div class="seg" id="roleSeg"><button type="button" data-r="colaborador" class="${u.role !== 'admin' ? 'on' : ''}">Colaborador</button><button type="button" data-r="admin" class="${u.role === 'admin' ? 'on' : ''}">Administrador</button></div>
        <p class="meta-line" id="roleNote"></p></div>
      <div class="field span2" id="modWrap"><label>Módulos que puede visualizar</label>
        <div class="presets" style="margin:0 0 4px">${PRESETS.map((p, i) => `<button type="button" class="chip-btn" data-preset="${i}">${p.l}</button>`).join('')}</div>
        <div class="modchecks">${MOD_INFO.map(m => `<label class="modcheck"><input type="checkbox" value="${m.k}" ${mods.has(m.k) ? 'checked' : ''}><span class="mi">${ICON[m.icon]}</span><span><b>${MOD_LABEL[m.k]}</b><small>${m.d}</small></span></label>`).join('')}</div></div>
      <label class="switch span2"><input type="checkbox" name="active" ${u.active ? 'checked' : ''}><span class="sw"></span><span>Acceso activo</span></label>
    </div>`,
    foot: `<button class="btn" data-x>Cancelar</button><button class="btn primary" data-save>${ICON.save}${isNew ? 'Crear usuario' : 'Guardar'}</button>`,
    onMount(m, close) {
      let role = u.role === 'admin' ? 'admin' : 'colaborador';
      const f = n => m.querySelector(`[name=${n}]`);
      const checks = () => $$('.modcheck input', m);
      function syncRole() {
        $$('#roleSeg button', m).forEach(b => b.classList.toggle('on', b.dataset.r === role));
        const adm = role === 'admin';
        checks().forEach(c => { c.disabled = adm; if (adm) c.checked = true; });
        m.querySelector('#modWrap').classList.toggle('disabled', adm);
        m.querySelector('#roleNote').textContent = adm ? 'Ve todos los módulos y puede crear, editar y eliminar usuarios.' : 'Solo ve los módulos marcados abajo.';
      }
      m.querySelector('#roleSeg').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; if (role === 'admin' && b.dataset.r !== 'admin') checks().forEach(c => c.checked = mods.has(c.value)); role = b.dataset.r; syncRole(); };
      m.querySelector('.presets').onclick = e => { const b = e.target.closest('[data-preset]'); if (!b || role === 'admin') return; const p = PRESETS[+b.dataset.preset]; checks().forEach(c => c.checked = p.m.includes(c.value)); };
      m.querySelector('[data-gen]').onclick = () => {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!#$%*';
        const arr = crypto.getRandomValues(new Uint32Array(12));
        f('password').value = Array.from(arr, n => chars[n % chars.length]).join('');
      };
      syncRole();
      m.querySelector('[data-save]').onclick = async () => {
        const body = { name: f('name').value.trim(), password: f('password').value, role, modules: role === 'admin' ? ALL_MODS : checks().filter(c => c.checked).map(c => c.value), active: f('active').checked };
        if (isNew) body.username = f('username').value.trim().toLowerCase();
        if (role !== 'admin' && !body.modules.length && !await confirmDialog('Sin módulos', 'Este usuario no podrá ver ningún módulo, solo la búsqueda vacía. ¿Guardar así?', 'Guardar', false)) return;
        const btn = m.querySelector('[data-save]'); btn.disabled = true;
        try {
          if (isNew) await Api.users.create(body); else await Api.users.update(u.username, body);
          close(); toast(isNew ? `Usuario ${body.username} creado` : 'Usuario actualizado'); loadUsers();
        } catch (e) { toast(e.message, true); btn.disabled = false; }
      };
    }
  });
}
async function toggleUser(u) {
  try { await Api.users.update(u.username, { name: u.name, role: u.role, modules: u.modules, active: !u.active }); toast(u.active ? 'Usuario desactivado' : 'Usuario activado'); loadUsers(); }
  catch (e) { toast(e.message, true); }
}
async function deleteUser(u) {
  if (!await confirmDialog('Eliminar usuario', `¿Eliminar a <b>${esc(u.name)}</b> (@${esc(u.username)})? Perderá el acceso de inmediato.`)) return;
  try { await Api.users.remove(u.username); toast('Usuario eliminado'); loadUsers(); } catch (e) { toast(e.message, true); }
}

/* ================= Login / usuario actual ================= */
function showLogin(msg, prefill = '') {
  document.body.classList.add('locked');
  setBand(false);
  let ov = $('#login');
  if (!ov) { ov = document.createElement('div'); ov.id = 'login'; document.body.appendChild(ov); }
  ov.innerHTML = `
    <form class="login-card" autocomplete="on">
      <img class="login-logo" alt="TRIDI MX" src="${window.AGIS_LOGOS ? AGIS_LOGOS.wordmark : ''}">
      <h1>Iniciar sesión</h1>
      <p class="login-sub">Gestor de operación · TRIDI MX</p>
      <div class="login-msg ${msg ? '' : 'hidden'}" id="lMsg">${esc(msg || '')}</div>
      <div class="field"><label for="lUser">Usuario</label><input class="input" id="lUser" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(prefill)}" required></div>
      <div class="field"><label for="lPass">Contraseña</label>
        <div class="pass-wrap"><input class="input" id="lPass" name="password" type="password" autocomplete="current-password" required><button type="button" class="icon-btn" id="lEye" aria-label="Mostrar contraseña">${ICON.eye}</button></div></div>
      <button class="btn primary login-btn" type="submit" id="lBtn">Entrar</button>
      ${Api.mode === 'local' ? '<p class="login-hint">Vista previa sin servidor · usuario <b>admin</b> / contraseña <b>admin</b></p>' : ''}
    </form>`;
  const f = ov.querySelector('form'), u = $('#lUser'), pw = $('#lPass'), btn = $('#lBtn'), lm = $('#lMsg');
  $('#lEye').onclick = () => { pw.type = pw.type === 'password' ? 'text' : 'password'; };
  (prefill ? pw : u).focus();
  f.addEventListener('submit', async e => {
    e.preventDefault();
    btn.disabled = true; btn.textContent = 'Verificando…';
    try {
      const me = await Api.login(u.value.trim(), pw.value);
      ov.remove(); document.body.classList.remove('locked'); expiredShown = false;
      await startApp(me);
    } catch (err) {
      lm.textContent = err.message || 'No se pudo iniciar sesión'; lm.classList.remove('hidden'); lm.classList.add('err');
      lm.classList.toggle('blocked', err.status === 429);
      if (err.data && err.data.remaining > 0 && err.data.remaining < 5) lm.textContent += ` Te quedan ${err.data.remaining} intento${err.data.remaining > 1 ? 's' : ''}.`;
      pw.value = ''; pw.focus();
      btn.disabled = false; btn.textContent = 'Entrar';
    }
  });
}
/* ================= Notificaciones (campana) ================= */
let NOTIFS = [], notifTimer = null;
let DIR_CACHE = [];
async function loadDirectory() {
  try { DIR_CACHE = (await Api.directory()).filter(u => u.role === 'admin' || (u.modules || []).includes('actividades')).sort((a, b) => String(a.name).localeCompare(String(b.name))); } catch (e) {}
  return DIR_CACHE;
}
function timeAgo(iso) {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 60) return 'Hace un momento';
  if (s < 3600) return `Hace ${Math.floor(s / 60)} min`;
  if (s < 86400) return `Hace ${Math.floor(s / 3600)} h`;
  if (s < 172800) return 'Ayer';
  return fmtDate(iso);
}
async function refreshNotifs() {
  if (!ME) return;
  try { NOTIFS = (await Api.notif.list()).items || []; } catch (e) { return; }
  drawBell(); drawNotifPanel();
}
function drawBell() {
  const n = NOTIFS.length, c = $('#bellCount');
  c.textContent = n > 99 ? '99+' : String(n); c.hidden = !n;
  $('#bellBtn').setAttribute('aria-label', n ? `Notificaciones (${n})` : 'Notificaciones');
}
function notifOutside(e) { const p = $('#notifPanel'); if (p && !p.contains(e.target) && !$('#bellBtn').contains(e.target) && !e.target.closest('.modal-ov')) closeNotifPanel(); }
function closeNotifPanel() { const p = $('#notifPanel'); if (p) p.remove(); document.removeEventListener('pointerdown', notifOutside, true); $('#bellBtn').classList.remove('on'); }
function toggleNotifPanel() {
  if ($('#notifPanel')) return closeNotifPanel();
  if (popClose) popClose();
  const el = document.createElement('div'); el.id = 'notifPanel'; el.className = 'notif-panel'; el.setAttribute('role', 'dialog');
  document.body.appendChild(el); $('#bellBtn').classList.add('on');
  el.addEventListener('click', onNotifClick);
  drawNotifPanel(); refreshNotifs();
  setTimeout(() => document.addEventListener('pointerdown', notifOutside, true), 0);
}
function drawNotifPanel() {
  const p = $('#notifPanel'); if (!p) return;
  p.innerHTML = `<div class="np-head"><b>Notificaciones</b><span class="badge">${NOTIFS.length}</span></div>
    <div class="np-list">${NOTIFS.length ? NOTIFS.map(n => `
      <div class="np-item" data-nid="${esc(n.id)}" role="button" tabindex="0">
        <span class="np-ico">${ICON.check}</span>
        <div class="np-txt"><b>${esc(n.title)}</b><p>${esc(n.body)}</p><small>${esc(timeAgo(n.created))}</small></div>
        <button class="icon-btn danger np-del" data-ndel="${esc(n.id)}" aria-label="Eliminar notificación">${ICON.x}</button>
      </div>`).join('') : `<div class="np-empty">${ICON.bell}<b>Sin notificaciones</b>Aquí verás los avisos de tu equipo.</div>`}</div>
    ${NOTIFS.length ? `<div class="np-foot"><button class="btn sm ghost danger" data-nclear>${ICON.trash}Eliminar todas</button></div>` : ''}`;
}
async function onNotifClick(e) {
  const del = e.target.closest('[data-ndel]');
  if (del) { e.stopPropagation(); const id = del.dataset.ndel; NOTIFS = NOTIFS.filter(n => n.id !== id); drawBell(); drawNotifPanel(); Api.notif.remove(id).catch(() => {}); return; }
  if (e.target.closest('[data-nclear]')) {
    if (!await confirmDialog('Eliminar notificaciones', '¿Eliminar todas tus notificaciones?', 'Eliminar todas')) return;
    NOTIFS = []; drawBell(); drawNotifPanel(); Api.notif.clear().catch(() => {}); return;
  }
  const it = e.target.closest('[data-nid]');
  if (it) { const n = NOTIFS.find(x => x.id === it.dataset.nid); closeNotifPanel(); if (n && n.link && n.link.type === 'card') openCard(n.link.id); else if (n && n.link && n.link.type === 'budget') { if (!Store.data.presupuestos.some(b => b.id === n.link.id)) return toast('El presupuesto ya no existe', true); prospDecide(n.link.id); } }
}
async function openCard(id) {
  if (!can('actividades')) return toast('No tienes acceso a Actividades', true);
  if (current === 'presupuesto' && budgetDirty()) return guardBudget(() => openCard(id));
  try { await Store.reload(); } catch (e) {}
  go('actividades');
  const { col, card } = findCard(id);
  if (!card) return toast('La actividad ya no existe', true);
  cardForm(card, col.id);
}
function startNotifs() {
  $('#bellBtn').hidden = false;
  refreshNotifs();
  clearInterval(notifTimer);
  notifTimer = setInterval(() => { if (document.visibilityState === 'visible') refreshNotifs(); }, 30000);
}
function stopNotifs() { clearInterval(notifTimer); NOTIFS = []; closeNotifPanel(); $('#bellBtn').hidden = true; drawBell(); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ME) refreshNotifs(); });

function renderUserChip() {
  const c = $('#userChip');
  c.innerHTML = `<span class="avatar" style="background:${hashColor(ME.username)}">${esc(initials(ME.name || ME.username))}</span><span class="user-meta"><b>${esc(ME.name || ME.username)}</b><small>${esc(ROLE_LABEL[ME.role] || ME.role)}</small></span>${ICON.down.replace('width="20" height="20"', 'width="16" height="16" class="chev"')}`;
}
function userMenu(anchor) {
  popMenu(anchor, [
    { header: `<b>${esc(ME.name || ME.username)}</b><small>@${esc(ME.username)} · ${esc(ROLE_LABEL[ME.role] || '')}</small>` },
    ...(can('correo') ? [{ label: 'Mi firma de correo', icon: 'edit', run: () => signatureEditor(ME.username) }] : []),
    ...(isAdmin() ? [{ label: 'Administrar usuarios', icon: 'shield', run: () => go('usuarios') }, '-'] : []),
    { label: 'Cambiar de usuario', icon: 'swap', run: () => guardBudget(() => logout('Inicia sesión con otra cuenta.')) },
    { label: 'Cerrar sesión', icon: 'logout', danger: true, run: () => guardBudget(() => logout('Sesión cerrada.')) }
  ]);
}
async function logout(msg) {
  await Api.logout();
  stopNotifs();
  ME = null; current = null;
  modalStack.slice().forEach(c => c());
  $('#stage').innerHTML = ''; $('#crumb').textContent = '';
  showLogin(msg);
}
async function startApp(me) {
  ME = me;
  const next = new URLSearchParams(location.search).get('next');
  if (next && /^\/produccion(\/|\/pantalla)?$/.test(next)) { location.replace(next); return; }
  try { await Store.init(); }
  catch (e) { if (e.status === 401) return; toast('No se pudo cargar la información: ' + e.message, true); return; }
  migrateData();
  renderUserChip();
  startNotifs();
  loadDirectory();
  buildBand();
  R = null; PB = null; PS.view = 'list';
  const h = location.hash.slice(1);
  if (MODULES.some(m => m.k === h && !m.soon && allowed(m))) go(h); else go(null);
}

/* ================= Arranque ================= */
(async function boot() {
  if (window.AGIS_LOGOS) { $('#topLogo').src = AGIS_LOGOS.wordmark; $('#sbLogoFull').src = AGIS_LOGOS.wordmark; $('#sbLogoMark').src = AGIS_LOGOS.mark; }
  try { if (localStorage.getItem('agis-sb-collapsed') === '1') document.body.classList.add('sb-collapsed'); } catch (e) {}
  $('#menuBtn').onclick = () => { if (ME) toggleSidebar(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('sb-open')) closeDrawer(); });
  $('#brandLink').onclick = e => { e.preventDefault(); go(null); };
  $('#userChip').onclick = e => { if (ME) { closeNotifPanel(); userMenu(e.currentTarget); } };
  $('#bellBtn').onclick = () => { if (ME) toggleNotifPanel(); };
  window.addEventListener('hashchange', () => { if (!ME) return; const k = location.hash.slice(1); if (k !== (current || '')) go(k || null); });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && ME && !current && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !modalStack.length) { e.preventDefault(); $('#gInput')?.focus(); }
  });
  const me = await Api.detect();
  if (me) await startApp(me); else showLogin('');
})();
