/* ---------- Hallazgo estructurado: borrador local y rúbrica transparente ---------- */
function borradorLab() { return P.laboratorio || A.limpiarBorrador({ seed:'ARGOS', valores:{} }); }
function selectLab(campo, titulo, opciones, v) {
  return `<label>${titulo}<select data-lab="${campo}"><option value="">${T('Selecciona una opción')}</option>${opciones.map(([id,n])=>`<option value="${id}"${v[campo]===id?' selected':''}>${n}</option>`).join('')}</select></label>`;
}
function vLaboratorio() {
  const b=borradorLab(); const c=A.caso(b.seed); const v=b.valores;
  return `<div class="hd"><div><p class="eyebrow">${T('Laboratorio con entregable · 20–30 min')}</p><h1 class="lt">${T('Un hallazgo defendible')}</h1><p class="lt-sub">${T('Compara la recuperación de Pegaso con su política interna. Identifica qué puedes concluir y qué información falta.')}</p></div></div>
  ${TALLER_URL && b.seed !== TALLER_URL ? `<div class="legal" role="note">${icon('info', 18)}<span>${T('Este enlace es del taller')} <b>${esc(TALLER_URL)}</b>${T(', pero tu borrador es del caso')} <b>${esc(b.seed)}</b>. <button type="button" class="btn sm" data-act="lab-taller">${T`Cambiar al caso ${esc(TALLER_URL)}`}</button></span></div>` : ''}
  <section class="card pad academy-form"><label>${T('Semilla del caso')}<input id="lab-seed" maxlength="40" value="${esc(b.seed)}"></label><button class="btn" data-act="lab-generar">${T('Generar variante')}</button><p class="small muted">${T('Misma semilla y versión, mismas evidencias. Generar otra variante sustituye el borrador tras confirmarlo.')}</p></section>
  <section class="sec grid g2">${c.evidencias.map(e=>`<article class="card pad"><h2 lang="es">${e.id} · ${esc(e.titulo)}</h2><p lang="es">${esc(e.texto)}</p></article>`).join('')}</section>
  <section class="card pad academy-form"><h2>${T('Documenta tu decisión')}</h2><fieldset><legend>${T('Evidencias que sostienen tu conclusión')}</legend>${c.evidencias.map(e=>`<label class="row"><input type="checkbox" data-lab-evidencia="${e.id}"${v.evidencias.includes(e.id)?' checked':''}><span lang="es">${e.id} · ${esc(e.titulo)}</span></label>`).join('')}</fieldset>
  ${selectLab('foco',T('Problema principal'),[['rto',T('Tiempo de recuperación excedido')],['rpo',T('Pérdida de datos excesiva')],['evidencia',T('Evidencia insuficiente para valorar el RPO')]],v)}
  ${selectLab('criterio',T('Criterio de POL-BCP-01'),[['rto',T('RTO: tiempo hasta recuperar el servicio')],['rpo',T('RPO: antigüedad del último dato recuperable')]],v)}
  ${selectLab('clasificacion',T('Clasificación con la evidencia disponible'),[['desviacion',T('Desviación respecto de la política interna')],['insuficiente',T('No se puede concluir; falta evidencia')],['conforme',T('Conformidad demostrada')]],v)}
  <label>${T('Hallazgo: evidencia, criterio y diferencia')}<textarea data-lab="hallazgo" maxlength="2000">${esc(v.hallazgo)}</textarea></label>
  <label>${T('Justificación de tu decisión')}<textarea data-lab="justificacion" maxlength="2000">${esc(v.justificacion)}</textarea></label>
  ${selectLab('accion',T('Acción propuesta'),[['recuperacion',T('Mejorar la capacidad de recuperación del servicio')],['copias',T('Ajustar y verificar la recuperación de datos')],['registro',T('Repetir la prueba y completar el registro de evidencias')]],v)}
  <label>${T('Cómo comprobarías la eficacia de la acción')}<textarea data-lab="verificacion" maxlength="2000">${esc(v.verificacion)}</textarea></label>
  <p id="lab-guardado" class="small muted" aria-live="polite">${T('El borrador se guarda en este navegador. Puedes exportarlo con tu progreso.')}</p>
  <div class="row"><button class="btn primary" data-act="lab-evaluar">${T('Contrastar con la rúbrica')}</button><button class="btn" data-act="lab-exportar">${T('Descargar informe Markdown')}</button></div>
  <div id="lab-feedback" aria-live="polite"></div></section>
  <p class="small muted sec">${T('El criterio es la política ficticia entregada. Las justificaciones abiertas necesitan revisión humana.')}</p>`;
}
function guardarLab(ev) {
  const el=ev.target; if (!el.dataset.lab && !el.dataset.labEvidencia) return;
  const b=borradorLab();
  if (el.dataset.lab) b.valores[el.dataset.lab]=el.value;
  else { const set=new Set(b.valores.evidencias); el.checked?set.add(el.dataset.labEvidencia):set.delete(el.dataset.labEvidencia); b.valores.evidencias=[...set]; }
  P.laboratorio=A.limpiarBorrador(b); guardar();
  $('#lab-guardado').textContent=avisoGuardado?T('Guardado solo en memoria. Exporta tu progreso para conservarlo.'):T('Borrador guardado en este navegador.');
  $('#lab-feedback').innerHTML='';
}
document.addEventListener('input',guardarLab);
Object.assign(ACCIONES, {
  'lab-generar':()=>{const seed=$('#lab-seed').value.trim()||'ARGOS'; confirmar(T('¿Generar otra variante?'),T('Se sustituirá el borrador actual. Descarga el informe antes si quieres conservarlo.'),()=>{P.laboratorio=A.limpiarBorrador({seed,valores:{}});guardar();render();},T('Generar'));},
  'lab-taller':()=>{if(!TALLER_URL)return;confirmar(T('¿Cambiar al caso del taller?'),T`Se sustituirá tu borrador del caso ${borradorLab().seed}. Descarga antes el informe si quieres conservarlo.`,()=>{P.laboratorio=A.limpiarBorrador({seed:TALLER_URL,valores:{}});guardar();render();},T('Cambiar'));},
  'lab-evaluar':()=>{const b=borradorLab();const r=A.rubrica(A.caso(b.seed),b.valores);$('#lab-feedback').innerHTML=`<h3>${T`${r.puntos}/${r.max} comprobaciones estructuradas`}</h3><ul>${r.criterios.map(x=>`<li><b>${x.ok?T('Coincide'):T('Revisar')} · ${x.nombre}:</b> ${esc(x.ayuda)}</li>`).join('')}</ul><p>${T`${r.textosCompletos?T('Los tres textos están completados.'):T('Completa hallazgo, justificación y verificación con al menos 30 caracteres cada uno.')} Su calidad y la gravedad del hallazgo requieren revisión humana.`}</p>`;},
  'lab-exportar':()=>{const b=borradorLab();descargar(new Blob([A.informe(A.caso(b.seed),b.valores,VERSION)],{type:'text/markdown;charset=utf-8'}),'argos-informe-practica.md');}
});
