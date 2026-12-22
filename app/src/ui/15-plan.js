/* ---------- Mi plan: fecha objetivo, tareas de hoy y calendario ----------
 * Tareas y calendario adaptados de «Task Card» y «Calendar Card» de Pin UI (MIT, © Rachit Thakur). */
const CAL = { mes: '', dia: '' };
const nombreTarea = (t) => T({ sala: SALA, maquina: MAQ, simulacro: SIM }[t.tipo][t.id].nombre);
const TIPO_TAREA = { sala: ['Sala', 'route'], maquina: ['Máquina', 'terminal'], simulacro: ['Simulacro', 'timer'] };
/* Una tarea se da por hecha sola: al superar la sala, resolver la máquina o entregar el simulacro ese día */
function tareaHecha(t, d) {
  if (t.tipo === 'sala') return (P.salas[t.id]?.mejor || 0) >= 0.8;
  if (t.tipo === 'maquina') return !!P.maquinas[t.id]?.completada;
  return !!P.simulacros[t.id] && (P.simulacros[t.id].aprobado || P.simulacros[t.id].historial.some((h) => h.fecha === d));
}
/* La lista de hoy se fija la primera vez que se mira cada día; así las tareas hechas siguen ahí, tachadas */
function planDeHoy() {
  const p = P.plan; if (!p) return null; const d = hoy(); const calc = E.planificar(D, P, p, d);
  if (!p.hoy || p.hoy.fecha !== d) { p.hoy = { fecha: d, tareas: calc.dias[d] || [] }; guardar(); }
  const tareas = p.hoy.tareas.map((t) => ({ ...t, hecha: tareaHecha(t, d) }));
  return { ...calc, tareas, hechas: tareas.filter((t) => t.hecha).length };
}
function botonTarea(t) {
  const et = `${T('Empezar')}: ${nombreTarea(t)}`;
  return t.tipo === 'maquina' ? `<button type="button" class="btn sm" data-act="go" data-view="maquina" data-param="${t.id}" aria-label="${esc(et)}">${T('Abrir')}</button>` : `<button type="button" class="btn sm" data-act="${t.tipo}" data-id="${t.id}" aria-label="${esc(et)}">${T('Empezar')}</button>`;
}
function filaTarea(t) {
  const [n, ic] = TIPO_TAREA[t.tipo];
  return `<li class="ptask-fila${t.hecha ? ' hecha' : ''}"><span class="ptask-ok" aria-hidden="true">${icon(t.hecha ? 'check' : ic, 17)}</span><span class="grow"><b>${esc(nombreTarea(t))}</b><small>${T(n)} · ${T`${t.min} min`}${t.hecha ? ` · ${T('hecha')}` : ''}</small></span>${t.hecha ? '' : botonTarea(t)}</li>`;
}
function tarjetaTareas(pl) {
  const pend = E.pendientes(P.respuestas, hoy()).length; const quedan = pl.tareas.filter((t) => !t.hecha).reduce((a, t) => a + t.min, 0);
  return `<section class="card ptask" aria-labelledby="h-tareas"><div class="ptask-cab"><h2 id="h-tareas">${T('Para hoy')}</h2><span class="small muted">${pl.tareas.length ? T`${pl.hechas} de ${pl.tareas.length} hechas` + (quedan ? ` · ${T`${quedan} min`}` : '') : ''}</span></div>
    ${pl.tareas.length ? barra(pl.hechas / pl.tareas.length, 'iri') : ''}
    <ul>${pend ? `<li class="ptask-fila"><span class="ptask-ok" aria-hidden="true">${icon('refresh', 17)}</span><span class="grow"><b>${T('Repaso espaciado')}</b><small>${plural(pend, 'pregunta pendiente', 'preguntas pendientes')}</small></span><button type="button" class="btn sm" data-act="repaso">${T('Repasar')}</button></li>` : ''}${pl.tareas.map(filaTarea).join('')}</ul>
    ${!pl.tareas.length && !pend ? `<p class="muted">${pl.total ? T('Hoy no toca nada nuevo. Si te sobra un rato, adelanta lo de mañana.') : T('Has completado todo lo que entraba en el plan. Mantén el repaso al día hasta la fecha.')}</p>` : ''}</section>`;
}
function calendario(pl) {
  const d0 = hoy(); if (!/^\d{4}-\d{2}$/.test(CAL.mes)) CAL.mes = d0.slice(0, 7); if (!CAL.dia) CAL.dia = d0;
  const [a, m] = CAL.mes.split('-').map(Number); const n = new Date(a, m, 0).getDate(); const hueco = (new Date(a, m - 1, 1).getDay() + 6) % 7;
  const rep = E.agendaRepasos(P.respuestas, d0);
  const info = (d) => ({ act: P.dias[d]?.preguntas || 0, rep: rep[d] || 0, tar: d === d0 && P.plan ? P.plan.hoy?.tareas || [] : pl?.dias[d] || [], ex: P.plan?.examen === d });
  const larga = (d) => { const [y, mm, dd] = d.split('-').map(Number); return new Date(y, mm - 1, dd).toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' }); };
  const resumenDia = (i) => [i.ex ? T('Tu fecha objetivo') : '', i.act ? plural(i.act, 'pregunta respondida', 'preguntas respondidas') : '', i.rep ? plural(i.rep, 'repaso', 'repasos') : '', i.tar.length ? plural(i.tar.length, 'tarea', 'tareas') : ''].filter(Boolean).join(', ');
  const celdas = Array.from({ length: n }, (_, k) => {
    const d = `${CAL.mes}-${String(k + 1).padStart(2, '0')}`; const i = info(d); const r = resumenDia(i);
    return `<button type="button" class="pcal-dia${d === d0 ? ' hoy' : ''}${i.ex ? ' examen' : ''}${i.act ? ' activo' : ''}" data-act="cal-dia" data-d="${d}" aria-pressed="${CAL.dia === d}" aria-label="${esc(larga(d) + (r ? ': ' + r : ''))}"><span>${k + 1}</span><i>${i.tar.length ? '<b class="t"></b>' : ''}${i.rep ? '<b class="r"></b>' : ''}</i></button>`;
  }).join('');
  const sel = info(CAL.dia); const sem = Array.from({ length: 7 }, (_, k) => new Date(2024, 0, 1 + k).toLocaleDateString(loc(), { weekday: 'narrow' }));
  return `<section class="card pcal" aria-labelledby="h-cal"><div class="pcal-cab"><h2 id="h-cal" aria-live="polite">${esc(new Date(a, m - 1, 1).toLocaleDateString(loc(), { month: 'long', year: 'numeric' }))}</h2><div><button type="button" class="icon-btn" data-act="cal-mes" data-n="-1" aria-label="${T('Mes anterior')}">${icon('chevronLeft', 20)}</button><button type="button" class="icon-btn" data-act="cal-mes" data-n="1" aria-label="${T('Mes siguiente')}">${icon('chevronRight', 20)}</button></div></div>
    <div class="pcal-sem" aria-hidden="true">${sem.map((x) => `<span>${x}</span>`).join('')}</div><div class="pcal-mes" style="--hueco:${hueco + 1}">${celdas}</div>
    <div class="pcal-ley small muted" aria-hidden="true"><span><b class="a"></b>${T('Practicaste')}</span><span><b class="t"></b>${T('Tareas')}</span><span><b class="r"></b>${T('Repasos')}</span></div>
    <div class="pcal-det"><p class="eyebrow">${esc(larga(CAL.dia))}</p><p>${resumenDia(sel) || T('Sin actividad ni tareas.')}</p>${sel.tar.length ? `<ul>${sel.tar.map((t) => `<li>${icon(TIPO_TAREA[t.tipo][1], 15)}<span>${esc(nombreTarea(t))}</span></li>`).join('')}</ul>` : ''}</div></section>`;
}
function vPlan() {
  const p = P.plan; const pl = planDeHoy(); const d = hoy(); const manana = E.sumarDias(d, 1);
  const cab = `<div class="hd"><div><h1 class="lt">${T('Mi plan')}</h1><p class="lt-sub">${!p ? T('Pon una fecha y ARGOS reparte lo que te falta entre los días que quedan.') : pl.quedan > 0 ? T`Quedan ${plural(pl.quedan, 'día', 'días')} para el ${esc(fmtFecha(p.examen))}. Te faltan ${plural(pl.total, 'tarea', 'tareas')}, unos ${Math.max(1, Math.ceil(pl.minutos / pl.quedan))} minutos al día.` : pl.quedan === 0 ? T('Hoy es el día. Repasa lo pendiente y ve descansado.') : T`La fecha del plan ya pasó (${esc(fmtFecha(p.examen))}). Pon otra para seguir.`}</p></div></div>`;
  const form = `<form class="card pad plan-form" id="plan-form"><h2>${p ? T('Cambiar el plan') : T('Crea tu plan')}</h2><fieldset><legend>${T('Qué preparas')}</legend>${D.rutas.map((r) => `<label class="row"><input type="checkbox" name="ruta" value="${r.id}"${!p || p.rutas.includes(r.id) ? ' checked' : ''}><span>${esc(T(r.nombre))}</span></label>`).join('')}</fieldset>
    <label>${T('Fecha del examen o la auditoría')}<input type="date" name="examen" min="${manana}" max="${E.sumarDias(d, 730)}" value="${p && p.examen > d ? p.examen : E.sumarDias(d, 30)}" required></label>
    <p class="flag-err" id="plan-err" role="alert" hidden></p><div class="row"><button type="submit" class="btn primary">${p ? T('Guardar cambios') : T('Crear el plan')}</button>${p ? `<button type="button" class="btn danger" data-act="plan-quitar">${T('Quitar el plan')}</button>` : ''}</div></form>`;
  return `${cab}<div class="plan-rejilla"><div class="stack">${pl ? tarjetaTareas(pl) : ''}${pl ? '' : form}</div>${calendario(pl)}</div>${pl ? `<div class="sec">${form}</div>` : ''}`;
}
/* Resumen en Hoy: qué toca y cuánto falta */
function resumenPlan() {
  const pl = planDeHoy(); if (!pl || pl.quedan < 0) return '';
  const sig = pl.tareas.find((t) => !t.hecha);
  return `<section class="card continue sec" aria-label="${T('Mi plan')}"><span class="route-glyph" style="background:linear-gradient(135deg,#2f6bff,#8b5cf6)">${icon('calendar', 24)}</span>
    <div class="grow"><p class="eyebrow">${T('Mi plan')} · ${pl.quedan ? T`faltan ${plural(pl.quedan, 'día', 'días')}` : T('es hoy')}</p><h2 style="font:700 1.15rem/1.25 var(--f-d)">${sig ? esc(nombreTarea(sig)) : T('Lo de hoy está hecho')}</h2><p class="small muted">${pl.tareas.length ? T`${pl.hechas} de ${pl.tareas.length} hechas` : T('Hoy no hay tareas nuevas')}</p></div>
    <button type="button" class="btn" data-act="go" data-view="plan">${T('Ver el plan')}</button></section>`;
}
Object.assign(ACCIONES, {
  'cal-dia': (b) => { CAL.dia = b.dataset.d; render(); document.querySelector(`[data-act="cal-dia"][data-d="${CAL.dia}"]`)?.focus(); },
  'cal-mes': (b) => { const [a, m] = CAL.mes.split('-').map(Number); CAL.mes = E.dia(new Date(a, m - 1 + Number(b.dataset.n), 1)).slice(0, 7); render(); document.querySelector(`[data-act="cal-mes"][data-n="${b.dataset.n}"]`)?.focus(); },
  'plan-quitar': () => confirmar(T('¿Quitar el plan?'), T('Tu progreso no cambia: solo se borran la fecha y el reparto de tareas.'), () => { P.plan = null; guardar(); render(); }, T('Quitar'), true)
});
document.addEventListener('submit', (ev) => {
  if (ev.target.id !== 'plan-form') return;
  ev.preventDefault(); const f = new FormData(ev.target); const plan = sanearPlan({ examen: f.get('examen'), rutas: f.getAll('ruta') });
  if (!plan || plan.examen <= hoy()) { const e = $('#plan-err'); e.hidden = false; e.textContent = !f.getAll('ruta').length ? T('Elige al menos una ruta.') : T('Elige una fecha a partir de mañana.'); return; }
  P.plan = plan; CAL.mes = ''; CAL.dia = ''; guardar(); render(); window.scrollTo(0, 0); $('#view').focus({ preventScroll: true }); toast(T('Plan guardado'));
});
