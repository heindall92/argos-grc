/* ---------- Simulacros ---------- */
const TIPOS_SIM = [
  ['sprint', 'Sprints', 'Diez preguntas para un rato libre.'],
  ['bloque', 'Por bloques', 'Una parte de la ruta, para afianzarla antes del examen completo.'],
  ['completo', 'Exámenes completos', 'Toda la ruta, con el tiempo justo.'],
  ['reto', 'Retos', 'Más difíciles o más largos. Para cuando ya lo tengas dominado.']
];
function tarjetaSimulacro(sim) {
  const st = P.simulacros[sim.id]; const ult = st && st.historial.length ? st.historial[st.historial.length - 1] : null;
  return `<article class="card pad stack" aria-labelledby="sim-${sim.id}">
    <div class="row">${sim.rutas.map((r) => glyph(r, 18)).join('')}${st && st.aprobado ? '<span class="grow"></span><span class="tag ok">' + icon('check', 13) + '' + T('Aprobado') + '</span>' : ''}</div>
    <h3 id="sim-${sim.id}" style="font:700 1.12rem/1.25 var(--f-d)">${esc(T(sim.nombre))}</h3>
    <p class="small muted">${esc(T(sim.descripcion))}</p>
    <div class="row small"><span class="tag">${icon('listChecks', 13)}${T`${sim.n} preguntas`}</span><span class="tag">${icon('timer', 13)}${sim.minutos} min</span><span class="tag">${icon('target', 13)}${pct(sim.aprobado)}</span><span class="tag">${icon('sparkles', 13)}${E.xpSimulacro(sim)} XP</span></div>
    ${st ? `<p class="small">${T('Mejor nota:')} <b>${pct(st.mejor)}</b><br><span class="muted">${plural(st.intentos, 'intento', 'intentos')}${ult ? T` · último: ${pct(ult.nota)} el ${esc(fmtFecha(ult.fecha))}` : ''}</span></p>` : '<p class="small muted">' + T('Sin intentos todavía.') + '</p>'}
    <button type="button" class="btn primary" style="margin-top:auto" data-act="simulacro" data-id="${sim.id}" aria-label="${T`Empezar ${esc(T(sim.nombre))}`}">${icon('timer', 17)}<span>${T('Empezar')}</span></button></article>`;
}
function vSimulacros() {
  const aprob = D.simulacros.filter((x) => P.simulacros[x.id] && P.simulacros[x.id].aprobado).length;
  return `<div class="hd"><div><h1 class="lt">${T('Simulacros')}</h1><p class="lt-sub">${T`Exámenes cronometrados con preguntas al azar del banco. Sin corrección hasta que entregas, como en un examen real. ${aprob} de ${D.simulacros.length} aprobados.`}</p></div></div>
    ${TIPOS_SIM.map(([t, n, d]) => { const ls = D.simulacros.filter((x) => x.tipo === t); return ls.length ? `<section class="sec" aria-labelledby="tipo-${t}"><div class="sec-h"><h2 id="tipo-${t}">${esc(T(n))}</h2><span class="small muted">${esc(T(d))}</span></div><div class="grid g3">${ls.map(tarjetaSimulacro).join('')}</div></section>` : ''; }).join('')}
    <section class="sec"><div class="legal">${icon('info', 18)}<span>${T('Formato de práctica propio. No reproduce el formato ni las preguntas de ningún examen oficial de certificación. Aprobar un simulacro de ARGOS no acredita ninguna certificación.')}</span></div></section>`;
}

/* ---------- Ayuda, fuentes, aviso legal y acerca de ---------- */
const AUTOR = { nombre: 'Yoandy Ramírez Delgado', email: 'yoandyramirezdelgado@gmail.com', repo: 'https://github.com/heindall92/argos-grc',
  links: [['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/yoandyrd92/'], ['github', 'GitHub', 'https://github.com/heindall92'], ['globe', 'Portafolio', 'https://yoandyramirez.com'], ['box', 'Hack The Box', 'https://profile.hackthebox.com/profile/019c5812-b4ca-7315-b12f-14db6d2b42fa']] };
