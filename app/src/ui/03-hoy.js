/* ---------- Hoy: anillos diarios, rango, continuar y repaso ---------- */
function anillos(valores) {
  // valores: [[progreso 0..1, color1, color2], …] de fuera hacia dentro, al estilo de los anillos de actividad
  const R = [72, 54, 36]; const W = 15;
  const defs = valores.map(([, a, b], i) => `<linearGradient id="rg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:${a}"/><stop offset="1" style="stop-color:${b}"/></linearGradient>`).join('');
  const arcos = valores.map(([v], i) => {
    const c = 2 * Math.PI * R[i]; const off = c * (1 - Math.max(0, Math.min(1, v)));
    return `<circle class="tr" cx="84" cy="84" r="${R[i]}" stroke-width="${W}"/><circle class="pr" cx="84" cy="84" r="${R[i]}" stroke-width="${W}" stroke="url(#rg${i})" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 84 84)"/>`;
  }).join('');
  return `<svg class="rings" viewBox="0 0 168 168" role="img" aria-label="${T('Anillos de hoy')}"><defs>${defs}</defs>${arcos}</svg>`;
}
function estadoHoy() {
  const d = P.dias[hoy()] || { xp: 0, preguntas: 0, repasos: 0 };
  const pend = E.pendientes(P.respuestas, hoy()).length;
  const repasoTotal = d.repasos + pend;
  return { d, pend, xp: d.xp / P.ajustes.meta, preg: d.preguntas / 20, rep: repasoTotal ? d.repasos / repasoTotal : 1 };
}
function vHoy() {
  const h = estadoHoy(); const r = E.rangoDe(P.xp); const sig = E.siguienteSala(D.rutas, P); const racha = E.racha(P.dias, hoy());
  const nombre = P.perfil.nombre ? ', ' + esc(P.perfil.nombre.split(' ')[0]) : '';
  const saludo = new Date().getHours() < 14 ? T('Buenos días') : new Date().getHours() < 21 ? T('Buenas tardes') : T('Buenas noches');
  const nuevo = !Object.keys(P.respuestas).length;
  return `<div class="hd"><div><p class="eyebrow">${esc(new Date().toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' }))}</p><h1 class="lt">${saludo}${nombre}</h1>
      <p class="lt-sub">${nuevo ? T('Bienvenido a ARGOS. Practica el ENS, la ISO/IEC 27001 y la continuidad de negocio con salas, casos prácticos y simulacros.') : racha > 1 ? T`Llevas ${plural(racha, 'día', 'días')} seguidos. Que no se apague la racha.` : T('Cada pregunta abre un poco más los ojos de Argos.')}</p></div></div>
    ${nuevo ? `<div class="legal" style="margin-bottom:18px">${icon('info', 18)}<span>${T('Tu progreso se guarda solo en este navegador. Puedes exportarlo desde')} <button type="button" class="lnk" data-act="go" data-view="perfil">${T('Perfil')}</button>${T('. ARGOS es un proyecto independiente: no está relacionado con ISO, IEC ni ninguna entidad de certificación, y sus logros no son una certificación.')}</span></div>` : ''}
    <div class="today">
      <section class="card rings-card" aria-labelledby="h-anillos">
        ${anillos([[h.xp, 'var(--ring-xp)', 'var(--ring-xp-2)'], [h.preg, 'var(--ring-q)', 'var(--ring-q-2)'], [h.rep, 'var(--ring-r)', 'var(--ring-r-2)']])}
        <div class="ring-leg"><h2 id="h-anillos" class="sr">${T('Objetivos de hoy')}</h2>
          <div><div class="k"><i style="background:var(--ring-xp)"></i>${T('Puntos de hoy')}</div><div class="v">${h.d.xp}<small> / ${P.ajustes.meta} XP</small></div></div>
          <div><div class="k"><i style="background:var(--ring-q)"></i>${T('Preguntas')}</div><div class="v">${h.d.preguntas}<small> / 20</small></div></div>
          <div><div class="k"><i style="background:var(--ring-r)"></i>${T('Repaso')}</div><div class="v">${h.pend ? `${h.d.repasos}<small> · ${T`faltan ${h.pend}`}</small>` : '<small>' + T('Al día') + '</small>'}</div></div>
        </div>
      </section>
      <section class="card rank-card" aria-labelledby="h-rango">
        <div class="rank-top">${eyeMedal(r.ojos, 64)}<div><p class="eyebrow">${T`Nivel ${r.nivel} de ${E.RANGOS.length}`}</p><h2 id="h-rango" class="rank-name">${esc(T(r.rango.nombre))}</h2><p class="small muted">${esc(T(r.rango.lema))}</p></div></div>
        ${barra(r.progreso, 'iri')}
        <p class="small muted">${r.siguiente ? T`${P.xp.toLocaleString(loc())} XP · faltan ${r.faltan.toLocaleString(loc())} para «${esc(T(r.siguiente.nombre))}»` : T('Has abierto los cien ojos.')}</p>
      </section>
    </div>
    ${tarjetaSesion()}${resumenPlan()}
    ${h.pend ? `<section class="card continue sec" aria-label="${T('Repaso pendiente')}"><span class="route-glyph" style="background:linear-gradient(135deg,#f59e0b,#ef4444)">${icon('refresh', 24)}</span>
      <div class="grow"><p class="eyebrow">${T('Repaso espaciado')}</p><h2 style="font:700 1.15rem/1.25 var(--f-d)">${T`${plural(h.pend, 'pregunta vuelve', 'preguntas vuelven')} hoy`}</h2><p class="small muted">${T('Las que fallaste o te tocan por calendario. Repasar a tiempo es lo que fija la memoria.')}</p></div>
      <button type="button" class="btn primary" data-act="repaso">${T('Repasar')}</button></section>` : ''}
    ${sig && !(P.plan?.hoy?.fecha === hoy() && P.plan.hoy.tareas.some((t) => t.id === sig.sala.id)) ? `<section class="card continue sec" aria-label="${T('Siguiente sala')}">${glyph(sig.ruta.id, 24)}
      <div class="grow"><p class="eyebrow">${nuevo ? T('Empieza por aquí') : T('Continúa')} · ${esc(T(sig.ruta.nombre))}</p><h2 style="font:700 1.15rem/1.25 var(--f-d)">${esc(T(sig.sala.nombre))}</h2><p class="small muted">${esc(T(sig.sala.resumen))}</p></div>
      <button type="button" class="btn primary" data-act="sala" data-id="${sig.sala.id}">${icon('arrowRight', 18)}<span>${T('Entrar')}</span></button></section>` : ''}
    <section class="sec"><div class="sec-h"><h2>${T('Tus rutas')}</h2><button type="button" class="btn ghost sm" data-act="go" data-view="rutas">${T('Ver todas')}</button></div>
      <div class="grid g3">${D.rutas.map(tarjetaRuta).join('')}</div></section>
    <section class="sec"><div class="sec-h"><h2>${T('Máquinas')}</h2><button type="button" class="btn ghost sm" data-act="go" data-view="maquinas">${T('Ver todas')}</button></div>
      <div class="grid g3">${D.maquinas.slice(0, 3).map(tarjetaMaquina).join('')}</div></section>`;
}

