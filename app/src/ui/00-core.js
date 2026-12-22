/* ---------- Núcleo: datos, almacenamiento y progreso ---------- */
const D = window.ARGOS_DATA;
const E = window.ArgosEngine;
const A = window.ArgosAcademy;
const VERSION = D.version;
/* ---------- Idioma ----------
 * El español es el texto fuente: T('Rutas') o T con hueco, como en «Faltan ${n} días». En inglés se busca la misma clave en i18n/en.js
 * (con {0}, {1}… en lugar de los valores). tests/i18n.test.js comprueba que no falte ni sobre ninguna. */
const EN = window.ARGOS_EN || {};
let IDIOMA = 'es';
function T(s, ...v) {
  const clave = Array.isArray(s) ? s.reduce((a, x, i) => a + '{' + (i - 1) + '}' + x) : s;
  const texto = IDIOMA === 'en' && Object.hasOwn(EN, clave) ? EN[clave] : clave;
  return v.length ? texto.replace(/\{(\d)\}/g, (_, i) => v[i] ?? '') : texto;
}
const loc = () => (IDIOMA === 'en' ? 'en-GB' : 'es-ES');
A.idioma(T);
const IDX = E.indexar(D.rutas);
const RUTA = Object.fromEntries(D.rutas.map((r) => [r.id, r]));
const SALA = Object.fromEntries(D.rutas.flatMap((r) => r.salas.map((s) => [s.id, { ...s, ruta: r }])));
const MAQ = Object.fromEntries(D.maquinas.map((m) => [m.id, m]));
const SIM = Object.fromEntries(D.simulacros.map((s) => [s.id, s]));
const FLAG = Object.fromEntries(D.maquinas.flatMap((m) => m.flags.map((f) => [f.id, { ...f, maquina: m }])));

const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (x) => Math.round((Number(x) || 0) * 100) + (IDIOMA === 'en' ? '%' : ' %');
const cifra = (n) => n.toLocaleString(loc());
const plural = (n, s, p) => `${cifra(n)} ${n === 1 ? T(s) : T(p)}`;
const hoy = () => E.dia(new Date());
const fmtFecha = (iso) => { if (!iso) return '—'; const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' }); };
const iniciales = (n) => String(n || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'A';
const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const COLORES = ['teal', 'indigo', 'violet', 'rose', 'amber', 'green'];
/* Acentos de la interfaz. Los valores, en claro y en oscuro, están en styles.css ([data-accent]) */
const ACENTOS = [['teal', 'Verde azulado'], ['carmesi', 'Carmesí'], ['cian', 'Cian'], ['indigo', 'Índigo'], ['violeta', 'Violeta'], ['verde', 'Verde'], ['ambar', 'Ámbar']];
const NOMBRE_COLOR = { teal: 'Verde azulado', indigo: 'Índigo', violet: 'Violeta', rose: 'Rosa', amber: 'Ámbar', green: 'Verde' };
const RUTA_CLS = { ens: 'ens', iso27001: 'iso', continuidad: 'cont' };

/* ---------- Almacenamiento: localStorage si está disponible; si no, memoria ---------- */
const MEM = {};
const VOLATIL = new Set();
let avisoGuardado = false;
const store = {
  get(k) { if (VOLATIL.has(k)) return MEM[k] ?? null; try { const v = localStorage.getItem(k); return v ? safeParse(v) : (MEM[k] ?? null); } catch (e) { return MEM[k] ?? null; } },
  set(k, v) {
    MEM[k] = v;
    try { localStorage.setItem(k, JSON.stringify(v)); VOLATIL.delete(k); } catch (e) {
      VOLATIL.add(k);
      if (!avisoGuardado) { avisoGuardado = true; setTimeout(() => toast('Este navegador no permite guardar. Exporta tu progreso para no perderlo.', 'error'), 0); }
    }
  },
  del(k) { delete MEM[k]; try { localStorage.removeItem(k); } catch (e) { /* nada */ } }
};
/* Parámetro de la URL leído con una expresión regular: el núcleo también se carga en las pruebas de Node */
function parametro(nombre) {
  const m = String(location.search || '').match(new RegExp('[?&]' + nombre + '=([^&#]*)'));
  if (!m) return null; try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return null; }
}
const MODO_DEMO = /[?&]demo(?:[=&]|$)/.test(location.search);
/* ?demo=showcase: demostración con progreso realista para presentaciones. Tiene su propia clave y se
 * regenera cada día (la racha y los repasos dependen de la fecha), sin tocar el perfil habitual. */
const DEMO_SHOWCASE = MODO_DEMO && parametro('demo') === 'showcase';
const KEY = DEMO_SHOWCASE ? 'argos/demo/showcase' : MODO_DEMO ? 'argos/demo/progreso' : 'argos/v1/progreso';
const KEY_DIA_DEMO = 'argos/demo/showcase-dia';
const PROGRESO_VERSION = 2;

/* ---------- Progreso: todo lo que entra (almacenamiento o importación) se valida ---------- */
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
function safeParse(text) { return JSON.parse(text, (k, v) => (BAD_KEYS.has(k) ? undefined : v)); }
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v, max = 80) => (typeof v === 'string' ? v.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, max) : '');
const num = (v, min, max, def = min) => { const n = Number(v); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : def; };
const fecha = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return '';
  const d = new Date(v + 'T00:00:00Z');
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v ? v : '';
};
const okKey = (o, k, set) => Object.prototype.hasOwnProperty.call(o, k) && !BAD_KEYS.has(k) && set.has(k);

