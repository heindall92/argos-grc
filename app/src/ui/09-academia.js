/* ---------- Inicio guiado y demostración independiente ---------- */
function enlacesAcademia() {
  if (seccionDe(ui.view) !== 'inicio') return '';
  return `<nav class="subnav" aria-label="${T('Aprender')}"><div class="seg" data-liquida="aprender">${APRENDER.map(([id, n]) => `<button type="button" data-act="go" data-view="${id}"${ui.view === id ? ' aria-current="page"' : ''}>${T(n)}</button>`).join('')}</div></nav>`;
}
function nombreArchivos(input) {
  const n = input.files?.length || 0;
  const texto = !n ? T('Ningún archivo elegido') : n === 1 ? str(input.files[0].name, 80) : T`${n} archivos`;
  ui.archivos = { ...ui.archivos, [input.id]: texto };
  const el = $('#' + input.id + '-n'); if (el) el.textContent = texto;
}
function avisoDemo() {
  if (!MODO_DEMO) return '';
  return `<div class="demo-strip" role="note">${icon('eye', 16)}<span><b>${T('Demostración')}</b><span class="demo-extra">${(DEMO_SHOWCASE ? T(' con progreso de ejemplo') : '') + T(' · separada de tu perfil habitual')}</span></span><button type="button" class="btn ghost sm" data-act="demo-reset">${T('Restablecer')}</button></div>`;
}
function vCompetencias() {
  const cs = A.competencias(D, P, hoy()); const rec = A.recomendar(D, P, hoy()); const ev = A.evolucion(P);
  return `<div class="hd"><div><h1 class="lt">${T('Competencias')}</h1><p class="lt-sub">${T('Un acierto es el primer paso. Retenida: al menos tres aciertos, caja 3 o superior y repaso todavía vigente.')}</p></div></div>
  <section class="card pad"><h2>${T('Tu siguiente práctica')}</h2><p>${esc(rec.motivo)}</p>${rec.tipo === 'repaso' ? '<button class="btn primary" data-act="repaso">' + T('Repasar pendientes') + '</button>' : `<button class="btn primary" data-act="sala" data-id="${rec.id}">${T('Practicar sala')}</button><button class="btn" data-act="go" data-view="maquina" data-param="${rec.maquina}">${T('Aplicar en un caso')}</button>`}</section>
  <section class="sec grid g3">${cs.map((c) => `<article class="card pad"><h2>${esc(T(c.nombre))}</h2><p><b>${c.estados.retenida}/${c.total}</b> ${T('retenidas')}</p>${barra(c.pct)}<p class="small muted">${T`${c.estados.acertada} acertadas · ${c.estados.vista} vistas sin acierto · ${c.estados.nueva} nuevas`}</p><p class="small">${T`${c.casos}/${c.maquinas.length} casos resueltos`}</p></article>`).join('')}</section>
  <section class="card pad"><h2>${T('Evolución de tus respuestas')}</h2><p>${ev.preguntas ? T`Primer registro conservado: ${pct(ev.inicial)} de aciertos. Último registro: ${pct(ev.reciente)}. Comparación sobre ${ev.preguntas} preguntas con historial.` : T('Todavía no hay historial. Se registra a partir de esta versión.')}</p><p class="small muted">${T('Se conservan los últimos 30 registros por pregunta. Repetir el mismo día no demuestra retención. Este indicador describe tu práctica, no una certificación ni una medición causal de mejora.')}</p></section>`;
}
function enlaceCorreccion(q) {
  const body = T`Pregunta: ${q.id}\nVersión: ${VERSION}\nReferencia: ${q.ref}\n\nQué debería corregirse y por qué:\n\nFuente pública o referencia exacta:\n`;
  return `<a class="small" target="_blank" rel="noopener noreferrer" href="https://github.com/heindall92/argos-grc/issues/new?title=${encodeURIComponent(T('Revisión de contenido: ') + q.id)}&body=${encodeURIComponent(body)}">${T`Proponer una corrección · ${esc(q.id)}`}</a>`;
}
function fichaEditorial(q) {
  const r = D.editorial?.registros?.[q.id];
  return r ? `${T`Revisión documentada: ${esc(r.fecha)} · ${esc(r.revisor)} · Edición ${esc(r.edicion)}.`} <a target="_blank" rel="noopener noreferrer" href="${esc(r.url)}">${T('Fuente')}</a>` : T('Referencia citada; revisión experta independiente pendiente de registrar.');
}
function vInicio() {
  return `<div class="hd"><div><p class="eyebrow">${T('Tu primer recorrido · 10–15 minutos')}</p><h1 class="lt">${T('De la evidencia a la decisión')}</h1><p class="lt-sub">${T`Practica cómo actuar ante un incidente y explica por qué. ARGOS ${esc(VERSION)} funciona también como HTML descargado.`}</p></div></div>
    <section class="card pad"><h2>${T('Elige tu punto de partida')}</h2><p>${T('Las rutas son abiertas: puedes cambiar cuando quieras.')}</p><div class="row">
    <button class="btn" data-act="go" data-view="ruta" data-param="ens">${T('Empiezo con ENS')}</button><button class="btn" data-act="go" data-view="ruta" data-param="iso27001">${T('Preparo ISO/IEC 27001')}</button><button class="btn" data-act="go" data-view="ruta" data-param="continuidad">${T('Practico continuidad')}</button></div></section>
    <section class="sec"><h2>${T('Recorrido recomendado: Noche de ransomware')}</h2><p class="muted">${T('Necesitas nociones básicas de copias de seguridad. Trabajarás con una organización ficticia.')}</p>
    <ol class="guide-steps"><li><b>${T('Contexto · 2 min.')}</b> ${T('Lee el briefing y distingue el incidente de sus consecuencias.')}</li><li><b>${T('Evidencias · 4 min.')}</b> ${T('Recorre las pestañas y localiza horarios, pérdidas de datos y decisiones.')}</li><li><b>${T('Decisión · 5 min.')}</b> ${T('Resuelve las flags y contrasta tu criterio con la explicación.')}</li><li><b>${T('Reflexión · 2 min.')}</b> ${T('Explica qué dato cambiaría tu decisión y qué evidencia pedirías después.')}</li></ol>
    <button class="btn primary" data-act="go" data-view="maquina" data-param="m-ransom">${T('Comenzar el caso')}</button><button class="btn" data-act="sala" data-id="cont-1">${T('Repasar BIA primero')}</button></section>
    <section class="card pad"><h2>${T('Ensaya con tranquilidad')}</h2><p>${T('La demostración usa datos independientes. Puedes restablecerla sin borrar tu perfil habitual.')}</p><a class="btn" href="?demo#inicio" target="_blank" rel="noopener noreferrer">${T('Abrir demostración')}</a><p class="small muted">${T('Sin conexión: guarda el HTML completo. El progreso depende del navegador y de la ubicación del archivo; exporta una copia para trasladarlo.')}</p></section>`;
}
