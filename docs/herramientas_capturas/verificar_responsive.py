import json
from playwright.sync_api import sync_playwright
BASE="http://localhost:3000/"
WIDTHS=[320,360,390,768,1024,1280,1920]; ROUTES=["dashboard","movimientos","categorias","presupuestos","reportes"]
res=[]; errs=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--lang=es-CO']); 
    for w in WIDTHS:
        ctx=b.new_context(viewport={"width":w,"height":900}); p=ctx.new_page()
        p.on("pageerror",lambda e: errs.append(str(e))); p.on("console",lambda m: errs.append(m.text) if m.type=="error" else None)
        p.clock.set_fixed_time("2026-12-17T10:00:00-05:00")
        row={"w":w}
        for r in ROUTES:
            p.goto(BASE+"#/"+r); p.reload(); p.wait_for_load_state("networkidle"); p.wait_for_timeout(350)
            row[r]=p.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            row["nav_"+r]=p.evaluate("(()=>{const v=[...document.querySelectorAll('.sidebar,.bottomnav')].find(e=>getComputedStyle(e).display!=='none');return v?v.className:'ninguna'})()")
        res.append(row); ctx.close()
    b.close()
for r in res: print(r["w"], [r[x] for x in ROUTES], r["nav_dashboard"])
print("errores JS/consola:",errs)
json.dump(res,open("/home/claude/build/entrega/evidencias/verificacion_responsive.json","w"),indent=1)