function nuevoProgreso() {
  return { v: PROGRESO_VERSION, perfil: { nombre: '', color: 'teal' }, ajustes: { tema: 'sistema', meta: 100, idioma: 'es', acento: 'teal' }, plan: null, recientes: [], xp: 0, respuestas: {}, salas: {}, maquinas: {}, simulacros: {}, dias: {}, logros: {}, repasosOk: 0, creado: hoy(), sesion: null };
}
function sanear(raw, recuperarSesion = true) {
  const r = isObj(raw) ? raw : {}; const p = nuevoProgreso();
  const pf = isObj(r.perfil) ? r.perfil : {};
  p.perfil = { nombre: str(pf.nombre, 60), color: COLORES.includes(pf.color) ? pf.color : 'teal' };
  const aj = isObj(r.ajustes) ? r.ajustes : {};
  p.ajustes = { tema: ['sistema', 'claro', 'oscuro'].includes(aj.tema) ? aj.tema : 'sistema', meta: [50, 100, 200].includes(aj.meta) ? aj.meta : 100, idioma: ['es', 'en'].includes(aj.idioma) ? aj.idioma : 'es', acento: ACENTOS.some(([a]) => a === aj.acento) ? aj.acento : 'teal' };
  p.recientes = Array.isArray(r.recientes) ? [...new Set(r.recientes.filter((x) => typeof x === 'string' && /^[a-z]+:[a-z0-9-]{1,40}$/.test(x)))].slice(0, 6) : [];
  p.plan = sanearPlan(r.plan);
  p.xp = Math.round(num(r.xp, 0, 1e6, 0));
  p.repasosOk = Math.round(num(r.repasosOk, 0, 1e6, 0));
  p.creado = fecha(r.creado) || hoy();
  const qids = new Set(IDX.preguntas.keys());
  if (isObj(r.respuestas)) for (const k of Object.keys(r.respuestas)) {
    const e = r.respuestas[k]; if (!okKey(r.respuestas, k, qids) || !isObj(e)) continue;
    p.respuestas[k] = { caja: Math.round(num(e.caja, 0, 5, 0)), aciertos: Math.round(num(e.aciertos, 0, 1e5, 0)), fallos: Math.round(num(e.fallos, 0, 1e5, 0)), due: fecha(e.due), ultima: fecha(e.ultima) };
    // v1 no distinguía un acierto de su recompensa. Conservamos los XP antiguos sin volver a concederlos.
    p.respuestas[k].xpConcedida = p.respuestas[k].aciertos > 0 && (r.v === PROGRESO_VERSION ? e.xpConcedida === true : true);
    p.respuestas[k].historial = Array.isArray(e.historial) ? e.historial.slice(-30).filter((h) => isObj(h) && fecha(h.fecha) && typeof h.acierto === 'boolean' && ['sala','repaso','simulacro'].includes(h.modo)).map((h) => ({ fecha: h.fecha, acierto: h.acierto, modo: h.modo })) : [];
  }
  const sids = new Set(Object.keys(SALA));
  if (isObj(r.salas)) for (const k of Object.keys(r.salas)) {
    const e = r.salas[k]; if (!okKey(r.salas, k, sids) || !isObj(e)) continue;
    p.salas[k] = { mejor: num(e.mejor, 0, 1, 0), intentos: Math.round(num(e.intentos, 0, 1e5, 0)), ultima: fecha(e.ultima) };
  }
  const mids = new Set(Object.keys(MAQ));
  if (isObj(r.maquinas)) for (const k of Object.keys(r.maquinas)) {
    const e = r.maquinas[k]; if (!okKey(r.maquinas, k, mids) || !isObj(e)) continue;
    const fids = new Set(MAQ[k].flags.map((f) => f.id));
    const lista = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && fids.has(x)))] : []);
    const flags = lista(e.flags);
    p.maquinas[k] = { flags, pistas: lista(e.pistas), intentos: Math.round(num(e.intentos, 0, 1e5, 0)), completada: flags.length === fids.size, fecha: fecha(e.fecha), fallos: {} };
    if (isObj(e.fallos)) for (const f of fids) if (Object.hasOwn(e.fallos, f)) { const n = Math.round(num(e.fallos[f], 0, 99, 0)); if (n) p.maquinas[k].fallos[f] = n; }
  }
  const simids = new Set(Object.keys(SIM));
  if (isObj(r.simulacros)) for (const k of Object.keys(r.simulacros)) {
    const e = r.simulacros[k]; if (!okKey(r.simulacros, k, simids) || !isObj(e)) continue;
    const hist = Array.isArray(e.historial) ? e.historial.slice(-20).filter(isObj).map((h) => ({ fecha: fecha(h.fecha), nota: num(h.nota, 0, 1, 0), ok: Math.round(num(h.ok, 0, 500, 0)), total: Math.round(num(h.total, 0, 500, 0)), seg: Math.round(num(h.seg, 0, 86400, 0)) })) : [];
    p.simulacros[k] = { mejor: num(e.mejor, 0, 1, 0), aprobado: e.aprobado === true, intentos: Math.round(num(e.intentos, 0, 1e5, 0)), historial: hist };
  }
  if (isObj(r.dias)) for (const k of Object.keys(r.dias).slice(-800)) {
    const e = r.dias[k]; if (BAD_KEYS.has(k) || !fecha(k) || !isObj(e)) continue;
    p.dias[k] = { xp: Math.round(num(e.xp, 0, 1e5, 0)), preguntas: Math.round(num(e.preguntas, 0, 1e5, 0)), repasos: Math.round(num(e.repasos, 0, 1e5, 0)) };
  }
  const lids = new Set(E.LOGROS.map((l) => l.id));
  // Solo se conservan los logros que el progreso saneado justifica: no se pueden «regalar» editando el almacenamiento o un JSON
  const cumplidos = E.logrosCumplidos(p, D, hoy());
  if (isObj(r.logros)) for (const k of Object.keys(r.logros)) if (okKey(r.logros, k, lids) && cumplidos.has(k)) p.logros[k] = fecha(r.logros[k]) || hoy();
  p.sesion = recuperarSesion ? sanearSesion(r.sesion) : null;
  p.laboratorio = A.limpiarBorrador(r.laboratorio);
  return p;
}

