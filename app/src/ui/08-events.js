/* ---------- Eventos: un único escuchador delegado por tipo ---------- */
const ACCIONES = {
  'demo-reset': () => { if (!MODO_DEMO) return; confirmar(T('¿Restablecer la demostración?'), DEMO_SHOWCASE ? T('Se vuelve al progreso de ejemplo de la presentación. Tu perfil habitual no cambia.') : T('Solo se borrará el progreso de demostración.'), () => { cerrarSesion(); P = DEMO_SHOWCASE ? progresoDemo() : nuevoProgreso(); guardar(); go('inicio'); }, T('Restablecer')); },
  go: (b) => go(b.dataset.view, b.dataset.param || null),
  sala: (b) => iniciarSala(b.dataset.id),
  repaso: () => iniciarRepaso(),
  simulacro: (b) => iniciarSimulacro(b.dataset.id),
  'p-opt': (b) => seleccionar(Number(b.dataset.o)),
  'p-check': () => comprobar(),
  'p-next': () => siguiente(),
  'p-sig': () => irA(ui.sesion.i + 1),
  'p-prev': () => irA(ui.sesion.i - 1),
  'p-ir': (b) => irA(Number(b.dataset.i)),
  'p-marcar': () => marcar(),
  'p-entregar': () => { const s = ui.sesion; const faltan = s.ids.length - Object.keys(s.resp).length; if (faltan) confirmar(T('¿Entregar el simulacro?'), T`Te quedan ${plural(faltan, 'pregunta', 'preguntas')} sin responder, que contarán como fallos.`, () => finalizar(), T('Entregar')); else finalizar(); },
  'p-salir': () => salir(),
  'p-cerrar': () => cerrarSesion(),
  'ev-tab': (b) => { ui.evTab[ui.param] = Number(b.dataset.i); render(); document.getElementById('evt-' + b.dataset.i)?.focus(); },
  'flag-opt': (b) => flagOpt(b.dataset.id, Number(b.dataset.o)),
  'flag-enviar': (b) => flagEnviar(b.dataset.id),
  'flag-pista': (b) => flagPista(b.dataset.id),
  color: (b) => { P.perfil.color = b.dataset.v; guardar(); render(); document.querySelector(`[data-act="color"][data-v="${b.dataset.v}"]`)?.focus(); },
  tema: (b) => { P.ajustes.tema = b.dataset.v; guardar(); render(); document.querySelector(`[data-act="tema"][data-v="${b.dataset.v}"]`)?.focus(); },
  meta: (b) => { P.ajustes.meta = Number(b.dataset.v); guardar(); render(); document.querySelector(`[data-act="meta"][data-v="${b.dataset.v}"]`)?.focus(); },
  acento: (b) => { P.ajustes.acento = b.dataset.v; guardar(); render(); document.querySelector(`[data-act="acento"][data-v="${b.dataset.v}"]`)?.focus(); },
  idioma: (b) => { P.ajustes.idioma = b.dataset.v || (IDIOMA === 'en' ? 'es' : 'en'); guardar(); render(); (b.dataset.v ? document.querySelector(`[data-act="idioma"][data-v="${b.dataset.v}"]`) : $('#top [data-act="idioma"]'))?.focus(); },
  'tema-alternar': (b) => alternarTema(b),
  buscar: () => abrirBuscador(),
  'continuar-sesion': () => { continuarSesion(); },
  'descartar-sesion': () => confirmar(T('¿Descartar la sesión a medias?'), textoSesion(P.sesion) + ' ' + T('Lo que ya comprobaste sigue guardado.'), () => { P.sesion = null; guardar(); render(); }, T('Descartar'), true),
  'share-png': () => descargarTarjeta(),
  'share-text': () => copiarTexto(textoLinkedIn()),
  exportar: () => exportar(),
  importar: () => $('#file-import').click(),
  reset: () => confirmar(T('¿Borrar todo el progreso?'), T('Exporta tu progreso para conservarlo fuera de este navegador. Se guardará una copia previa local.'), () => { store.set(KEY + '/respaldo', P); P = { ...nuevoProgreso(), ajustes: P.ajustes }; guardar(); go('hoy'); toast(T('Progreso borrado')); }, T('Borrar'), true),
  restaurar: () => confirmar(T('¿Restaurar la copia previa?'), T('Se sustituirá el progreso actual. Puedes exportarlo antes.'), () => { const previo = store.get(KEY + '/respaldo'); if (!previo) return; store.set(KEY + '/respaldo', P); P = sanear(previo, false); guardar(); render(); toast(T('Copia restaurada')); }, T('Restaurar')),
  'help-tab': (b) => { ui.helpTab = b.dataset.tab; render(); document.querySelector(`[data-act="help-tab"][data-tab="${b.dataset.tab}"]`)?.focus(); },
  'modal-ok': () => { const a = ui.modal && ui.modal.accion; cerrarModal(); if (a) a(); },
  'modal-close': (b, ev) => { if (ev.target === b) cerrarModal(); },
  'modal-next': (b, ev) => { if (ev.target !== b && b.classList.contains('scrim')) return; const m = ui.modal; if (m && m.ids && m.ids.length > 1) { m.ids.shift(); renderModal(); } else cerrarModal(); }
};
/* En fase de captura: antes de que nadie toque P se recoge lo que haya escrito otra pestaña */
for (const tipo of ['click', 'keydown', 'input', 'change']) document.addEventListener(tipo, (ev) => { if (sincronizar()) { ev.stopImmediatePropagation(); ev.preventDefault(); } }, true);
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-act]'); if (!b || b.disabled) return;
  const fn = ACCIONES[b.dataset.act]; if (!fn) return;
  if (b.tagName === 'A') return;
  fn(b, ev);
});
document.addEventListener('input', (ev) => {
  if (ev.target.id === 'pf-nombre') { P.perfil.nombre = str(ev.target.value, 60); guardar(); renderTop(); dibujarTarjeta($('#share-canvas')); }
});
$('#file-import').addEventListener('change', (ev) => { importar(ev.target.files && ev.target.files[0]); ev.target.value = ''; });