const SUITE = [
  ['argos', 'ARGOS', 'Laboratorio de práctica GRC: rutas, máquinas con flags y simulacros cronometrados de ENS, ISO/IEC 27001 y continuidad, con rangos y logros.', null, 'https://github.com/heindall92/argos-grc'],
  ['rosetta', 'Rosetta', 'Mapa multinorma: 15 normas y leyes de la UE, EE. UU. y Latinoamérica sobre 152 controles unificados, con equivalencias ENS ↔ ISO alineadas con la CCN-STIC 825.', 'https://heindall92.github.io/rosetta_multinorma/', 'https://github.com/heindall92/rosetta_multinorma'],
  ['ens', 'ENS Compliance Studio', 'Categorización, análisis de riesgos MAGERIT, Declaración de Aplicabilidad y preauditoría del ENS.', 'https://heindall92.github.io/grc_ens_compliance_studio/app/dist/ens-compliance-studio.html', 'https://github.com/heindall92/grc_ens_compliance_studio'],
  ['kairos', 'KAIROS', 'Continuidad de negocio: BIA, BCP y DRP con la ruta crítica de recuperación de cada función.', 'https://heindall92.github.io/kairos/', 'https://github.com/heindall92/kairos'],
  ['ctem', 'CTEM-Nexus', 'Gestión de la exposición: prioriza hallazgos de escáneres y pentest y dibuja las rutas de ataque hacia los activos críticos. Cada hallazgo enlaza a la máquina de ARGOS que entrena su corrección.', 'https://heindall92.github.io/ctem-nexus/', 'https://github.com/heindall92/ctem-nexus'],
  ['adaudit', 'ENS AD Auditor', 'Audita el Directorio Activo frente a las medidas de control de acceso del ENS (op.acc).', 'https://heindall92.github.io/ens_ad-auditor/', 'https://github.com/heindall92/ens_ad-auditor'],
  ['mcpshield', 'MCP-Shield', 'Audita las configuraciones MCP de los asistentes de IA (Claude Desktop, Cursor, VS Code): cadena de suministro, secretos, ficheros y tool poisoning.', 'https://heindall92.github.io/mcp-shield/', 'https://github.com/heindall92/mcp-shield'],
  ['norvik', 'Norvik', 'Gobernanza de escritorio: roles, responsables y políticas que unen al resto de herramientas.', null, 'https://github.com/heindall92/Norvik_Gobernanza']
];
const ext = (h, inner, cls = 'btn sm') => `<a class="${cls}" href="${esc(h)}" target="_blank" rel="noopener noreferrer">${inner}</a>`;
const AVISO = 'ARGOS es un proyecto independiente y de código abierto, sin relación con ISO, IEC, PECB, el CCN ni ninguna entidad de certificación. ISO, ISO/IEC 27001 e ISO 22301 son marcas de la International Organization for Standardization. Todas las preguntas y casos son de elaboración propia: no reproducen el texto de ninguna norma ISO ni contienen preguntas de exámenes reales. Los logros y rangos miden tu progreso en el laboratorio y no son una certificación.';
function vAyuda() {
  const tabs = [['como', T('Cómo funciona')], ['atajos', T('Atajos')], ['fuentes', T('Fuentes y aviso legal')], ['acerca', T('Acerca de')]];
  const t = tabs.some(([id]) => id === ui.helpTab) ? ui.helpTab : 'como';
  let body = '';
  if (t === 'como') body = `<div class="prose">
    <h3>${T('Rutas y salas')}</h3><p>${T('Cada ruta (ENS, ISO/IEC 27001 y continuidad) se divide en salas de 10 preguntas. Al responder ves al momento si has acertado, por qué y la referencia exacta. Una sala se supera con un 80 %.')}</p>
    <h3>${T('Repaso espaciado')}</h3><p>${T('Cada pregunta que respondes entra en un sistema de cajas (Leitner). Si aciertas, vuelve en 1, 3, 7, 14 y 30 días; si fallas, vuelve a tu repaso de hoy. Así se fija lo aprendido sin repetir lo que ya dominas.')}</p>
    <h3>${T('Máquinas')}</h3><p>${T('Casos prácticos al estilo de un CTF: un briefing, evidencias (documentos, registros, tablas) y flags. Las de usuario piden identificar el problema y las de root, clasificarlo y decidir. Puedes abrir una pista, pero la flag valdrá la mitad; cada intento fallido le resta un 25 %.')}</p>
    <h3>${T('Mi plan')}</h3><p>${T('Elige las rutas y la fecha de tu examen o auditoría. ARGOS reparte las salas, máquinas y simulacros que te faltan entre los días que quedan y lo recalcula cada mañana con lo que hayas hecho.')}</p>
    <h3>${T('Simulacros')}</h3><p>${T('Exámenes cronometrados con preguntas al azar repartidas entre todas las salas. Solo se corrigen al entregar.')}</p>
    <h3>${T('Rangos y logros')}</h3><p>${T('Argos Panoptes tenía cien ojos y nunca los cerraba todos a la vez. Aquí empiezas con uno abierto: cada sala superada, cada flag capturada y cada simulacro aprobado abren otro, hasta llegar a Panoptes, el que lo ve todo. Los logros premian superar rutas, resolver máquinas, aprobar simulacros y mantener la racha.')}</p>
    <h3>${T('Tus datos')}</h3><p>${T('No hay cuentas ni servidor. El progreso se guarda solo en este navegador; expórtalo desde Perfil para conservarlo o llevarlo a otro equipo.')}</p></div>`;
  else if (t === 'atajos') body = `<div class="card list">${[['1 – 5', T('Elegir una opción en las preguntas')], [`${T('V')} / F`, T('Verdadero o falso')], [T('Intro'), T('Comprobar y continuar')], ['← →', T('Pregunta anterior y siguiente en los simulacros')], ['Esc', T('Salir de la sala o cerrar un diálogo')], ['Ctrl K', T('Buscar')], [T('G luego H / R / M / S / L / T'), T('Ir a Hoy, Rutas, Máquinas, Simulacros, Logros o Mi plan')]].map(([k, d]) => `<div class="li"><span style="min-width:180px">${k.split(' ').map((x) => (/^(luego|then|\/|–)$/.test(x) ? `<span class="muted small">${x}</span>` : `<kbd class="kbd">${esc(x)}</kbd>`)).join(' ')}</span><span class="small muted">${esc(d)}</span></div>`).join('')}</div>`;
  else if (t === 'fuentes') body = `<div class="stack"><div class="legal">${icon('alert', 18)}<span>${esc(T(AVISO))}</span></div><div class="prose">
    <h3>${T('Ruta ENS')}</h3><p>${T('Real Decreto 311/2022, de 3 de mayo, por el que se regula el Esquema Nacional de Seguridad (BOE-A-2022-7191, texto consolidado). Las citas literales proceden del BOE: los textos legales no están sujetos a derechos de autor (artículo 13 de la Ley de Propiedad Intelectual). Guías públicas del Centro Criptológico Nacional CCN-STIC 803 (valoración de los sistemas) y CCN-STIC 825 (ENS y certificaciones 27001), y metodología MAGERIT v3, citadas como referencia.')}</p>
    <h3>${T('Rutas ISO/IEC 27001 y continuidad')}</h3><p>${T('Preguntas de elaboración propia que explican los conceptos y citan la cláusula o el control de ISO/IEC 27001:2022 (y su modificación 1:2024), ISO/IEC 27002:2022, ISO 22301:2019, ISO/IEC 17021-1, ISO/IEC 27006-1 e ISO 19011:2018. Para estudiar a fondo necesitas las normas originales, que se adquieren en ISO o en UNE.')}</p>
    <h3>${T('Casos prácticos')}</h3><p>${T('Las organizaciones (Hespéride Servicios Digitales, Consorcio Digital de Arcadia), las personas y los datos son ficticios.')}</p>
    <h3>${T('Errores')}</h3><p>${T('Si una respuesta o una referencia no es correcta,')} ${ext(AUTOR.repo + '/issues/new', T('abre una incidencia'), 'btn ghost sm')} ${T('y la revisamos.')}</p></div></div>`;
  else body = `<div class="stack"><div class="card about-card"><span class="avatar c-teal" style="--s:72px">YR</span><div><h3 style="font:700 1.2rem var(--f-d)">${esc(AUTOR.nombre)}</h3><p class="small muted">${T('Diseño y desarrollo de ARGOS · Junior Pentester · eJPTv2 · AI Governance (ISO 42001) · SysAdmin')}</p>
      <div class="row" style="margin-top:10px">${AUTOR.links.map(([ic, n, h]) => ext(h, `${icon(ic, 15)}${T(n)}`)).join('')}${ext('mailto:' + AUTOR.email, `${icon('mail', 15)}Correo`)}</div></div></div>
    <p><b>ARGOS ${esc(VERSION)}</b> · ${T('Código bajo licencia GPLv2 y contenidos bajo CC BY-SA 4.0. Iconos Lucide (ISC). Interruptor de tema, buscador, zona para soltar, pestañas, calendario y tareas adaptados de Pin UI (MIT).')} ${ext(AUTOR.repo, `${icon('github', 15)}github.com/heindall92/argos-grc`, 'btn ghost sm')}</p>
    <section class="sec" aria-labelledby="suite-h"><div class="sec-h"><h2 id="suite-h">${T('Herramientas GRC del autor')}</h2></div>
      <p class="small muted" style="margin-bottom:12px">${T('Se complementan y comparten un formato de intercambio: ARGOS te entrena, Rosetta traduce entre marcos, ENS Compliance Studio prepara la conformidad con el ENS, KAIROS cubre la continuidad, CTEM-Nexus mide la exposición técnica, ENS AD Auditor revisa el directorio, MCP-Shield audita los asistentes de IA y Norvik gobierna el conjunto.')}</p>
      <div class="suite-grid">${SUITE.map(([id, n, d, app, repo]) => `<article class="card suite-card${id === 'argos' ? ' here' : ''}"><div class="row spread"><b>${esc(n)}</b>${id === 'argos' ? '<span class="tag ok">' + T('Estás aquí') + '</span>' : ''}</div><p>${esc(T(d))}</p>
        <div class="row">${app ? ext(app, `${icon('arrowRight', 15)}${T('Abrir la app')}`) : ''}${ext(repo, `${icon('github', 15)}Código`)}</div></article>`).join('')}</div></section></div>`;
  return `<div class="hd"><div><h1 class="lt">${T('Ayuda')}</h1><p class="lt-sub">${T('Cómo funciona ARGOS, de dónde salen las preguntas y quién lo hace.')}</p></div></div>
    <div class="seg help-tabs" data-liquida="ayuda" role="group" aria-label="${T('Secciones de ayuda')}">${tabs.map(([id, n]) => `<button type="button" data-act="help-tab" data-tab="${id}" aria-pressed="${t === id}">${n}</button>`).join('')}</div>${body}`;
}