/* Plan de estudio: rutas elegidas, fecha objetivo y la lista de hoy (se fija por la mañana para que no cambie al ir completándola) */
function sanearPlan(x) {
  if (!isObj(x) || !fecha(x.examen) || !Array.isArray(x.rutas)) return null;
  const rutas = Object.keys(RUTA).filter((r) => x.rutas.includes(r)); if (!rutas.length) return null;
  const h = isObj(x.hoy) && fecha(x.hoy.fecha) && Array.isArray(x.hoy.tareas) ? { fecha: x.hoy.fecha, tareas: x.hoy.tareas.slice(0, 40).filter((t) => isObj(t) && Object.hasOwn({ sala: SALA, maquina: MAQ, simulacro: SIM }[t.tipo] || {}, t.id)).map((t) => ({ tipo: t.tipo, id: t.id, min: num(t.min, 1, 300, 12) })) } : null;
  return { rutas, examen: x.examen, hoy: h };
}

/* ---------- Varias pestañas ----------
 * Cada escritura cambia una marca. Antes de actuar, la pestaña la compara con la suya: si otra ha escrito, vuelve a leer
 * el progreso y trabaja sobre él. Antes de la 1.5.0 ganaba la última en escribir y se perdía lo hecho en la otra. */
const KEY_REV = KEY + '/rev';
const azar = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const PESTANA = (() => { try { let t = sessionStorage.getItem('argos/pestana'); if (!t) { t = azar(); sessionStorage.setItem('argos/pestana', t); } return t; } catch (e) { return azar(); } })();
let REV = store.get(KEY_REV);
function persistir() { REV = azar(); store.set(KEY, P); store.set(KEY_REV, REV); }

