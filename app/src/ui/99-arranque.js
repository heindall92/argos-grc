/* ---------- Arranque ----------
 * Va en el último módulo: la primera vista puede ser cualquiera y necesita las constantes de todos los demás. */
(function arrancar() {
  const h = desdeHash();
  const anterior = store.get(KEY);
  if (anterior && anterior.v !== PROGRESO_VERSION) store.set(KEY + '/respaldo', anterior);
  go(h.view, h.param, { keepScroll: true });
  recuperarSesion();
  guardar();
  // Logros que el progreso ya cumple (por ejemplo, tras importar una copia antigua)
  const nuevos = revisarLogros(); if (nuevos.length) guardar();
  // Gancho para las pruebas automatizadas (solo lectura del estado y navegación)
  if (/[?&]test\b/.test(location.search)) {
    Object.defineProperty(window, '__ARGOS__', { value: Object.freeze({ go, iniciarSala, iniciarRepaso, iniciarSimulacro, finalizar, get P() { return P; }, get ui() { return ui; }, D, E }) });
  }
})();
