"""Interfaz de la 1.5.0: idioma, tema, acentos, buscador, zona para soltar, pestañas, plan y dos pestañas abiertas a la vez.

Uso:  python3 tests/e2e_interfaz.py      ARGOS_BROWSERS=chromium,firefox,webkit para los tres motores.
"""
import json
import os
import pathlib
import re

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "dist" / "index.html").as_uri() + "?test"
A = "window.__ARGOS__"
VISTAS = ["hoy", "rutas", "ruta/ens", "maquinas", "maquina/m-copias", "simulacros", "logros", "perfil", "ayuda", "inicio", "plan", "competencias", "laboratorio", "taller", "autores"]
ANCHOS = [320, 360, 390, 768, 900, 1000, 1100, 1280, 1440]
LEER = "JSON.parse(localStorage.getItem('argos/v1/progreso'))"

# Texto visible y atributos legibles que no están marcados como contenido en español
TEXTOS = """() => { const out = []; const es = (e) => e.closest('[lang="es"], textarea, pre, script, style, svg');
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const e = w.currentNode.parentElement; const t = w.currentNode.data.trim(); if (t && !es(e)) out.push(t); }
  for (const e of document.querySelectorAll('[aria-label], [title], [placeholder]')) if (!es(e)) for (const a of ['aria-label', 'title', 'placeholder']) if (e.hasAttribute(a)) out.push(e.getAttribute(a));
  return out; }"""
ESPANOL = re.compile(r"[¿¡ñ]|\b(el|la|los|las|de|del|que|para|con|una?|tus?|más|días?|preguntas?|salas?|sin|por|está|según)\b", re.I)
PROPIOS = re.compile(r"Hespéride Servicios Digitales|Instituto Pegaso de Formación|Consorcio Digital de Arcadia|Yoandy Ramírez Delgado|Cambiar a español|Español|^\w+ de \w+$")


def espera(page, condicion):
    """Como wait_for_function, que con una cadena necesita eval y la CSP de la app lo prohíbe."""
    for _ in range(80):
        if page.evaluate(condicion):
            return
        page.wait_for_timeout(50)
    raise AssertionError("No se ha cumplido: " + condicion)


def ir(page, v):
    page.evaluate(f"v => {A}.go(...v.split('/'))", v)


def idioma(page):
    page.click('#top [data-act="idioma"]')
    assert page.evaluate("document.documentElement.lang") == "en"
    restos = {}
    # Las palabras sueltas («Hecho», «Salir») se detectan porque son una clave del diccionario con otra traducción
    claves = set(page.evaluate("(() => { const en = Object.values(ARGOS_EN); return Object.keys(ARGOS_EN).filter((k) => ARGOS_EN[k] !== k && !en.includes(k)); })()"))
    def revisar(donde):
        for t in page.evaluate(TEXTOS):
            if t in claves or ESPANOL.search(PROPIOS.sub("", t)):
                restos.setdefault(t, donde)
    for v in VISTAS:
        ir(page, v); revisar(v)
    ir(page, "ayuda")
    for t in ["atajos", "fuentes", "acerca"]:
        page.click(f'[data-act="help-tab"][data-tab="{t}"]'); revisar("ayuda/" + t)
    page.evaluate(f"{A}.iniciarSala('ens-1')"); revisar("sala")
    page.click(".opt >> nth=0"); page.click('[data-act="p-check"]'); revisar("sala/comprobada")
    page.click('[data-act="p-salir"]'); revisar("sala/salir"); page.click('[data-act="modal-ok"]')
    page.evaluate(f"{A}.iniciarSimulacro('sim-ens')"); revisar("simulacro"); page.evaluate(f"{A}.finalizar()"); revisar("simulacro/resultado")
    while page.locator(".unlock").count():  # según el azar, puede saltar un logro
        page.click('.unlock [data-act="modal-next"]')
    page.click('.player-top [data-act="p-cerrar"]')
    ir(page, "laboratorio"); page.click('[data-act="lab-evaluar"]'); revisar("laboratorio/rubrica")
    page.keyboard.press("Control+k"); revisar("buscador"); page.keyboard.press("Escape")
    assert not restos, "Textos en español con la interfaz en inglés: " + json.dumps(restos, ensure_ascii=False, indent=1)
    page.reload(); page.wait_for_selector("#view h1")
    assert page.evaluate("document.documentElement.lang") == "en", "el idioma se recuerda"
    page.click('#top [data-act="idioma"]')
    assert page.inner_text('#top .idioma') == "EN"


