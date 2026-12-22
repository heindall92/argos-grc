/* Extrae de las fuentes todas las claves de traducción: T('…'), T`…${x}…` y plural(n, '…', '…'), más los textos de los datos
 * que la interfaz traduce al pintarlos. Lo usan tests/i18n.test.js y quien añada textos:
 *   node tests/claves-i18n.js            lista las que faltan en app/src/i18n/en.js */
'use strict';
const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, '..', 'app', 'src');
const DATOS = path.join(__dirname, '..', 'app', 'data');

/* Lee el literal que empieza en i (comilla simple, doble o invertida). Devuelve su valor, con {0}, {1}… en los huecos, y dónde acaba. */
function leer(src, i) {
  const q = src[i]; let v = ''; let n = 0; let k = i + 1;
  while (src[k] !== q) {
    if (k >= src.length) throw new Error('literal sin cerrar: ' + src.slice(i, i + 60));
    if (src[k] === '\\') { v += ({ n: '\n', t: '\t' })[src[k + 1]] || src[k + 1]; k += 2; continue; }
    if (q === '`' && src[k] === '$' && src[k + 1] === '{') { v += `{${n++}}`; k = saltar(src, k + 2); continue; }
    v += src[k++];
  }
  return { v, fin: k + 1 };
}
/* Salta la expresión de un hueco ${…}, con sus propias cadenas y llaves */
function saltar(src, k) {
  for (let prof = 1; prof; ) {
    if (src[k] === "'" || src[k] === '"' || src[k] === '`') { k = leer(src, k).fin; continue; }
    if (src[k] === '{') prof++; else if (src[k] === '}') prof--;
    k++;
  }
  return k;
}
function delCodigo(src) {
  const claves = [];
  for (const m of src.matchAll(/(?<![\w$.])T(?=`|\(['"`])/g)) claves.push(leer(src, m.index + (src[m.index + 1] === '`' ? 1 : 2)).v);
  for (const m of src.matchAll(/(?<![\w$.])plural\(/g)) {
    const a = src.slice(m.index).match(/^plural\((?:[^'`]|\([^)]*\))*?, ('[^']*'), ('[^']*')\)/);
    if (a) claves.push(leer(a[1], 0).v, leer(a[2], 0).v);
  }
  return claves;
}
function deLosDatos() {
  const cargar = (f) => require(path.join(DATOS, f));
  const rutas = ['ens', 'iso27001', 'continuidad'].map(cargar); const maquinas = cargar('maquinas'); const sims = cargar('simulacros');
  const E = require(path.join(SRC, 'engine.js')); const A = require(path.join(SRC, 'academy.js'));
  return [
    ...rutas.flatMap((r) => [r.nombre, r.descripcion, r.fuente, ...r.salas.flatMap((s) => [s.nombre, s.resumen])]),
    ...maquinas.flatMap((m) => [m.nombre, m.empresa, m.dificultad]),
    ...sims.flatMap((s) => [s.nombre, s.descripcion]),
    ...E.LOGROS.flatMap((l) => [l.nombre, l.desc]), ...E.RANGOS.flatMap((r) => [r.nombre, r.lema]),
    ...A.COMPETENCIAS.map((c) => c.nombre)
  ];
}
/* Tablas de módulo que se traducen al usarlas: T(n) en vez de T('…') */
const TABLAS = [
  ...['Hoy', 'Rutas', 'Máquinas', 'Simulacros', 'Aprender', 'Logros', 'Empieza aquí', 'Mi plan', 'Competencias', 'Laboratorio', 'Taller', 'Crear contenido'],
  ...['Secciones', 'Salas', 'Preguntas', 'Sala', 'Máquina', 'Simulacro', 'Portafolio', 'Fácil', 'Media', 'Difícil'],
  ...['Verde azulado', 'Carmesí', 'Cian', 'Índigo', 'Violeta', 'Verde', 'Ámbar', 'Rosa'],
  ...['Sprints', 'Diez preguntas para un rato libre.', 'Por bloques', 'Una parte de la ruta, para afianzarla antes del examen completo.', 'Exámenes completos', 'Toda la ruta, con el tiempo justo.', 'Retos', 'Más difíciles o más largos. Para cuando ya lo tengas dominado.']
];
function claves() {
  const ui = path.join(SRC, 'ui'); const fuentes = [...fs.readdirSync(ui).map((f) => path.join(ui, f)), path.join(SRC, 'academy.js')].map((f) => fs.readFileSync(f, 'utf8'));
  const extra = fs.readFileSync(path.join(ui, '07-extra.js'), 'utf8');
  const aviso = leer(extra, extra.indexOf("const AVISO = '") + 14).v;
  const suite = [...extra.slice(extra.indexOf('const SUITE'), extra.indexOf('const ext ')).matchAll(/^ {2}\['\w+', '[^']+', '([^']+)'/gm)].map((m) => m[1]);
  return new Set([...fuentes.flatMap(delCodigo), ...deLosDatos(), ...TABLAS, aviso, ...suite]);
}
module.exports = { claves, delCodigo };
if (require.main === module) {
  const en = require(path.join(SRC, 'i18n', 'en.js'));
  for (const k of claves()) if (!Object.hasOwn(en, k)) console.log(JSON.stringify(k));
}
