/* ---------- Interruptor de tema, pestañas líquidas y zona para soltar ----------
 * Adaptado de «Theme Switch», «Liquid Tabs» y «Dynamic Drop Zone» de Pin UI (MIT, © Rachit Thakur):
 * github.com/shadcn-labs/Pin-UI. Reescrito sin React ni Motion. */
const SUAVE = 'cubic-bezier(0.23, 1, 0.32, 1)';
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esOscuro = () => (P.ajustes.tema === 'sistema' ? matchMedia('(prefers-color-scheme: dark)').matches : P.ajustes.tema === 'oscuro');

function interruptorTema() {
  const n = T('Modo oscuro');
  return `<button type="button" class="icon-btn pts" role="switch" aria-checked="${esOscuro()}" data-act="tema-alternar" aria-label="${n}" title="${n}"><span class="pts-luna" aria-hidden="true">${icon('moon', 20)}</span><span class="pts-sol" aria-hidden="true">${icon('sun', 20)}</span></button>`;
}
/* El tema nuevo se descubre en círculo desde el botón. Sin View Transitions o con movimiento reducido, cambia sin más. */
function alternarTema(b) {
  const cambiar = () => {
    P.ajustes.tema = esOscuro() ? 'claro' : 'oscuro'; guardar(); aplicarTema();
    for (const x of document.querySelectorAll('.pts')) x.setAttribute('aria-checked', String(esOscuro()));
    for (const x of document.querySelectorAll('[data-act="tema"]')) x.setAttribute('aria-pressed', String(P.ajustes.tema === x.dataset.v));
    pestanasLiquidas();
  };
  if (!document.startViewTransition || quieto()) { cambiar(); return; }
  const r = b.getBoundingClientRect(); const x = r.left + r.width / 2; const y = r.top + r.height / 2;
  const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = document.startViewTransition(cambiar);
  vt.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] }, { duration: 420, easing: SUAVE, pseudoElement: '::view-transition-new(root)' })).catch(() => { /* transición omitida por el navegador */ });
}

/* Dos gotas bajo un filtro que las funde viajan a distinta velocidad hasta la pestaña activa: el fondo se estira como un
 * líquido. La vista se repinta entera, así que se recuerda dónde estaban. Solo se anima transform. */
const GOTAS = new Map();
function pestanasLiquidas() {
  for (const nav of document.querySelectorAll('[data-liquida]')) {
    const act = nav.querySelector('[aria-current="page"], [aria-pressed="true"]');
    let capa = nav.querySelector(':scope > .pltabs');
    if (!act || !act.offsetParent) { capa?.remove(); if (!act) GOTAS.delete(nav.dataset.liquida); continue; }
    if (!capa) { capa = document.createElement('span'); capa.className = 'pltabs'; capa.setAttribute('aria-hidden', 'true'); capa.innerHTML = '<i></i><i></i>'; nav.prepend(capa); }
    const a = { x: act.offsetLeft, y: act.offsetTop, w: act.offsetWidth, h: act.offsetHeight }; const antes = GOTAS.get(nav.dataset.liquida);
    [...capa.children].forEach((g, i) => {
      Object.assign(g.style, { width: a.w + 'px', height: a.h + 'px', transform: `translate(${a.x}px, ${a.y}px)` });
      if (antes && antes.y === a.y && antes.x !== a.x && !quieto()) g.animate({ transform: [`translate(${antes.x}px, ${antes.y}px)`, `translate(${a.x}px, ${a.y}px)`] }, { duration: i ? 420 : 240, easing: SUAVE });
    });
    GOTAS.set(nav.dataset.liquida, a);
  }
}
addEventListener('resize', () => { GOTAS.clear(); pestanasLiquidas(); });

/* Zona para soltar archivos: es la etiqueta de un <input type="file">, así que sirve igual con ratón, teclado y lector de
 * pantalla. Al soltar, el archivo se pone en el propio input y sigue el mismo camino que si se hubiera elegido. */
function zonaSoltar(id, titulo, detalle, multiple = false) {
  const propio = id === 'file-import' ? '' : `<input id="${id}" type="file" accept=".json,application/json"${multiple ? ' multiple' : ''} aria-label="${titulo}" aria-describedby="${id}-n">`;
  const boton = id === 'file-import' ? ` role="button" tabindex="0" data-act="importar"` : '';
  return `<div class="pdz" data-para="${id}">${propio}<${propio ? `label for="${id}"` : 'div'} class="pdz-tarjeta"${boton}><span class="pdz-anillos" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="pdz-ic" aria-hidden="true">${icon('upload', 22)}</span><span class="pdz-txt"><b>${titulo}</b><small>${detalle}</small></span></${propio ? 'label' : 'div'}><p class="small muted pdz-n" id="${id}-n" aria-live="polite">${esc(ui.archivos?.[id] || T('Ningún archivo elegido'))}</p></div>`;
}
const conArchivos = (ev) => ev.dataTransfer && [...ev.dataTransfer.types].includes('Files');
document.addEventListener('dragover', (ev) => {
  if (!conArchivos(ev)) return;
  ev.preventDefault(); // también fuera de la zona: soltar un archivo no debe sacar a nadie de la app
  const z = ev.target.closest?.('.pdz'); ev.dataTransfer.dropEffect = z ? 'copy' : 'none';
  for (const x of document.querySelectorAll('.pdz')) x.classList.toggle('encima', x === z);
});
document.addEventListener('dragleave', (ev) => { if (!ev.relatedTarget) for (const x of document.querySelectorAll('.pdz')) x.classList.remove('encima'); });
document.addEventListener('drop', (ev) => {
  if (!conArchivos(ev)) return;
  ev.preventDefault(); const z = ev.target.closest?.('.pdz');
  for (const x of document.querySelectorAll('.pdz')) x.classList.remove('encima');
  if (!z) return;
  const input = document.getElementById(z.dataset.para); const dt = new DataTransfer();
  for (const f of input.multiple ? ev.dataTransfer.files : [...ev.dataTransfer.files].slice(0, 1)) dt.items.add(f);
  input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true }));
});
document.addEventListener('keydown', (ev) => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches?.('.pdz-tarjeta[role="button"]')) { ev.preventDefault(); ev.target.click(); } });

/* ---------- Sesión a medias en Hoy ---------- */
function tarjetaSesion() {
  const s = P.sesion; if (!s || ui.sesion) return '';
  return `<section class="card continue sec" aria-label="${T('Sesión a medias')}"><span class="route-glyph" style="background:var(--iri)">${icon('clock', 24)}</span>
    <div class="grow"><p class="eyebrow">${T('Sesión a medias')}</p><h2 style="font:700 1.15rem/1.25 var(--f-d)">${esc(tituloSesion(s))}</h2><p class="small muted">${esc(textoSesion(s))}</p></div>
    <div class="row"><button type="button" class="btn ghost" data-act="descartar-sesion">${T('Descartar')}</button><button type="button" class="btn primary" data-act="continuar-sesion">${T('Continuar aquí')}</button></div></section>`;
}
const avisoIdioma = () => (IDIOMA === 'en' && ['ruta', 'maquina', 'inicio', 'laboratorio', 'autores'].includes(ui.view) ? `<p class="aviso-idioma small muted">${icon('info', 15)}<span>${T('Las preguntas y los casos están en español.')}</span></p>` : '');
