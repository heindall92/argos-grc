/* ---------- Buscador (Ctrl K) ----------
 * Adaptado de «Search Card» de Pin UI (MIT, © Rachit Thakur): recientes, fichas de categoría y una lámina que se desliza
 * bajo la fila activa. Teclado: ↑ ↓ para moverse, Intro para abrir y Esc para borrar o cerrar. */
const CAT_BUSCAR = [['sec', 'Secciones'], ['sala', 'Salas'], ['maquina', 'Máquinas'], ['simulacro', 'Simulacros'], ['pregunta', 'Preguntas']];
const llano = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const BUSCA = { abierto: false, cat: '', i: 0, res: [], vuelve: null };
const buscadorAbierto = () => BUSCA.abierto;

/* La explicación de una pregunta solo se busca (y se enseña) si ya la has respondido */
function indiceBusqueda() {
  const sec = [...SECCIONES.map(([v, n, ic]) => [v, n, ic]), ...APRENDER.slice(1).map(([v, n]) => [v, n, 'graduation']), ['perfil', T('Perfil y ajustes'), 'user'], ['ayuda', T('Ayuda'), 'help']];
  return [
    ...sec.map(([v, n, ic]) => ({ id: 'sec:' + v, cat: 'sec', t: T(n), d: '', ic })),
    ...Object.values(SALA).map((s) => ({ id: 'sala:' + s.id, cat: 'sala', t: T(s.nombre), d: T(s.resumen), ic: s.ruta.icono })),
    ...D.maquinas.map((m) => ({ id: 'maquina:' + m.id, cat: 'maquina', t: T(m.nombre), d: `${T(m.dificultad)} · ${m.marcos.join(', ')}`, x: m.brief, ic: m.icono })),
    ...D.simulacros.map((s) => ({ id: 'simulacro:' + s.id, cat: 'simulacro', t: T(s.nombre), d: T(s.descripcion), ic: 'timer' })),
    ...[...IDX.preguntas.values()].map((q) => ({ id: 'pregunta:' + q.id, cat: 'pregunta', t: q.q, d: q.ref, x: P.respuestas[q.id] ? q.x : '', ic: P.respuestas[q.id] ? 'checkCircle' : 'help', es: true }))
  ].map((x) => ({ ...x, nt: llano(x.t), nd: llano(x.d), nx: llano(x.x || '') }));
}
let INDICE = [];
function buscar(texto) {
  const ps = llano(texto).split(/\s+/).filter(Boolean); const deCat = (x) => !BUSCA.cat || x.cat === BUSCA.cat;
  if (!ps.length) {
    const rec = P.recientes.map((id) => INDICE.find((x) => x.id === id)).filter((x) => x && deCat(x));
    if (rec.length) return { titulo: T('Recientes'), res: rec, recientes: true };
    return { titulo: T('Sugerencias'), res: INDICE.filter((x) => (BUSCA.cat ? deCat(x) : x.cat === 'sec')).slice(0, 12) };
  }
  // Todas las palabras tienen que aparecer; pesan más en el título, luego en la referencia y al final en la explicación
  const res = INDICE.filter(deCat).map((x) => ({ x, s: ps.reduce((a, p) => { const v = x.nt.startsWith(p) ? 6 : x.nt.includes(p) ? 4 : x.nd.includes(p) ? 2 : x.nx.includes(p) ? 1 : 0; return v && a >= 0 ? a + v : -1; }, 0) }))
    .filter((r) => r.s > 0).sort((a, b) => b.s - a.s || (a.x.cat === 'pregunta') - (b.x.cat === 'pregunta')).map((r) => r.x);
  return { titulo: plural(res.length, 'resultado', 'resultados'), res: res.slice(0, 40) };
}
function abrirBuscador() {
  if (BUSCA.abierto) return;
  const el = $('#buscador'); Object.assign(BUSCA, { abierto: true, cat: '', i: 0, vuelve: document.activeElement?.dataset?.act === 'buscar' ? null : document.activeElement });
  INDICE = indiceBusqueda();
  el.hidden = false; fondoInerte();
  el.innerHTML = `<div class="psearch-velo" data-cerrar></div><div class="psearch" role="dialog" aria-modal="true" aria-label="${T('Buscar')}">
    <div class="psearch-barra">${icon('search', 20)}<input id="busca-q" type="text" role="combobox" aria-expanded="true" aria-controls="busca-r" aria-autocomplete="list" autocomplete="off" spellcheck="false" maxlength="80" aria-label="${T('Buscar')}" placeholder="${T('Salas, máquinas, artículos, controles…')}"><button type="button" class="icon-btn" data-cerrar aria-label="${T('Cerrar')}">${icon('x', 20)}</button></div>
    <div class="psearch-fichas" role="group" aria-label="${T('Tipo de resultado')}">${CAT_BUSCAR.map(([c, n]) => `<button type="button" data-cat="${c}" aria-pressed="false">${T(n)}</button>`).join('')}</div>
    <div class="psearch-cab"><span id="busca-t" role="status"></span><button type="button" class="psearch-vaciar" hidden>${T('Borrar recientes')}</button></div>
    <div class="psearch-lista" tabindex="0" role="region" aria-labelledby="busca-t"><span class="psearch-lamina" aria-hidden="true"></span><div id="busca-r" role="listbox" aria-labelledby="busca-t"></div><p class="psearch-nada" id="busca-nada" hidden>${T('Nada coincide. Prueba con una sola palabra o con la referencia: «op.cont», «8.13», «art. 31».')}</p></div>
    <p class="psearch-pie small muted"><kbd class="kbd">↑</kbd> <kbd class="kbd">↓</kbd> ${T('moverte')} · <kbd class="kbd">${T('Intro')}</kbd> ${T('abrir')} · <kbd class="kbd">Esc</kbd> ${T('cerrar')}</p></div>`;
  document.body.style.overflow = 'hidden';
  pintarBusqueda(); $('#busca-q').focus();
}
function cerrarBuscador(enfocar = true) {
  if (!BUSCA.abierto) return;
  BUSCA.abierto = false; fondoInerte(); $('#buscador').hidden = true; $('#buscador').innerHTML = ''; if (!ui.sesion) document.body.style.overflow = '';
  if (enfocar) (BUSCA.vuelve?.isConnected ? BUSCA.vuelve : $('#top [data-act="buscar"]'))?.focus();
}
function pintarBusqueda() {
  const { titulo, res, recientes } = buscar($('#busca-q').value); BUSCA.res = res; BUSCA.i = 0;
  $('#busca-t').textContent = titulo; $('.psearch-vaciar').hidden = !recientes;
  $('#busca-r').hidden = !res.length; $('#busca-nada').hidden = !!res.length; $('#busca-q').setAttribute('aria-expanded', String(!!res.length));
  $('#busca-r').innerHTML = res.map((x, i) => `<div role="option" id="busca-${i}" data-i="${i}" aria-selected="false"${x.es ? ' lang="es"' : ''}><span class="psearch-ic" aria-hidden="true">${icon(x.ic, 18)}</span><span class="grow"><b>${esc(x.t)}</b>${x.d ? `<small>${esc(x.d)}</small>` : ''}</span></div>`).join('');
  marcarBusqueda(true);
}
function marcarBusqueda(sinMover) {
  const filas = [...document.querySelectorAll('#busca-r [role="option"]')]; const lam = $('.psearch-lamina'); const f = filas[BUSCA.i];
  filas.forEach((x) => x.setAttribute('aria-selected', String(x === f)));
  lam.style.opacity = f ? '1' : '0'; if (!f) { $('#busca-q').removeAttribute('aria-activedescendant'); return; }
  $('#busca-q').setAttribute('aria-activedescendant', f.id);
  if (sinMover) lam.style.transition = 'none';
  lam.style.height = f.offsetHeight + 'px'; lam.style.transform = `translateY(${f.offsetTop}px)`;
  if (sinMover) { void lam.offsetWidth; lam.style.transition = ''; $('.psearch-lista').scrollTop = 0; } else f.scrollIntoView({ block: 'nearest' });
}
function abrirResultado(i) {
  const x = BUSCA.res[i]; if (!x) return;
  const [cat, id] = x.id.split(':');
  P.recientes = [x.id, ...P.recientes.filter((r) => r !== x.id)].slice(0, 6); guardar();
  cerrarBuscador(false);
  if (cat === 'sec') go(id); else if (cat === 'maquina') go('maquina', id);
  else if (cat === 'sala') { go('ruta', SALA[id].ruta.id); senalar(`[data-act="sala"][data-id="${id}"]`); }
  else if (cat === 'simulacro') { go('simulacros'); senalar(`[data-act="simulacro"][data-id="${id}"]`); }
  else { ui.volverA = $('#top [data-act="buscar"]'); ui.modal = { tipo: 'ficha', id }; renderModal(); }
}
/* Lleva a la tarjeta y la resalta un momento: encontrar una sala no la empieza */
function senalar(sel) {
  const b = document.querySelector(sel); if (!b) return;
  b.focus({ preventScroll: true }); const c = b.closest('.card'); c?.scrollIntoView({ block: 'center' }); c?.classList.add('senalada'); setTimeout(() => c?.classList.remove('senalada'), 1600);
}
function fichaPregunta(id) {
  const q = IDX.preguntas.get(id); const s = SALA[IDX.salaDe.get(id)]; const vista = !!P.respuestas[id];
  const resp = q.t === 'vf' ? (q.c ? T('Verdadero') : T('Falso')) : E.correctas(q).map((i) => q.o[i]).join(' · ');
  return `<div class="scrim" data-act="modal-close"><div class="dialog ficha" role="dialog" aria-modal="true" aria-labelledby="dlg-t">
    <div class="qmeta">${tagRuta(s.ruta.id)}<span class="tag">${esc(T(s.nombre))}</span></div><h2 id="dlg-t" lang="es">${esc(q.q)}</h2>
    ${vista ? `<p lang="es"><b>${T('Respuesta correcta:')}</b> ${esc(resp)}</p>${bloqueExplicacion(q)}` : `<p class="muted">${T('Aún no la has respondido. La respuesta y su explicación aparecen al practicar la sala.')}</p><p class="ref">${icon('bookmark', 15)}<span>${esc(q.ref)}</span></p>`}
    <div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="ficha-cerrar">${T('Cerrar')}</button><button type="button" class="btn primary" data-act="ficha-sala" data-id="${s.id}">${T('Practicar esta sala')}</button></div></div></div>`;
}
Object.assign(ACCIONES, { 'ficha-cerrar': () => cerrarModal(), 'ficha-sala': (b) => { ui.modal = null; renderModal(); iniciarSala(b.dataset.id); } });
{
  const el = $('#buscador');
  el.addEventListener('input', (ev) => { if (ev.target.id === 'busca-q') pintarBusqueda(); });
  el.addEventListener('pointermove', (ev) => { const f = ev.target.closest('[data-i]'); if (f && Number(f.dataset.i) !== BUSCA.i) { BUSCA.i = Number(f.dataset.i); marcarBusqueda(); } });
  el.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-cerrar]')) { cerrarBuscador(); return; }
    const c = ev.target.closest('[data-cat]'); const f = ev.target.closest('[data-i]');
    if (c) { BUSCA.cat = BUSCA.cat === c.dataset.cat ? '' : c.dataset.cat; for (const x of el.querySelectorAll('[data-cat]')) x.setAttribute('aria-pressed', String(x.dataset.cat === BUSCA.cat)); pintarBusqueda(); }
    else if (f) abrirResultado(Number(f.dataset.i));
    else if (ev.target.closest('.psearch-vaciar')) { P.recientes = []; guardar(); pintarBusqueda(); $('#busca-q').focus(); }
  });
  el.addEventListener('keydown', (ev) => {
    const n = BUSCA.res.length;
    if (ev.key === 'Escape') { ev.preventDefault(); if ($('#busca-q').value) { $('#busca-q').value = ''; pintarBusqueda(); $('#busca-q').focus(); } else cerrarBuscador(); }
    else if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && n) { ev.preventDefault(); BUSCA.i = (BUSCA.i + (ev.key === 'ArrowDown' ? 1 : n - 1)) % n; marcarBusqueda(); }
    else if (ev.key === 'Enter' && ev.target.id === 'busca-q') { ev.preventDefault(); abrirResultado(BUSCA.i); }
    else if (ev.key === 'Tab') atraparFoco(ev, el);
  });
}