/* ---------- Tarjeta para compartir (canvas → PNG) ---------- */
function dibujarTarjeta(cv) {
  if (!cv || !cv.getContext) return;
  const c = cv.getContext('2d'); if (!c) return;
  const W = 1200; const H = 630; const r = E.rangoDe(P.xp);
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#071018'); g.addColorStop(1, '#14102b'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const iri = c.createLinearGradient(0, 0, W, 0); iri.addColorStop(0, '#0FB5BA'); iri.addColorStop(0.5, '#2F6BFF'); iri.addColorStop(1, '#8B5CF6');
  // Ocelos de pavo real: los ojos abiertos del rango, alrededor del ojo de Argos
  const cx = 975; const cy = 300; const total = 36; const on = Math.round((r.ojos / 100) * total);
  for (let i = 0; i < total; i++) {
    const a = (i / total) * Math.PI * 2 - Math.PI / 2; const x = cx + Math.cos(a) * 172; const y = cy + Math.sin(a) * 172;
    c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2);
    if (i < on) for (const [rx, ry, col, dy] of [[11, 14, '#C9A227', 0], [8.5, 11, '#13B6A8', 0], [5.2, 6.8, '#1B2F8F', 1.1], [2.5, 3.4, '#070B1E', 1.5]]) { c.beginPath(); c.ellipse(0, dy, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
    else { c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill(); }
    c.restore();
  }
  pintarOjo(c, cx, cy, 4.4);
  const F = '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
  c.fillStyle = '#7fe3e7'; c.font = `700 26px ${F}`; c.fillText(T('A R G O S  ·  LABORATORIO GRC'), 70, 92);
  c.fillStyle = '#ffffff'; c.font = `800 66px ${F}`; c.fillText((P.perfil.nombre || T('Analista GRC')).slice(0, 26), 70, 190);
  c.fillStyle = '#c9d6e3'; c.font = `600 34px ${F}`; c.fillText(T`Rango: ${T(r.rango.nombre)} · ${r.ojos === 1 ? T('1 ojo abierto') : T`${r.ojos} ojos abiertos`}`, 70, 250);
  const st = [[`${P.xp.toLocaleString(loc())}`, 'XP'], [`${Object.keys(P.logros).length}/${E.LOGROS.length}`, T('logros')], [`${D.maquinas.filter((m) => estMaq(m.id).completada).length}/${D.maquinas.length}`, T('máquinas')]];
  st.forEach(([v, k], i) => { const x = 70 + i * 220; c.fillStyle = '#ffffff'; c.font = `800 52px ${F}`; c.fillText(v, x, 350); c.fillStyle = '#93a4b5'; c.font = `600 24px ${F}`; c.fillText(k, x, 385); });
  D.rutas.forEach((ru, i) => { const pr = E.progresoRuta(ru, P); const y = 440 + i * 46; c.fillStyle = '#c9d6e3'; c.font = `600 22px ${F}`; c.fillText(T(ru.nombre), 70, y); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(490, y - 16, 200, 14); c.fillStyle = iri; c.fillRect(490, y - 16, 200 * pr.pct, 14); c.fillStyle = '#93a4b5'; c.fillText(pct(pr.pct), 705, y); });
  c.fillStyle = '#6b7c8d'; c.font = `500 20px ${F}`; c.fillText(T('Laboratorio de práctica de código abierto · no es una certificación · github.com/heindall92/argos-grc'), 70, 600);
}
/* El ojo de Argos en canvas, el mismo dibujo que ojoSvg() (sistema de 64 × 64, escala s) */
function pintarOjo(c, cx, cy, s) {
  c.save(); c.translate(cx - 32 * s, cy - 32 * s); c.scale(s, s);
  const almendra = () => { c.beginPath(); c.moveTo(8, 32); c.bezierCurveTo(16, 19.5, 24, 15, 32, 15); c.bezierCurveTo(40, 15, 48, 19.5, 56, 32); c.bezierCurveTo(48, 44.5, 40, 49, 32, 49); c.bezierCurveTo(24, 49, 16, 44.5, 8, 32); c.closePath(); };
  const esc = c.createRadialGradient(32, 29, 2, 32, 32, 26); esc.addColorStop(0, '#FFFFFF'); esc.addColorStop(0.65, '#EEF2F7'); esc.addColorStop(1, '#B9C4D2');
  almendra(); c.fillStyle = esc; c.fill();
  c.save(); almendra(); c.clip();
  const iris = c.createRadialGradient(32, 32, 0, 32, 32, 11.4);
  [[0, '#C7FFF6'], [0.3, '#2CC6C9'], [0.62, '#1E7BD8'], [0.86, '#3A2C9E'], [1, '#14123D']].forEach(([o, col]) => iris.addColorStop(o, col));
  c.beginPath(); c.arc(32, 32, 11.4, 0, Math.PI * 2); c.fillStyle = iris; c.fill();
  c.strokeStyle = 'rgba(232,255,251,.22)'; c.lineWidth = 0.55;
  for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; const r2 = 10.6 - (i % 3) * 0.9; c.beginPath(); c.moveTo(32 + Math.cos(a) * 5.2, 32 + Math.sin(a) * 5.2); c.lineTo(32 + Math.cos(a) * r2, 32 + Math.sin(a) * r2); c.stroke(); }
  c.beginPath(); c.arc(32, 32, 11.4, 0, Math.PI * 2); c.strokeStyle = 'rgba(11,20,48,.85)'; c.lineWidth = 1.3; c.stroke();
  c.beginPath(); c.arc(32, 32, 4.7, 0, Math.PI * 2); c.fillStyle = '#04060C'; c.fill();
  const som = c.createLinearGradient(0, 15, 0, 49); som.addColorStop(0, 'rgba(5,10,22,.55)'); som.addColorStop(0.42, 'rgba(5,10,22,0)'); c.fillStyle = som; c.fillRect(0, 0, 64, 64);
  c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(35.6, 28.4, 2.1, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(28.4, 35.2, 0.95, 0, Math.PI * 2); c.fill();
  c.restore();
  c.strokeStyle = '#A9B6C8'; c.lineCap = 'round';
  c.lineWidth = 2.6; c.beginPath(); c.moveTo(8, 32); c.bezierCurveTo(16, 19.5, 24, 15, 32, 15); c.bezierCurveTo(40, 15, 48, 19.5, 56, 32); c.stroke();
  c.globalAlpha = 0.55; c.lineWidth = 1.1; c.beginPath(); c.moveTo(8.6, 32.6); c.bezierCurveTo(16.4, 44, 24.4, 48.4, 32, 48.4); c.bezierCurveTo(39.6, 48.4, 47.6, 44, 55.4, 32.6); c.stroke(); c.globalAlpha = 1;
  c.lineWidth = 1.15;
  for (const [x1, y1, x2, y2] of [[14, 25.5, 10.5, 21.5], [19.5, 21, 17, 16.2], [25.5, 17.8, 24.2, 12.6], [32, 16.6, 32, 11.2], [38.5, 17.8, 39.8, 12.6], [44.5, 21, 47, 16.2], [50, 25.5, 53.5, 21.5]]) { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2 + (x2 - 32) * 0.08, (y1 + y2) / 2 - 0.6, x2, y2); c.stroke(); }
  c.restore();
}
function textoLinkedIn() {
  const r = E.rangoDe(P.xp); const ru = D.rutas.map((x) => `${T(x.nombre)}: ${pct(E.progresoRuta(x, P).pct)}`).join(' · ');
  return T`Sigo practicando GRC con ARGOS, un laboratorio de código abierto para preparar el ENS, la ISO/IEC 27001 y la continuidad de negocio.\n\nRango actual: ${T(r.rango.nombre)} (${P.xp} XP) · ${Object.keys(P.logros).length} logros · ${ru}\n\nEs un laboratorio de práctica, no una certificación. Si estás estudiando para alguna de estas normas, puedes usarlo gratis: https://github.com/heindall92/argos-grc\n\n#GRC #ENS #ISO27001 #Ciberseguridad`;
}
function descargarTarjeta() {
  const cv = document.createElement('canvas'); cv.width = 1200; cv.height = 630; dibujarTarjeta(cv);
  cv.toBlob((b) => { if (!b) { toast(T('No se pudo generar la imagen.'), 'error'); return; } descargar(b, 'argos-progreso.png'); toast(T('Imagen descargada')); }, 'image/png');
}
async function copiarTexto(t) {
  try { await navigator.clipboard.writeText(t); toast(T('Texto copiado')); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(T('Texto copiado')); } catch (e2) { toast(T('No se pudo copiar'), 'error'); } ta.remove(); }
}

