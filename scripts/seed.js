'use strict';
/** Carga datos de demostración (COP) a través de la propia API HTTP, validando así las reglas de negocio. */
const BASE = process.env.API || 'http://localhost:3000/api/v1';
const call = async (m, p, b) => {
  const r = await fetch(BASE + p, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
  const t = await r.text(); const j = t ? JSON.parse(t) : null;
  if (!r.ok) throw new Error(`${m} ${p} -> ${r.status} ${JSON.stringify(j)}`);
  return j;
};
(async () => {
  const cats = {};
  const defs = [
    ['Salario', 'income', '#2E8B57'], ['Freelance', 'income', '#16A085'], ['Otros ingresos', 'income', '#27AE60'],
    ['Alimentación', 'expense', '#E67E22'], ['Vivienda', 'expense', '#2C6FBB'], ['Transporte', 'expense', '#8E44AD'],
    ['Servicios', 'expense', '#C0392B'], ['Salud', 'expense', '#E84393'], ['Entretenimiento', 'expense', '#F1C40F'], ['Educación', 'expense', '#34495E'],
  ];
  for (const [name, type, color] of defs) cats[name] = (await call('POST', '/categories', { name, type, color })).id;

  const T = [];
  const add = (type, amount, description, date, c) => T.push({ type, amount, description, date, categoryId: cats[c] });
  const months = [['2026-07', 7], ['2026-08', 8], ['2026-09', 9], ['2026-10', 10], ['2026-11', 11]];
  const k = [0.92, 1.0, 0.96, 1.05, 0.98];
  months.forEach(([m], i) => {
    add('income', 4200000, 'Nómina mensual', `${m}-01`, 'Salario');
    if (i % 2 === 0) add('income', Math.round(650000 * k[i] / 1000) * 1000, 'Proyecto de diseño web', `${m}-18`, 'Freelance');
    add('expense', 1350000, 'Arriendo apartamento', `${m}-03`, 'Vivienda');
    add('expense', Math.round(780000 * k[i] / 1000) * 1000, 'Mercado y compras del mes', `${m}-09`, 'Alimentación');
    add('expense', Math.round(245000 * k[i] / 1000) * 1000, 'Energía, agua e internet', `${m}-12`, 'Servicios');
    add('expense', Math.round(190000 * k[i] / 1000) * 1000, 'Transporte público y gasolina', `${m}-15`, 'Transporte');
    add('expense', Math.round(130000 * k[i] / 1000) * 1000, 'Cine y salidas', `${m}-21`, 'Entretenimiento');
  });
  // Diciembre 2026 (mes en curso)
  add('income', 4200000, 'Nómina mensual', '2026-12-01', 'Salario');
  add('income', 850000, 'Proyecto de aplicación móvil', '2026-12-10', 'Freelance');
  add('income', 120000, 'Venta de artículos usados', '2026-12-14', 'Otros ingresos');
  add('expense', 1350000, 'Arriendo apartamento', '2026-12-03', 'Vivienda');
  add('expense', 312000, 'Mercado Éxito', '2026-12-05', 'Alimentación');
  add('expense', 148500, 'Almuerzos de la semana', '2026-12-08', 'Alimentación');
  add('expense', 276300, 'Energía, agua e internet', '2026-12-11', 'Servicios');
  add('expense', 95000, 'Recarga tarjeta de transporte', '2026-12-12', 'Transporte');
  add('expense', 180000, 'Gasolina', '2026-12-13', 'Transporte');
  add('expense', 120000, 'Cita médica y medicamentos', '2026-12-15', 'Salud');
  add('expense', 85900, 'Suscripciones de streaming', '2026-12-15', 'Entretenimiento');
  add('expense', 45000, 'Compra de mercado', '2026-12-16', 'Alimentación');
  add('expense', 320000, 'Curso de TypeScript', '2026-12-16', 'Educación');
  for (const t of T) await call('POST', '/transactions', t);

  const bud = [['Alimentación', 700000], ['Vivienda', 1350000], ['Transporte', 250000], ['Servicios', 260000], ['Entretenimiento', 100000], ['Salud', 200000], ['Educación', 300000]];
  for (const [c, limit] of bud) await call('POST', '/budgets', { categoryId: cats[c], month: '2026-12', limit });
  for (const [c, limit] of [['Alimentación', 800000], ['Transporte', 220000]]) await call('POST', '/budgets', { categoryId: cats[c], month: '2026-11', limit });
  console.log('Datos de demostración cargados:', T.length, 'movimientos');
})().catch((e) => { console.error(e.message); process.exit(1); });