/* ---------- Logros y rangos ---------- */
function vLogros() {
  const r = E.rangoDe(P.xp); const n = Object.keys(P.logros).length;
  return `<div class="hd"><div><h1 class="lt">${T('Logros')}</h1><p class="lt-sub">${T`${n} de ${E.LOGROS.length} desbloqueados. Cada rango abre más ojos de Argos.`}</p></div>
      <button type="button" class="btn" data-act="go" data-view="perfil">${icon('share', 17)}<span>${T('Compartir mi progreso')}</span></button></div>
    <div class="badges">${E.LOGROS.map((l) => { const f = P.logros[l.id]; return `<div class="card badge${f ? ' on' : ''}"><div class="medal">${icon(f ? l.icono : 'lock', 30)}</div><h3>${esc(T(l.nombre))}</h3><p>${esc(T(l.desc))}</p>${f ? `<span class="when">${esc(fmtFecha(f))}</span>` : '<span class="small muted">' + T('Bloqueado') + '</span>'}</div>`; }).join('')}</div>
    <section class="sec"><div class="sec-h"><h2>${T('Rangos')}</h2><span class="small muted">${P.xp.toLocaleString(loc())} XP</span></div>
      <div class="card ladder" style="padding:10px">${E.RANGOS.map((x, i) => `<div class="step${i === r.indice ? ' cur' : ''}${P.xp >= x.xp ? ' reached' : ''}"><span class="n">${x.ojos}</span><div><b>${esc(T(x.nombre))}</b><p class="small muted">${esc(T(x.lema))}</p></div><span class="small muted">${x.xp.toLocaleString(loc())} XP</span></div>`).join('')}</div></section>
    <section class="sec"><div class="sec-h"><h2>${T('Cómo se ganan los puntos')}</h2></div><div class="card pad prose small">
      <ul><li>${T`Primer acierto de cada pregunta: ${E.XP.pregunta[1]}, ${E.XP.pregunta[2]} o ${E.XP.pregunta[3]} XP según su dificultad. Repetir una sala ya dominada no suma de nuevo.`}</li>
      <li>${T`Superar una sala por primera vez (80 % o más): ${E.XP.sala} XP; hacerla perfecta: ${E.XP.salaPerfecta} XP más.`}</li>
      <li>${T`Acertar en el repaso espaciado: ${E.XP.repaso} XP por pregunta.`}</li>
      <li>${T`Flags de las máquinas: ${E.XP.flag.user} (usuario) y ${E.XP.flag.root} (root), multiplicados por 1, 1,5 o 2 según la dificultad. Abrir la pista reduce la flag a la mitad y cada intento fallido resta un 25 %, hasta quedar en la cuarta parte.`}</li>
      <li>${T`Aprobar un simulacro por primera vez: ${E.XP.simulacroPorPregunta} XP por pregunta (un sprint, ${E.xpSimulacro({ n: 10 })} XP); los retos valen 1,5 veces más.`}</li>
      <li>${T`En total se pueden ganar ${E.xpTotal(D).toLocaleString(loc())} XP. Panoptes pide ${E.RANGOS[E.RANGOS.length - 1].xp.toLocaleString(loc())}.`}</li></ul></div></section>`;
}