function progresoDemo() { store.set(KEY_DIA_DEMO, hoy()); return sanear(A.demoShowcase(D, E, hoy()), false); }
let P = DEMO_SHOWCASE && (store.get(KEY_DIA_DEMO) !== hoy() || !store.get(KEY)) ? progresoDemo() : sanear(store.get(KEY));
if (DEMO_SHOWCASE) persistir();
/* Enlace de taller (?taller=CÓDIGO): con el borrador vacío, el caso del taller se prepara solo.
 * Un borrador con texto nunca se sustituye sin confirmación: el laboratorio ofrece cambiar de caso. */
const TALLER_URL = (() => { const t = parametro('taller'); return t ? A.normalizarSemilla(str(t, 40)) : null; })();
const borradorVacio = (b) => !b || Object.entries(b.valores || {}).every(([, x]) => (Array.isArray(x) ? !x.length : !x));
if (TALLER_URL && P.laboratorio?.seed !== TALLER_URL && borradorVacio(P.laboratorio)) { P.laboratorio = A.limpiarBorrador({ seed: TALLER_URL, valores: {} }); persistir(); }
/* Sin sesión propia, la que esté en curso en otra pestaña se conserva */
const guardar = () => {
  if (ui.sesion) P.sesion = copiaSesion(ui.sesion); else if (P.sesion && (!P.sesion.pestana || P.sesion.pestana === PESTANA)) P.sesion = null;
  persistir();
};
/* Devuelve true si la sesión que había aquí ha pasado a otra pestaña o ya no existe */
function sincronizar() {
  const rev = store.get(KEY_REV); if (rev === REV) return false;
  REV = rev; P = sanear(store.get(KEY));
  if (!ui.sesion || ui.sesion.estado !== 'jugando' || P.sesion?.pestana === PESTANA) return false;
  ui.sesion = null; ui.modal = null; clearInterval(ui.tick); ui.tick = null; document.body.style.overflow = '';
  render(); toast(T('Has seguido en otra pestaña, así que esta sesión se ha cerrado aquí. No se pierde nada.'));
  return true;
}

/* ---------- Estado de la interfaz ---------- */
const ui = { view: 'hoy', param: null, sesion: null, evTab: {}, flagSel: {}, flagErr: {}, helpTab: 'como', modal: null, tick: null };

/* ---------- Registro de actividad y recompensas ---------- */
const diaHoy = () => { const d = hoy(); P.dias[d] = P.dias[d] || { xp: 0, preguntas: 0, repasos: 0 }; return P.dias[d]; };
function sumarXp(n) { if (!n) return 0; P.xp += n; diaHoy().xp += n; return n; }
/* La recompensa de una pregunta es independiente de haberla acertado en un simulacro o repaso. */
function registrarRespuesta(qid, acierto, modo) {
  const q = IDX.preguntas.get(qid); const previo = P.respuestas[qid];
  P.respuestas[qid] = E.repasar(previo, acierto, hoy());
  P.respuestas[qid].xpConcedida = previo?.xpConcedida === true;
  P.respuestas[qid].historial = [...(previo?.historial || []), { fecha: hoy(), acierto, modo }].slice(-30);
  const d = diaHoy(); d.preguntas++;
  let xp = 0;
  if (modo === 'repaso') { d.repasos++; if (acierto) { P.repasosOk++; xp = sumarXp(E.XP.repaso); } }
  else if (acierto && modo === 'sala' && !previo?.xpConcedida) {
    xp = sumarXp(E.xpPregunta(q)); P.respuestas[qid].xpConcedida = true;
  }
  return xp;
}
/* Comprueba logros nuevos; los registra y los devuelve para celebrarlos */
function revisarLogros() {
  const nuevos = E.logrosNuevos(P, D, hoy());
  for (const id of nuevos) P.logros[id] = hoy();
  return nuevos;
}
function aplicarTema() {
  IDIOMA = P.ajustes.idioma;
  document.documentElement.lang = IDIOMA; document.documentElement.setAttribute('data-accent', P.ajustes.acento);
  const t = P.ajustes.tema; const el = document.documentElement;
  if (t === 'claro') el.setAttribute('data-theme', 'light'); else if (t === 'oscuro') el.setAttribute('data-theme', 'dark'); else el.removeAttribute('data-theme');
}
