from playwright.sync_api import sync_playwright
BASE="http://localhost:3000/"
OUT="/home/claude/build/entrega/capturas_dashboard/"
DEVICES={
 "escritorio":dict(w=1440,h=900,dpr=1,mobile=False),
 "tablet":dict(w=820,h=1180,dpr=1,mobile=False),
 "movil":dict(w=390,h=844,dpr=2,mobile=True),
}
def settle(p,ms=450):
    p.wait_for_load_state("networkidle"); p.wait_for_timeout(ms)
def fit(p,d,cap=2300):
    p.set_viewport_size({"width":d["w"],"height":d["h"]}); p.wait_for_timeout(150)
    h=p.evaluate("document.documentElement.scrollHeight")
    p.set_viewport_size({"width":d["w"],"height":min(max(h,d["h"]),cap)}); p.wait_for_timeout(400)
def go(p,route):
    p.goto(BASE+"#/"+route); p.reload(); settle(p)
def new_btn(p): return p.locator("#newTx, #fab").locator("visible=true").first
import sys
ONLY=sys.argv[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--lang=es-CO'])
    for name,d in [(ONLY,DEVICES[ONLY])]:
        ctx=b.new_context(viewport={"width":d["w"],"height":d["h"]},device_scale_factor=d["dpr"],is_mobile=d["mobile"],has_touch=d["mobile"],locale="es-CO",timezone_id="America/Bogota")
        p=ctx.new_page(); p.clock.set_fixed_time("2026-12-17T10:00:00-05:00")
        errs=[]; p.on("console",lambda m: errs.append(m.text) if m.type=="error" else None); p.on("pageerror",lambda e: errs.append(str(e)))
        shots=[]
        def snap(fn,full=True):
            if full: fit(p,d)
            p.screenshot(path=f"{OUT}{name}/{fn}.png"); shots.append(fn)
        for i,(route,fn) in enumerate([("dashboard","01_dashboard"),("movimientos","02_movimientos"),("categorias","04_categorias"),("presupuestos","05_presupuestos"),("reportes","06_reportes")]):
            go(p,route); snap(fn)
            if route=="movimientos":
                p.fill("#fq","mercado"); p.wait_for_timeout(300); snap("03_movimientos_filtro")
                p.fill("#fq","")
        if name!="tablet":
            # flujo: registrar un gasto
            go(p,"dashboard"); p.set_viewport_size({"width":d["w"],"height":d["h"]})
            new_btn(p).click(); p.wait_for_timeout(300)
            p.fill("input[name=amount]","85000"); p.fill("input[name=description]","Almuerzo con clientes")
            p.select_option("#fcat",label="Alimentación"); p.wait_for_timeout(200)
            p.screenshot(path=f"{OUT}{name}/07_formulario_nuevo_movimiento.png")
            p.click("form.f button.primary"); settle(p,500)
            go_after=p.evaluate("location.hash")
            p.goto(BASE+"#/movimientos"); p.reload(); settle(p)
            fit(p,d); p.screenshot(path=f"{OUT}{name}/08_movimiento_registrado.png")
            # error de regla: presupuesto duplicado
            go(p,"presupuestos"); p.set_viewport_size({"width":d["w"],"height":d["h"]})
            p.get_by_role("button",name="+ Nuevo presupuesto").click(); p.wait_for_timeout(250)
            p.fill("input[name=limit]","500000"); p.click("form.f button.primary"); p.wait_for_timeout(500)
            p.screenshot(path=f"{OUT}{name}/09_error_presupuesto_duplicado.png"); p.click("#fx")
            # error de regla: categoría con movimientos
            go(p,"categorias"); p.set_viewport_size({"width":d["w"],"height":d["h"]})
            p.get_by_label("Eliminar Alimentación").click(); p.wait_for_timeout(250)
            p.click("form.f button.primary"); p.wait_for_timeout(500)
            p.screenshot(path=f"{OUT}{name}/10_error_categoria_con_movimientos.png")
        print(name,"capturas:",len(shots),"errores de consola:",errs)
        ctx.close()
    b.close()