/* ---------- Perfil, tarjeta para compartir y datos ---------- */
function vPerfil() {
  const r = E.rangoDe(P.xp); const pf = P.perfil;
  return `<div class="hd"><div><h1 class="lt">${T('Perfil')}</h1><p class="lt-sub">${T('Tu nombre aparece en la tarjeta para compartir. Todo se guarda solo en este navegador.')}</p></div></div>
    <div class="grid g2">
      <section class="card pad stack" aria-labelledby="h-yo"><h2 id="h-yo" class="sec-h" style="margin:0"><span style="font:700 1.15rem var(--f-d)">${T('Tú')}</span></h2>
        <div class="row">${`<span class="avatar c-${pf.color}" style="--s:64px">${esc(iniciales(pf.nombre))}</span>`}<div><b>${esc(pf.nombre || T('Sin nombre'))}</b><p class="small muted">${esc(T(r.rango.nombre))} · ${P.xp.toLocaleString(loc())} XP</p></div></div>
        <div class="field"><label for="pf-nombre">${T('Nombre')}</label><input id="pf-nombre" class="input" maxlength="60" autocomplete="name" value="${esc(pf.nombre)}" placeholder="${T('Cómo quieres aparecer')}"></div>
        <div class="field"><span class="lbl" id="lbl-color">${T('Color del avatar')}</span><div class="swatches" role="group" aria-labelledby="lbl-color">${COLORES.map((c) => `<button type="button" class="avatar swatch c-${c}" data-act="color" data-v="${c}" aria-pressed="${pf.color === c}" aria-label="${T(NOMBRE_COLOR[c])}" title="${T(NOMBRE_COLOR[c])}"></button>`).join('')}</div></div>
      </section>
      <section class="card pad stack" aria-labelledby="h-share"><h2 id="h-share" style="font:700 1.15rem var(--f-d)">${T('Comparte tu progreso')}</h2>
        <p class="small muted">${T('Genera una imagen con tu rango, tus puntos y tus logros para publicarla en LinkedIn. Recuerda: es un laboratorio de práctica, no una certificación.')}</p>
        <canvas id="share-canvas" width="1200" height="630" style="width:100%;height:auto;border-radius:14px;background:#0b1220" role="img" aria-label="${T('Vista previa de la tarjeta para compartir')}"></canvas>
        <div class="row"><button type="button" class="btn primary" data-act="share-png">${icon('download', 17)}<span>${T('Descargar imagen')}</span></button><button type="button" class="btn" data-act="share-text">${icon('copy', 17)}<span>${T('Copiar texto')}</span></button></div>
      </section>
    </div>
    <section class="sec"><div class="sec-h"><h2>${T('Ajustes')}</h2></div><div class="card list">
      <div class="li"><div class="grow"><b>${T('Apariencia')}</b></div><div class="seg" data-liquida="tema" role="group" aria-label="${T('Apariencia')}">${[['sistema', T('Sistema')], ['claro', T('Claro')], ['oscuro', T('Oscuro')]].map(([v, n]) => `<button type="button" data-act="tema" data-v="${v}" aria-pressed="${P.ajustes.tema === v}">${n}</button>`).join('')}</div></div>
      <div class="li"><div class="grow"><b>${T('Meta diaria')}</b><p class="small muted">${T('Puntos para cerrar el anillo exterior.')}</p></div><div class="seg" data-liquida="meta" role="group" aria-label="${T('Meta diaria')}">${[50, 100, 200].map((v) => `<button type="button" data-act="meta" data-v="${v}" aria-pressed="${P.ajustes.meta === v}">${v} XP</button>`).join('')}</div></div>
      <div class="li"><div class="grow"><b>${T('Color de acento')}</b><p class="small muted">${T('Botones, enlaces y selección en toda la app.')}</p></div><div class="swatches" role="group" aria-label="${T('Color de acento')}">${ACENTOS.map(([a, n]) => `<button type="button" class="acento" data-act="acento" data-v="${a}" data-accent="${a}" aria-pressed="${P.ajustes.acento === a}" aria-label="${T(n)}" title="${T(n)}"></button>`).join('')}</div></div>
      <div class="li"><div class="grow"><b>${T('Idioma de la interfaz')}</b><p class="small muted">${T('Las preguntas y los casos están en español.')}</p></div><div class="seg" data-liquida="idioma" role="group" aria-label="${T('Idioma de la interfaz')}">${[['es', 'Español'], ['en', 'English']].map(([v, n]) => `<button type="button" lang="${v}" data-act="idioma" data-v="${v}" aria-pressed="${IDIOMA === v}">${n}</button>`).join('')}</div></div>
    </div></section>
    <section class="sec"><div class="sec-h"><h2>${T('Tus datos')}</h2></div><div class="card list">
      <div class="li"><div class="grow"><b>${T('Exportar progreso')}</b><p class="small muted">${T('Un archivo JSON para guardarlo o pasarlo a otro navegador.')}</p></div><button type="button" class="btn sm" data-act="exportar">${icon('download', 16)}<span>${T('Exportar')}</span></button></div>
      <div class="li zona-li"><div class="grow"><b>${T('Importar progreso')}</b><p class="small muted">${T('Sustituye el progreso actual por el del archivo.')}</p>${zonaSoltar('file-import', T('Suelta aquí tu copia o elígela'), T('El JSON que exportaste · hasta 5 MB'))}</div></div>
      ${store.get(KEY + '/respaldo') ? '<div class="li"><div class="grow"><b>' + T('Copia previa local') + '</b><p class="small muted">' + T('Recupera el estado anterior a la última importación, actualización o borrado.') + '</p></div><button type="button" class="btn sm" data-act="restaurar">' + T('Restaurar copia') + '</button></div>' : ''}
      <div class="li"><div class="grow"><b>${T('Empezar de cero')}</b><p class="small muted">${T('Borra todo el progreso de este navegador.')}</p></div><button type="button" class="btn sm danger" data-act="reset">${icon('trash', 16)}<span>${T('Borrar')}</span></button></div>
    </div></section>
    <p class="small muted sec center">ARGOS ${esc(VERSION)} · <button type="button" class="btn ghost sm" data-act="go" data-view="ayuda">${T('Ayuda, fuentes y aviso legal')}</button></p>`;
}