def tema_y_acentos(page):
    page.click('#top .pts'); espera(page, "document.documentElement.dataset.theme === 'dark'")
    assert page.get_attribute('#top .pts', 'aria-checked') == "true"
    page.reload(); assert page.evaluate("document.documentElement.dataset.theme") == "dark"
    page.click('#top .pts'); espera(page, "document.documentElement.dataset.theme === 'light'")
    ir(page, "perfil"); vistos = set()
    for a in ["carmesi", "cian", "indigo", "violeta", "verde", "ambar", "teal"]:
        page.click(f'[data-act="acento"][data-v="{a}"]')
        vistos.add(page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()"))
        assert page.evaluate("document.activeElement.dataset.v") == a, "el foco sigue en el acento elegido"
    assert len(vistos) == 7, vistos


def buscador(page):
    ir(page, "hoy"); page.keyboard.press("Control+k")
    assert page.evaluate("document.activeElement.id") == "busca-q"
    page.fill("#busca-q", "categorizacion"); assert "Categorización del sistema" in page.inner_text('#busca-r [aria-selected="true"]'), "encuentra sin tildes"
    page.keyboard.press("Enter")
    assert page.evaluate("location.hash") == "#ruta/ens" and page.evaluate("document.activeElement.dataset.id") == "ens-3"
    assert page.evaluate(f"{A}.ui.sesion") is None, "encontrar una sala no la empieza"
    page.keyboard.press("Control+k"); assert "Categorización" in page.inner_text("#busca-r"), "queda en recientes"
    page.keyboard.press("ArrowDown"); page.click(".psearch-vaciar"); assert page.evaluate(f"{A}.P.recientes.length") == 0
    page.fill("#busca-q", "auditoría"); page.click('.psearch [data-cat="pregunta"]')
    q = page.evaluate("document.querySelector('#busca-r [role=option] b').textContent"); page.click('#busca-r [role="option"] >> nth=0')
    ficha = page.inner_text(".ficha"); assert q in ficha and "Aún no la has respondido" in ficha and "Respuesta correcta" not in ficha, "no destripa respuestas"
    page.keyboard.press("Escape"); assert page.locator("#modal").is_hidden()
    page.keyboard.press("Control+k"); page.fill("#busca-q", "<img src=x onerror=alert(1)>"); assert page.locator("#busca-nada").is_visible()
    page.keyboard.press("Escape"); assert page.input_value("#busca-q") == ""; page.keyboard.press("Escape"); assert page.locator("#buscador").is_hidden()


SOLTAR = """([sel, nombre, texto]) => { const dt = new DataTransfer(); dt.items.add(new File([texto], nombre, { type: 'application/json' }));
  const z = document.querySelector(sel); const ev = (t) => new DragEvent(t, { bubbles: true, cancelable: true, dataTransfer: dt });
  z.dispatchEvent(ev('dragover')); const encima = z.closest('.pdz')?.classList.contains('encima') || false;
  const d = ev('drop'); z.dispatchEvent(d); return [encima, d.defaultPrevented]; }"""


def zona(page):
    ir(page, "autores")
    assert page.evaluate(SOLTAR, [".pdz-tarjeta", "soltado.json", '{"schema":"argos-pack/v1"}']) == [True, True]
    espera(page, "document.querySelector('#pack-archivo-n').textContent === 'soltado.json'")
    espera(page, "document.querySelector('#pack-editor').value.startsWith('{\"schema\"')")
    assert page.evaluate(SOLTAR, ["#view h1", "fuera.json", "{}"]) == [False, True], "soltar fuera no abre el archivo ni saca de la app"
    ir(page, "perfil"); nombre = page.evaluate(f"{A}.P.perfil.nombre")
    page.evaluate(SOLTAR, [".pdz-tarjeta", "copia.json", json.dumps({"app": "argos", "progreso": {"v": 2, "xp": 77, "perfil": {"nombre": "Soltado"}}})])
    page.wait_for_selector("#modal .dialog"); page.keyboard.press("Escape")
    assert page.evaluate(f"{A}.P.perfil.nombre") == nombre, "sin confirmar no se importa"
    page.evaluate(SOLTAR, [".pdz-tarjeta", "roto.json", "{"]); espera(page, "document.querySelector('#toast').textContent.includes('JSON')")


def plan(page):
    page.evaluate("localStorage.clear()"); page.reload(); ir(page, "plan")
    for r in ["iso27001", "continuidad"]:
        page.uncheck(f'#plan-form [value="{r}"]')
    page.uncheck('#plan-form [value="ens"]'); page.click('#plan-form [type="submit"]')
    assert page.inner_text("#plan-err") == "Elige al menos una ruta."
    page.check('#plan-form [value="ens"]'); page.click('#plan-form [type="submit"]')
    assert page.evaluate(f"{A}.P.plan.rutas") == ["ens"] and page.locator(".ptask-fila").count() >= 1
    t = page.evaluate(f"{A}.P.plan.hoy.tareas[0]"); assert t["tipo"] == "sala"
    page.evaluate(f"id => {{ {A}.P.salas[id] = {{ mejor: 1, intentos: 1, ultima: '' }}; {A}.go('plan'); }}", t["id"])
    assert page.locator(".ptask-fila.hecha").count() == 1, "la tarea se marca sola al superar la sala"
    ir(page, "hoy"); assert page.locator('[data-act="go"][data-view="plan"]').count() >= 1
    page.reload(); assert page.evaluate(f"{A}.P.plan.hoy.tareas[0].id") == t["id"], "la lista de hoy no cambia al recargar"
    ir(page, "plan"); h2 = page.inner_text("#h-cal")
    page.click('[data-act="cal-mes"][data-n="1"]'); assert page.inner_text("#h-cal") != h2
    assert page.locator(".pcal-dia").count() in (28, 29, 30, 31)
    page.click('[data-act="plan-quitar"]'); page.click('[data-act="modal-ok"]'); assert page.evaluate(f"{A}.P.plan") is None


def dos_pestanas(ctx, page):
    page.evaluate("localStorage.clear()"); page.reload(); page.wait_for_selector("#view h1")
    page.evaluate(f"{A}.iniciarSala('ens-1')"); page.evaluate("() => { window.avisos = 0; addEventListener('storage', () => { avisos++; }); }")
    otra = ctx.new_page(); otra.goto(URL); otra.wait_for_selector("#modal .dialog")
    assert "sesión a medias" in otra.inner_text("#modal"), "la segunda pestaña pregunta en vez de quitarle la sala a la primera"
    otra.keyboard.press("Escape")
    f = otra.evaluate(f"{A}.D.maquinas[0].flags[0]")
    otra.evaluate(f"{A}.go('maquina', 'm-copias')")
    otra.click(f'[data-act="flag-opt"][data-id="{f["id"]}"][data-o="{f["c"]}"]'); otra.click(f'[data-act="flag-enviar"][data-id="{f["id"]}"]')
    assert otra.evaluate(f"{A}.P.xp") == 30
    page.click(".opt >> nth=0"); page.click('[data-act="p-check"]')
    s = page.evaluate(LEER)
    assert s["maquinas"]["m-copias"]["flags"] == [f["id"]] and s["xp"] >= 30 and len(s["respuestas"]) == 1, "se conserva lo hecho en las dos"
    # Continuar en la segunda cierra la sesión en la primera, sin perder la respuesta ya comprobada
    otra.evaluate(f"{A}.go('hoy')"); otra.click('[data-act="continuar-sesion"]'); assert otra.locator('[data-act="p-next"]').is_visible()
    otra.wait_for_timeout(300); print("    avisos de la otra pestaña:", page.evaluate("avisos"), page.evaluate("[document.hidden, document.hasFocus(), JSON.parse(localStorage.getItem('argos/v1/progreso')).sesion?.pestana, sessionStorage.getItem('argos/pestana'), localStorage.getItem('argos/v1/progreso/rev')]"), otra.evaluate("[sessionStorage.getItem('argos/pestana'), localStorage.getItem('argos/v1/progreso/rev')]"), flush=True)
    page.bring_to_front(); espera(page, f"{A}.ui.sesion === null"); assert page.locator("#player").is_hidden()
    otra.bring_to_front(); otra.click('[data-act="p-next"]'); assert otra.evaluate(LEER + ".sesion.i") == 1
    # Una pestaña congelada no recibe el aviso: se pone al día al volver a ella
    otra.close(); page.evaluate(f"{A}.go('hoy')")
    page.evaluate("""() => { const k = 'argos/v1/progreso', p = JSON.parse(localStorage.getItem(k)); p.xp = 4321; localStorage.setItem(k, JSON.stringify(p)); localStorage.setItem(k + '/rev', 'otra'); dispatchEvent(new Event('focus')); }""")
    assert page.evaluate(f"{A}.P.xp") == 4321 and "4321" in page.inner_text("#top").replace(".", ""), "al volver a la pestaña se ve lo último guardado"


def fuerza_bruta(page):
    page.evaluate("localStorage.clear()"); page.reload(); ir(page, "maquina/m-ensalta")
    f = page.evaluate(f"{A}.D.maquinas.find((m) => m.id === 'm-ensalta').flags[0]")
    for i in [x for x in range(4) if x != f["c"]] + [f["c"]]:
        page.click(f'[data-act="flag-opt"][data-id="{f["id"]}"][data-o="{i}"]'); page.click(f'[data-act="flag-enviar"][data-id="{f["id"]}"]')
    assert page.evaluate(f"{A}.P.xp") == 15, "probar las cuatro opciones deja la flag de 60 XP en 15"


def ancho_pintado(page, w):
    """Cambia el ancho y espera a que se pinte: antes, Chromium puede dar medidas intermedias que nadie llega a ver."""
    page.set_viewport_size({"width": w, "height": 860})
    page.evaluate("() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))")


def pestanas_y_anchos(page):
    ir(page, "hoy"); page.click('.nav [data-view="logros"]')
    x = page.evaluate("[...document.querySelectorAll('.nav .pltabs i')].map((i) => Math.round(new DOMMatrix(i.style.transform).e - document.querySelector('.nav [aria-current]').offsetLeft))")
    assert x == [0, 0], f"las gotas acaban bajo la pestaña activa: {x}"
    desborda = []
    for en in [False, True]:
        if en:
            page.click('#top [data-act="idioma"]')
        # Una visita por sección y los anchos dentro: Firefox y WebKit limitan los cambios de dirección seguidos
        for v in VISTAS:
            ir(page, v)
            for w, ancho in [(w, False) for w in ANCHOS] + [(320, True)]:
                # Quien no tiene la fuente de Apple ve otra más ancha: el interletraje lo reproduce en cualquier equipo
                ancho_pintado(page, w); page.evaluate("(x) => { document.body.style.letterSpacing = x; }", ".09em" if ancho else "")
                d = page.evaluate("document.documentElement.scrollWidth - innerWidth")
                if d > 0:
                    desborda.append(f"{v}: {d} px a {w} px{' con texto ancho' if ancho else ''} ({'en' if en else 'es'})")
        page.evaluate("document.body.style.letterSpacing = ''")
        for w in ANCHOS:
            ancho_pintado(page, w)
            fuera = page.evaluate("""() => { const v = [...document.querySelectorAll('.brand, .nav button, .top-end > *')].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
              return v.some((r) => r.right > innerWidth + 1 || r.left < 0) || v.some((r, i) => i && r.left < v[i - 1].right - 1); }""")
            assert not fuera, f"la barra superior se pisa a {w} px ({'en' if en else 'es'})"
            corto = page.evaluate("[...document.querySelectorAll('.tabbar button span')].filter((e) => e.offsetParent && e.offsetWidth > 1 && e.scrollWidth > e.parentElement.clientWidth + 1).map((e) => e.textContent)")
            assert not corto, f"pestañas cortadas a {w} px: {corto}"
    assert not desborda, f"vistas más anchas que la pantalla: {desborda}"
    page.set_viewport_size({"width": 1280, "height": 860}); page.click('#top [data-act="idioma"]')


def main():
    with sync_playwright() as pw:
        for name in os.getenv("ARGOS_BROWSERS", "chromium").split(","):
            b = getattr(pw, name).launch(timeout=30000, executable_path=(os.environ.get("PW_CHROMIUM") if name == "chromium" else None) or None)
            ctx = b.new_context(viewport={"width": 1280, "height": 860}, locale="es-ES", reduced_motion="reduce"); ctx.set_default_timeout(8000)
            page = ctx.new_page(); errores = []
            page.on("pageerror", lambda e: errores.append(str(e)))
            page.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)
            page.goto(URL); page.wait_for_selector("#view h1")
            for prueba in [idioma, tema_y_acentos, buscador, zona, plan, fuerza_bruta, pestanas_y_anchos]:
                prueba(page); print(f"  ✔ {name}: {prueba.__name__}", flush=True)
            dos_pestanas(ctx, page); print(f"  ✔ {name}: dos_pestanas", flush=True)
            assert not errores, errores[:5]
            b.close()


if __name__ == "__main__":
    main()
