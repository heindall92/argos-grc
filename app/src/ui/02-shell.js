/* ---------- Estructura: barra superior, pestañas, navegación, avisos y diálogos ---------- */
const SECCIONES = [
  ['hoy', 'Hoy', 'home'], ['rutas', 'Rutas', 'route'], ['maquinas', 'Máquinas', 'terminal'], ['simulacros', 'Simulacros', 'timer'], ['inicio', 'Aprender', 'graduation'], ['logros', 'Logros', 'award']
];
/* «Aprender» agrupa el recorrido guiado, las competencias, el laboratorio, el taller y la creación de contenido */
const APRENDER = [['inicio', 'Empieza aquí'], ['plan', 'Mi plan'], ['competencias', 'Competencias'], ['laboratorio', 'Laboratorio'], ['taller', 'Taller'], ['autores', 'Crear contenido']];
const seccionDe = (v) => ({ ruta: 'rutas', maquina: 'maquinas', plan: 'inicio', competencias: 'inicio', laboratorio: 'inicio', taller: 'inicio', autores: 'inicio' }[v] || v);

function renderTop() {
  const r = E.rangoDe(P.xp); const racha = E.racha(P.dias, hoy()); const cur = seccionDe(ui.view);
  $('#top').innerHTML = `<button type="button" class="brand" data-act="go" data-view="hoy" aria-label="${T('ARGOS, ir a Hoy')}">${logo(30)}<span>ARGOS</span></button>
    <nav class="nav" data-liquida="nav" aria-label="${T('Secciones')}">${SECCIONES.map(([id, n, ic]) => `<button type="button" data-act="go" data-view="${id}"${cur === id ? ' aria-current="page"' : ''}>${icon(ic, 17)}<span>${T(n)}</span></button>`).join('')}</nav>
    <div class="top-end">
      <button type="button" class="chip flame" data-act="go" data-view="hoy" title="${T('Racha de días seguidos')}" aria-label="${T`Racha: ${plural(racha, 'día', 'días')}`}">${icon('flame', 16)}${racha}</button>
      <button type="button" class="chip eyes" data-act="go" data-view="logros" title="${T('Rango y puntos')}" aria-label="${esc(T(r.rango.nombre))}, ${P.xp} XP">${icon('eye', 16)}${P.xp.toLocaleString(loc())} XP</button>
      <button type="button" class="icon-btn" data-act="buscar" aria-label="${T('Buscar')}" aria-keyshortcuts="Control+K" title="${T('Buscar')} (Ctrl K)">${icon('search', 20)}</button>
      ${interruptorTema()}
      <button type="button" class="icon-btn idioma" data-act="idioma" lang="${IDIOMA === 'en' ? 'es' : 'en'}" aria-label="${IDIOMA === 'en' ? 'Cambiar a español' : 'Switch to English'}" title="${IDIOMA === 'en' ? 'Cambiar a español' : 'Switch to English'}">${IDIOMA === 'en' ? 'ES' : 'EN'}</button>
      <button type="button" class="icon-btn ayuda" data-act="go" data-view="ayuda" title="${T('Ayuda')}" aria-label="${T('Ayuda')}"${ui.view === 'ayuda' ? ' aria-current="page"' : ''}>${icon('help', 20)}</button>
      <button type="button" class="avatar c-${P.perfil.color}" data-act="go" data-view="perfil" title="${T('Perfil y ajustes')}" aria-label="${T('Perfil y ajustes')}">${esc(iniciales(P.perfil.nombre))}</button>
    </div>`;
  $('.skip').textContent = T('Ir al contenido'); $('#tabbar').setAttribute('aria-label', T('Secciones'));
  $('#tabbar').innerHTML = SECCIONES.map(([id, n, ic]) => `<button type="button" data-act="go" data-view="${id}"${cur === id ? ' aria-current="page"' : ''}>${icon(ic, 22)}<span>${T(n)}</span></button>`).join('');
}