/* ---------- Exportar e importar progreso ---------- */
function descargar(blob, nombre) {
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function exportar() {
  descargar(new Blob([JSON.stringify({ app: 'argos', version: VERSION, exportado: new Date().toISOString(), progreso: P }, null, 2)], { type: 'application/json' }), `argos-progreso-${hoy()}.json`);
  toast(T('Progreso exportado'));
}
function importar(file) {
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) { toast(T('El archivo es demasiado grande (máximo 5 MB).'), 'error'); return; }
  const rd = new FileReader();
  rd.onerror = () => toast(T('No se pudo leer el archivo.'), 'error');
  rd.onload = () => {
    let data; try { data = safeParse(String(rd.result)); } catch (e) { toast(T('El archivo no es un JSON válido.'), 'error'); return; }
    if (!isObj(data) || data.app !== 'argos' || !isObj(data.progreso)) { toast(T('No es una copia de progreso de ARGOS.'), 'error'); return; }
    if (Number(data.progreso.v) > PROGRESO_VERSION) { toast(T('Esta copia necesita una versión más reciente de ARGOS.'), 'error'); return; }
    confirmar(T('¿Sustituir tu progreso?'), T('Se guardará una copia local previa y se reemplazará tu progreso.'), () => { store.set(KEY + '/respaldo', P); P = sanear(data.progreso, false); guardar(); render(); toast(T('Progreso importado. Se conserva una copia previa en este navegador.')); }, T('Importar'));
  };
  rd.readAsText(file);
}
