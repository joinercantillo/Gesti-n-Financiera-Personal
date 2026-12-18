(() => {
'use strict';
const C = window.APP_CONFIG, $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cur = new Intl.NumberFormat(C.LOCALE, { style: 'currency', currency: C.CURRENCY, minimumFractionDigits: 0, maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat(C.LOCALE, { notation: 'compact', maximumFractionDigits: 1 });
const money = (n) => cur.format(n);
const today = new Date().toLocaleDateString('sv-SE');
const S = { month: today.slice(0, 7), cats: [], txs: [], f: { type: '', cat: '', q: '' }, trend: [] };
const PAL = ['#2c6fbb', '#e67e22', '#8e44ad', '#c0392b', '#16a085', '#f1c40f', '#e84393', '#34495e'];

/* ---------- API ---------- */
const api = async (method, path, body) => {
  const r = await fetch(C.API_BASE + path, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(), j = t ? JSON.parse(t) : null;
  if (!r.ok) { const m = j && j.message; throw new Error(Array.isArray(m) ? m.join('. ') : m || 'Error ' + r.status); }
  return j;
};

/* ---------- utilidades ---------- */
const shift = (m, d) => { const [y, mo] = m.split('-').map(Number), x = new Date(y, mo - 1 + d, 1); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); };
const mLabel = (m, o = { month: 'long', year: 'numeric' }) => { const [y, mo] = m.split('-').map(Number), s = new Date(y, mo - 1, 1).toLocaleDateString(C.LOCALE, o); return s.charAt(0).toUpperCase() + s.slice(1); };
const range = (m) => { const [y, mo] = m.split('-').map(Number); return `from=${m}-01&to=${m}-${String(new Date(y, mo, 0).getDate()).padStart(2, '0')}`; };
const dLabel = (d) => new Date(d + 'T00:00:00').toLocaleDateString(C.LOCALE, { day: '2-digit', month: 'short' });
const color = (c, i = 0) => (/^#[0-9a-fA-F]{3,8}$/.test(c?.color || '') ? c.color : PAL[i % PAL.length]);
const catOf = (id) => S.cats.find((c) => c.id === id);
const toast = (msg, bad) => { const t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = msg; $('#toasts').append(t); setTimeout(() => t.remove(), 4200); };
const ic = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ROUTES = {
  dashboard: ['Dashboard', ic('<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>')],
  movimientos: ['Movimientos', ic('<path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/>')],
  categorias: ['Categorías', ic('<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.2"/>')],
  presupuestos: ['Presupuestos', ic('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>')],
  reportes: ['Reportes', ic('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>')],
};
const navHtml = Object.entries(ROUTES).map(([k, [t, i]]) => `<a class="nl" href="#/${k}" data-r="${k}">${i}<span>${t}</span></a>`).join('');
$('#sidenav').innerHTML = navHtml; $('#bottomnav').innerHTML = navHtml;

/* ---------- gráficos SVG ---------- */
function donut(items) {
  const tot = items.reduce((a, b) => a + b.total, 0), R = 62, L = 2 * Math.PI * R; let off = 0;
  if (!tot) return '<p class="empty">Sin gastos en este mes.</p>';
  const arcs = items.map((x, i) => { const len = (x.total / tot) * L, s = `<circle r="${R}" cx="90" cy="90" fill="none" stroke="${x.color}" stroke-width="26" stroke-dasharray="${len} ${L - len}" stroke-dashoffset="${-off}" transform="rotate(-90 90 90)"/>`; off += len; return s; }).join('');
  return `<div class="donut"><svg viewBox="0 0 180 180" role="img" aria-label="Gastos por categoría">${arcs}<text x="90" y="86" text-anchor="middle" font-size="11" fill="#64748b">Total gastos</text><text x="90" y="105" text-anchor="middle" font-size="15" font-weight="700" fill="#14243a">${esc(compact.format(tot))}</text></svg>
  <ul class="legend">${items.map((x) => `<li><span class="dot" style="background:${x.color}"></span>${esc(x.name)}<em>${Math.round((x.total / tot) * 100)}%</em></li>`).join('')}</ul></div>`;
}
function bars(el, d) {
  const w = el.clientWidth || 600, h = 230, p = { l: 46, r: 6, t: 10, b: 26 }, max = Math.max(1, ...d.flatMap((x) => [x.income, x.expenses]));
  const pw = 10 ** Math.floor(Math.log10(max)), top = (Math.ceil((max / pw) * 2) / 2) * pw, gw = (w - p.l - p.r) / d.length, bw = Math.min(26, gw * 0.3), y = (v) => p.t + (h - p.t - p.b) * (1 - v / top);
  let s = '';
  for (let i = 0; i <= 4; i++) { const v = (top * i) / 4; s += `<line x1="${p.l}" x2="${w - p.r}" y1="${y(v)}" y2="${y(v)}" stroke="#e2e8f0"/><text x="${p.l - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#64748b">${compact.format(v)}</text>`; }
  d.forEach((x, i) => { const cx = p.l + gw * i + gw / 2;
    s += `<rect x="${cx - bw - 2}" y="${y(x.income)}" width="${bw}" height="${h - p.b - y(x.income)}" rx="4" fill="#2e8b57"><title>${esc(mLabel(x.m))}: ingresos ${esc(money(x.income))}</title></rect>`;
    s += `<rect x="${cx + 2}" y="${y(x.expenses)}" width="${bw}" height="${h - p.b - y(x.expenses)}" rx="4" fill="#d9534f"><title>${esc(mLabel(x.m))}: gastos ${esc(money(x.expenses))}</title></rect>`;
    s += `<text x="${cx}" y="${h - 8}" text-anchor="middle" font-size="12" fill="#64748b" >${esc(mLabel(x.m, { month: 'short' }))}</text>`; });
  el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" height="${h}" role="img" aria-label="Ingresos y gastos de los últimos meses">${s}</svg>`;
}
const progress = (b, spent) => { const pct = (spent / b.limit) * 100, cls = pct > 100 ? 'o' : pct >= 75 ? 'w' : '';
  return `<div class="prog"><div class="row"><span><span class="dot" style="background:${color(b.category)}"></span> <b>${esc(b.category.name)}</b></span><span>${money(spent)} / ${money(b.limit)}</span></div>
  <div class="bar ${cls}" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100" aria-label="Consumo de ${esc(b.category.name)}"><i style="width:${Math.min(100, pct)}%"></i></div>
  <span class="pct">${Math.round(pct)}% consumido · ${spent > b.limit ? 'excedido por ' + money(spent - b.limit) : 'disponible ' + money(b.limit - spent)}</span></div>`; };
const spentMap = (byCat) => Object.fromEntries(byCat.filter((r) => r.type === 'expense').map((r) => [r.categoryId, r.total]));
const txItem = (t) => `<li><span class="dot" style="background:${color(t.category)}"></span><div class="tx"><b>${esc(t.description)}</b><small>${esc(t.category.name)} · ${dLabel(t.date)}</small></div><span class="amt ${t.type}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</span></li>`;
const kpi = (cls, l, v, sub) => `<div class="card kpi ${cls}"><small>${l}</small><b>${money(v)}</b><i>${sub}</i></div>`;
const loadTrend = async () => { S.trend = await Promise.all(Array.from({ length: 6 }, (_, i) => shift(S.month, i - 5)).map(async (m) => ({ m, ...(await api('GET', '/reports/monthly?month=' + m)) }))); };

/* ---------- vistas ---------- */
const V = {};
V.dashboard = async (el) => {
  const m = S.month;
  const [rep, byCat, txs, buds] = await Promise.all([api('GET', '/reports/monthly?month=' + m), api('GET', '/reports/categories?month=' + m), api('GET', `/transactions?${range(m)}`), api('GET', '/budgets?month=' + m), loadTrend()]);
  const exp = byCat.filter((r) => r.type === 'expense').sort((a, b) => b.total - a.total).map((r, i) => ({ name: r.category, total: r.total, color: color(catOf(r.categoryId), i) })), sp = spentMap(byCat);
  const rate = rep.income ? Math.round((rep.balance / rep.income) * 100) : 0;
  el.innerHTML = `<div class="grid kpis">${kpi('inc', 'Ingresos', rep.income, 'Total del mes')}${kpi('exp', 'Gastos', rep.expenses, rep.income ? Math.round((rep.expenses / rep.income) * 100) + '% de los ingresos' : 'Total del mes')}${kpi('bal', 'Balance', rep.balance, rep.income ? 'Ahorro del ' + rate + '%' : 'Ingresos − gastos')}</div>
  <div class="grid two"><section class="card"><h2>Ingresos vs. gastos <span class="lg"><span><span class="dot" style="background:#2e8b57"></span> Ingresos</span><span><span class="dot" style="background:#d9534f"></span> Gastos</span></span></h2><div class="chart" id="trend"></div></section>
  <section class="card"><h2>Gastos por categoría</h2>${donut(exp)}</section></div>
  <div class="grid two eq"><section class="card"><h2>Presupuestos del mes <a href="#/presupuestos" class="pct">Ver todos</a></h2>${buds.length ? buds.slice(0, 4).map((b) => progress(b, sp[b.category.id] || 0)).join('') : '<p class="empty">No hay presupuestos para este mes.</p>'}</section>
  <section class="card"><h2>Últimos movimientos <a href="#/movimientos" class="pct">Ver todos</a></h2>${txs.length ? `<ul class="list">${txs.slice(0, 5).map(txItem).join('')}</ul>` : '<p class="empty">Sin movimientos este mes.</p>'}</section></div>`;
  bars($('#trend'), S.trend);
};

V.movimientos = async (el) => {
  S.txs = await api('GET', `/transactions?${range(S.month)}`);
  const f = S.f;
  el.innerHTML = `<div class="filters"><input type="search" id="fq" placeholder="Buscar descripción…" aria-label="Buscar" value="${esc(f.q)}">
  <select id="ft" aria-label="Tipo"><option value="">Todos los tipos</option><option value="income">Ingresos</option><option value="expense">Gastos</option></select>
  <select id="fc" aria-label="Categoría"><option value="">Todas las categorías</option>${S.cats.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div><section class="card" id="res"></section>`;
  $('#ft').value = f.type; $('#fc').value = f.cat;
  const paint = () => {
    const q = f.q.toLowerCase(), rows = S.txs.filter((t) => (!f.type || t.type === f.type) && (!f.cat || t.categoryId === +f.cat) && (!q || t.description.toLowerCase().includes(q)));
    const net = rows.reduce((a, t) => a + (t.type === 'income' ? t.amount : -t.amount), 0);
    const acts = (t) => `<div class="acts"><button class="btn sm" data-act="edit" data-id="${t.id}">Editar</button><button class="btn sm danger" data-act="del" data-id="${t.id}">Eliminar</button></div>`;
    $('#res').innerHTML = rows.length ? `<h2>${rows.length} movimientos <span class="pct">Neto: ${money(net)}</span></h2>
    <div class="d-only"><table><thead><tr><th>Fecha</th><th>Descripción</th><th>Categoría</th><th class="ct">Tipo</th><th class="r">Monto</th><th></th></tr></thead><tbody>${rows.map((t) => `<tr><td>${dLabel(t.date)}</td><td>${esc(t.description)}</td><td><span class="dot" style="background:${color(t.category)}"></span> ${esc(t.category.name)}</td><td class="ct"><span class="badge ${t.type}">${t.type === 'income' ? 'Ingreso' : 'Gasto'}</span></td><td class="r amt ${t.type}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td><td>${acts(t)}</td></tr>`).join('')}</tbody></table></div>
    <ul class="list m-only">${rows.map((t) => txItem(t).replace('</li>', `</li>`).replace(/<span class="amt/, `<span class="amt`).replace('</span></li>', `</span><button class="btn sm" data-act="edit" data-id="${t.id}" aria-label="Editar">✎</button><button class="btn sm danger" data-act="del" data-id="${t.id}" aria-label="Eliminar">✕</button></li>`)).join('')}</ul>` : '<p class="empty">No hay movimientos con estos filtros.</p>';
  };
  $('#fq').oninput = (e) => { f.q = e.target.value; paint(); }; $('#ft').onchange = (e) => { f.type = e.target.value; paint(); }; $('#fc').onchange = (e) => { f.cat = e.target.value; paint(); };
  paint();
};

V.categorias = async (el) => {
  const box = (t) => S.cats.filter((c) => c.type === t).map((c, i) => `<div class="card cat"><span class="sw" style="background:${color(c, i)}"></span><div><b>${esc(c.name)}</b><span class="badge ${c.type}">${c.type === 'income' ? 'Ingreso' : 'Gasto'}</span></div><button class="btn sm danger" data-act="delcat" data-id="${c.id}" aria-label="Eliminar ${esc(c.name)}">Eliminar</button></div>`).join('');
  el.innerHTML = `<div class="head"><p>${S.cats.length} categorías registradas. No se puede eliminar una categoría con movimientos asociados.</p><button class="btn primary" data-act="newcat">+ Nueva categoría</button></div>
  <h2 style="font-size:16px">Categorías de ingreso</h2><div class="grid cols" style="margin-bottom:22px">${box('income') || '<p class="empty">Sin categorías.</p>'}</div>
  <h2 style="font-size:16px">Categorías de gasto</h2><div class="grid cols">${box('expense') || '<p class="empty">Sin categorías.</p>'}</div>`;
};

V.presupuestos = async (el) => {
  const [buds, byCat] = await Promise.all([api('GET', '/budgets?month=' + S.month), api('GET', '/reports/categories?month=' + S.month)]), sp = spentMap(byCat);
  const tl = buds.reduce((a, b) => a + b.limit, 0), ts = buds.reduce((a, b) => a + (sp[b.category.id] || 0), 0);
  el.innerHTML = `<div class="head"><p>Límite total <b>${money(tl)}</b> · ejecutado <b>${money(ts)}</b></p><button class="btn primary" data-act="newbud">+ Nuevo presupuesto</button></div>
  ${buds.length ? `<div class="grid cols" style="grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr))">${buds.map((b) => `<section class="card">${progress(b, sp[b.category.id] || 0)}<div class="acts" style="margin-top:12px"><button class="btn sm danger" data-act="delbud" data-id="${b.id}">Eliminar</button></div></section>`).join('')}</div>` : '<div class="card empty">No hay presupuestos para este mes.</div>'}
  <p class="hint">El consumo se calcula en el dashboard comparando cada límite con el reporte por categorías del mes.</p>`;
};

V.reportes = async (el) => {
  const m = S.month, [rep, byCat] = await Promise.all([api('GET', '/reports/monthly?month=' + m), api('GET', '/reports/categories?month=' + m), loadTrend()]);
  const block = (t, cls) => { const r = byCat.filter((x) => x.type === t).sort((a, b) => b.total - a.total), tot = r.reduce((a, b) => a + b.total, 0);
    return `<section class="card"><h2>${t === 'income' ? 'Ingresos' : 'Gastos'} por categoría <span class="amt ${t}">${money(tot)}</span></h2>${r.length ? r.map((x, i) => `<div class="prog"><div class="row"><span><span class="dot" style="background:${color(catOf(x.categoryId), i)}"></span> ${esc(x.category)}</span><span>${money(x.total)} <span class="pct">· ${Math.round((x.total / tot) * 100)}%</span></span></div><div class="bar"><i style="width:${(x.total / tot) * 100}%;background:${color(catOf(x.categoryId), i)}"></i></div></div>`).join('') : '<p class="empty">Sin datos.</p>'}</section>`; };
  el.innerHTML = `<div class="grid kpis">${kpi('inc', 'Ingresos', rep.income, 'Reporte mensual')}${kpi('exp', 'Gastos', rep.expenses, 'Reporte mensual')}${kpi('bal', 'Balance', rep.balance, 'Ingresos − gastos')}</div>
  <div class="grid two eq">${block('income')}${block('expense')}</div>
  <section class="card"><h2>Evolución de los últimos 6 meses</h2><div class="tw"><table><thead><tr><th>Mes</th><th class="r">Ingresos</th><th class="r">Gastos</th><th class="r">Balance</th></tr></thead><tbody>${[...S.trend].reverse().map((x) => `<tr><td>${esc(mLabel(x.m, { month: 'short', year: 'numeric' }))}</td><td class="r">${money(x.income)}</td><td class="r">${money(x.expenses)}</td><td class="r amt ${x.balance >= 0 ? 'income' : 'expense'}">${money(x.balance)}</td></tr>`).join('')}</tbody></table></div></section>`;
};

/* ---------- formularios (modal) ---------- */
const modal = $('#modal');
const form = (title, body, onOk, label = 'Guardar') => {
  modal.innerHTML = `<form class="f" novalidate><h2>${title}</h2>${body}<p class="err" id="ferr" role="alert"></p><div class="btns"><button type="button" class="btn" id="fx">Cancelar</button><button class="btn primary${label === 'Eliminar' ? ' bad' : ''}">${label}</button></div></form>`;
  const fm = $('form', modal); $('#fx').onclick = () => modal.close();
  fm.onsubmit = async (e) => { e.preventDefault(); $('#ferr').textContent = ''; try { await onOk(new FormData(fm), fm); modal.close(); render(); } catch (er) { $('#ferr').textContent = er.message; } };
  modal.showModal();
};
const opts = (list, sel) => list.map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
function txForm(t) {
  const type = t?.type || 'expense', d = t?.date || (today.startsWith(S.month) ? today : S.month + '-01');
  form(t ? 'Editar movimiento' : 'Nuevo movimiento', `<div class="seg" role="radiogroup" aria-label="Tipo"><label><input type="radio" name="type" value="expense" ${type === 'expense' ? 'checked' : ''}><span>Gasto</span></label><label><input type="radio" name="type" value="income" ${type === 'income' ? 'checked' : ''}><span>Ingreso</span></label></div>
  <label>Monto (${C.CURRENCY})<input name="amount" type="number" inputmode="decimal" step="0.01" min="0.01" required value="${t ? t.amount : ''}" placeholder="45000"></label>
  <label>Descripción<input name="description" maxlength="160" required value="${esc(t?.description || '')}" placeholder="Compra de mercado"></label>
  <div class="row2"><label>Fecha<input name="date" type="date" required value="${d}"></label><label>Categoría<select name="categoryId" id="fcat"></select></label></div>`,
  async (fd) => { const body = { type: fd.get('type'), amount: Number(fd.get('amount')), description: fd.get('description'), date: fd.get('date'), categoryId: Number(fd.get('categoryId')) };
    t ? await api('PATCH', '/transactions/' + t.id, body) : await api('POST', '/transactions', body); toast(t ? 'Movimiento actualizado' : 'Movimiento registrado'); });
  const fill = () => { const ty = $('input[name=type]:checked', modal).value; $('#fcat').innerHTML = opts(S.cats.filter((c) => c.type === ty), t?.categoryId); };
  modal.querySelectorAll('input[name=type]').forEach((r) => (r.onchange = fill)); fill();
}
const catForm = () => form('Nueva categoría', `<label>Nombre<input name="name" maxlength="80" required placeholder="Mascotas"></label><div class="row2"><label>Tipo<select name="type"><option value="expense">Gasto</option><option value="income">Ingreso</option></select></label><label>Color<input name="color" type="color" value="#2c6fbb" style="height:40px;padding:3px"></label></div>`,
  async (fd) => { await api('POST', '/categories', { name: fd.get('name'), type: fd.get('type'), color: fd.get('color') }); toast('Categoría creada'); });
const budForm = () => form('Nuevo presupuesto', `<label>Categoría de gasto<select name="categoryId">${opts(S.cats.filter((c) => c.type === 'expense'))}</select></label><div class="row2"><label>Mes<input name="month" required pattern="\\d{4}-\\d{2}" inputmode="numeric" placeholder="AAAA-MM" value="${S.month}"></label><label>Límite (${C.CURRENCY})<input name="limit" type="number" step="0.01" min="0.01" required placeholder="500000"></label></div>`,
  async (fd) => { await api('POST', '/budgets', { categoryId: Number(fd.get('categoryId')), month: fd.get('month'), limit: Number(fd.get('limit')) }); toast('Presupuesto creado'); }, 'Crear');
const confirmDel = (what, fn) => form('Confirmar eliminación', `<p style="margin:0">¿Eliminar ${esc(what)}? Esta acción no se puede deshacer.</p>`, async () => { await fn(); toast('Eliminado correctamente'); }, 'Eliminar');

/* ---------- navegación ---------- */
async function render() {
  const key = (location.hash.match(/^#\/(\w+)/) || [])[1]; const r = ROUTES[key] ? key : 'dashboard';
  $('#title').textContent = ROUTES[r][0]; $('#monthLabel').textContent = mLabel(S.month);
  document.querySelectorAll('.nl').forEach((a) => (a.dataset.r === r ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  const el = $('#main'); el.innerHTML = '<p class="empty">Cargando…</p>';
  try { S.cats = await api('GET', '/categories'); await V[r](el); }
  catch (e) { el.innerHTML = `<div class="card empty"><b>No se pudo conectar con la API</b><p>${esc(e.message)}</p><button class="btn" onclick="location.reload()">Reintentar</button></div>`; }
}
$('#prev').onclick = () => { S.month = shift(S.month, -1); render(); };
$('#next').onclick = () => { S.month = shift(S.month, 1); render(); };
$('#newTx').onclick = $('#fab').onclick = () => txForm();
$('#main').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return; const id = +b.dataset.id, a = b.dataset.act;
  if (a === 'edit') txForm(S.txs.find((t) => t.id === id));
  if (a === 'del') { const t = S.txs.find((x) => x.id === id); confirmDel(`el movimiento «${t.description}»`, () => api('DELETE', '/transactions/' + id)); }
  if (a === 'newcat') catForm(); if (a === 'newbud') budForm();
  if (a === 'delcat') confirmDel(`la categoría «${catOf(id).name}»`, () => api('DELETE', '/categories/' + id));
  if (a === 'delbud') confirmDel('este presupuesto', () => api('DELETE', '/budgets/' + id));
});
modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
window.addEventListener('hashchange', render);
let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const t = $('#trend'); if (t && S.trend.length) bars(t, S.trend); }, 150); });
if (!location.hash) location.hash = '#/dashboard'; else render();
})();