const VISTAS = { plan: vPlan, autores: vAutores, taller: vTaller, laboratorio: vLaboratorio, competencias: vCompetencias, inicio: vInicio, hoy: vHoy, rutas: vRutas, ruta: vRuta, maquinas: vMaquinas, maquina: vMaquina, simulacros: vSimulacros, logros: vLogros, perfil: vPerfil, ayuda: vAyuda };
function render() {
  aplicarTema();
  renderTop();
  const fn = VISTAS[ui.view] || vHoy;
  $('#view').innerHTML = avisoDemo() + enlacesAcademia() + avisoIdioma() + fn();
  if (ui.view === 'perfil') dibujarTarjeta($('#share-canvas'));
  const sub = $('.subnav'); const act = sub?.querySelector('[aria-current]');
  if (sub && act) sub.scrollLeft = Math.max(0, act.offsetLeft - (sub.clientWidth - act.offsetWidth) / 2);
  renderPlayer();
  renderModal();
  pestanasLiquidas();
}
function go(view, param = null, opts = {}) {
  if (!Object.hasOwn(VISTAS,view)) view = 'hoy';
  if (view === 'ruta' && !Object.hasOwn(RUTA,param)) view = 'rutas';
  if (view === 'maquina' && !Object.hasOwn(MAQ,param)) view = 'maquinas';
  ui.view = view; ui.param = (view === 'ruta' || view === 'maquina') ? param : null;
  const hash = '#' + view + (ui.param ? '/' + ui.param : '');
  if (location.hash !== hash) { try { history.replaceState(null, '', hash); } catch (e) { /* entorno sin historial */ } }
  render();
  if (!opts.keepScroll) window.scrollTo(0, 0);
  if (!ui.sesion) $('#view').focus({ preventScroll: true });
}
function desdeHash() {
  const [v, p] = (location.hash || '').replace('#', '').split('/');
  return { view: Object.hasOwn(VISTAS,v) ? v : 'hoy', param: p || null };
}

/* ---------- Avisos ---------- */
let toastT = null;
function toast(msg, kind = '') {
  const el = $('#toast'); el.textContent = msg; el.className = 'toast' + (kind ? ' ' + kind : ''); el.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 3200);
}

/* ---------- Diálogos: confirmación y logros desbloqueados ---------- */
function confirmar(titulo, texto, accion, etiqueta = T('Confirmar'), peligro = false) { ui.modal = { tipo: 'confirm', titulo, texto, accion, etiqueta, peligro }; renderModal(); }
function celebrar(ids) { if (!ids.length) return; ui.modal = { tipo: 'logro', ids: [...ids] }; renderModal(); }
/* Lo que queda detrás de una capa abierta no se puede enfocar ni leer: solo existe la de arriba */
function fondoInerte() {
  const capa = !!ui.modal || buscadorAbierto();
  for (const x of ['#top', '#main', '#tabbar']) $(x).inert = capa || !!ui.sesion;
  $('#player').inert = capa;
}
function renderModal() {
  const el = $('#modal'); const m = ui.modal; fondoInerte();
  if (!m) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  if (m.tipo === 'confirm') {
    el.innerHTML = `<div class="scrim" data-act="modal-close"><div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby="dlg-d">
      <h2 id="dlg-t">${esc(m.titulo)}</h2><p id="dlg-d" class="muted">${esc(m.texto)}</p>
      <div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="modal-close">${T('Cancelar')}</button><button type="button" class="btn ${m.peligro ? 'danger' : 'primary'}" data-act="modal-ok">${esc(m.etiqueta)}</button></div></div></div>`;
    setTimeout(() => el.querySelector('[data-act="modal-ok"]')?.focus(), 0);
  } else if (m.tipo === 'ficha') { el.innerHTML = fichaPregunta(m.id); setTimeout(() => el.querySelector('.dialog button')?.focus(), 0);
  } else {
    const l = E.LOGROS.find((x) => x.id === m.ids[0]);
    el.innerHTML = `<div class="scrim" data-act="modal-next"><div class="dialog unlock" role="dialog" aria-modal="true" aria-labelledby="dlg-t">
      <div class="medal">${icon(l.icono, 48)}</div><p class="eyebrow">${T`Logro desbloqueado${m.ids.length > 1 ? T` · 1 de ${m.ids.length}` : ''}`}</p>
      <h2 id="dlg-t">${esc(T(l.nombre))}</h2><p class="muted">${esc(T(l.desc))}</p>
      <button type="button" class="btn primary block" data-act="modal-next">${m.ids.length > 1 ? T('Siguiente') : T('Genial')}</button></div></div>`;
    setTimeout(() => el.querySelector('button')?.focus(), 0);
  }
}
function cerrarModal() { ui.modal = null; renderModal(); (ui.sesion ? $('#player .player-body') : ui.volverA?.isConnected ? ui.volverA : $('#view'))?.focus({ preventScroll: true }); ui.volverA = null; }

/* ---------- Componentes comunes ---------- */
const barra = (v, cls = '') => `<div class="bar ${cls}" role="presentation"><i style="width:${Math.max(0, Math.min(100, v * 100)).toFixed(1)}%"></i></div>`;
const tagRuta = (rid) => `<span class="tag ${RUTA_CLS[rid]}">${esc(RUTA[rid].corto)}</span>`;
const glyph = (rid, size = 22) => `<span class="route-glyph ${RUTA_CLS[rid]}" aria-hidden="true">${icon(RUTA[rid].icono, size)}</span>`;
const difCls = (d) => 'd-' + d.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