/* ---------- Teclado ---------- */
/* Los diálogos y el jugador son modales: el tabulador da la vuelta dentro y no se escapa a la página de detrás */
function atraparFoco(ev, dentro) {
  const f = [...dentro.querySelectorAll('button:not(:disabled), a[href], input, select, textarea, summary, [tabindex="0"]')].filter((x) => x.offsetParent);
  if (!f.length) return; const i = f.indexOf(document.activeElement);
  if (ev.shiftKey ? i <= 0 : i === f.length - 1 || i < 0 && !dentro.contains(document.activeElement)) { ev.preventDefault(); f[ev.shiftKey ? f.length - 1 : 0].focus(); }
}
let gPend = false; let gT = null;
document.addEventListener('keydown', (ev) => {
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && ev.key.toLowerCase() === 'k') { if (!ui.sesion && !ui.modal) { ev.preventDefault(); abrirBuscador(); } return; }
  if (ev.ctrlKey || ev.metaKey || ev.altKey || buscadorAbierto()) return;
  const enCampo = /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName);
  if (ui.modal) { if (ev.key === 'Escape') { ev.preventDefault(); cerrarModal(); } else if (ev.key === 'Tab') atraparFoco(ev, $('#modal')); return; }
  if (ui.sesion && ev.key === 'Tab') { atraparFoco(ev, $('#player')); return; }
  const s = ui.sesion;
  if (s) {
    if (ev.key === 'Escape') { ev.preventDefault(); s.estado === 'resumen' ? cerrarSesion() : salir(); return; }
    if (s.estado !== 'jugando') return;
    const q = qActual(); const bloqueada = s.modo !== 'simulacro' && s.comprobada[q.id] !== undefined;
    const ord = orden(q);
    if (!bloqueada && /^[1-5]$/.test(ev.key) && q.t !== 'vf') { const k = Number(ev.key) - 1; if (ord[k] !== undefined) { ev.preventDefault(); seleccionar(ord[k]); } return; }
    if (!bloqueada && q.t === 'vf' && /^[vtf12]$/i.test(ev.key)) { ev.preventDefault(); seleccionar(/^[vt1]$/i.test(ev.key) ? 0 : 1); return; }
    if (ev.key === 'Enter' && !(ev.target.tagName === 'BUTTON' && ev.target.dataset.act !== 'p-opt')) {
      ev.preventDefault();
      if (s.modo === 'simulacro') { if (s.i + 1 < s.ids.length) irA(s.i + 1); return; }
      if (bloqueada) siguiente(); else comprobar();
      return;
    }
    if (s.modo === 'simulacro' && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') && !enCampo) { ev.preventDefault(); irA(s.i + (ev.key === 'ArrowRight' ? 1 : -1)); }
    return;
  }
  if (enCampo) return;
  if (gPend) {
    const destino = { h: 'hoy', r: 'rutas', m: 'maquinas', s: 'simulacros', l: 'logros', t: 'plan', p: 'perfil', a: 'ayuda' }[ev.key.toLowerCase()];
    gPend = false; clearTimeout(gT);
    if (destino) { ev.preventDefault(); go(destino); }
    return;
  }
  if (ev.key.toLowerCase() === 'g') { gPend = true; gT = setTimeout(() => { gPend = false; }, 1200); return; }
  // Pestañas de evidencias: flechas izquierda y derecha
  if (ev.target.getAttribute && ev.target.getAttribute('role') === 'tab' && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) {
    const m = MAQ[ui.param]; if (!m) return;
    const i = (Number(ev.target.dataset.i) + (ev.key === 'ArrowRight' ? 1 : -1) + m.evidencias.length) % m.evidencias.length;
    ev.preventDefault(); ui.evTab[m.id] = i; render(); document.getElementById('evt-' + i)?.focus();
  }
});
window.addEventListener('hashchange', () => { const h = desdeHash(); if (h.view !== ui.view || h.param !== ui.param) go(h.view, h.param); });
/* Otra pestaña ha guardado. El aviso puede no llegar si el móvil tenía esta congelada, así que también se mira al volver a ella */
function ponerAlDia() {
  const antes = REV;
  if (sincronizar() || REV === antes || ui.sesion || ui.modal) return;
  // Repintar mientras se escribe movería el cursor: se actualiza al salir de esta vista
  if (!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) render();
}
window.addEventListener('storage', (ev) => { if (ev.key === KEY_REV) ponerAlDia(); });
window.addEventListener('focus', ponerAlDia);
window.addEventListener('pageshow', ponerAlDia);
document.addEventListener('visibilitychange', () => { if (!document.hidden) ponerAlDia(); });
