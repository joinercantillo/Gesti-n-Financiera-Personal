# Dashboard – Gestión Financiera Personal (componente agregado v1.1)

Interfaz web responsiva (escritorio, tableta y móvil) para la API REST de Gestión Financiera Personal.
HTML + CSS + JavaScript, **sin dependencias ni compilación**.

## Vistas
Dashboard · Movimientos · Categorías · Presupuestos · Reportes (rutas `#/dashboard`, `#/movimientos`, ...).

## Ejecución rápida (servidor de referencia, Node.js 22+)
```bash
cd servidor_referencia
node --no-warnings server.js        # http://localhost:3000
node --no-warnings seed.js          # (opcional, en otra terminal) datos de demostración
node --no-warnings pruebas_api.js   # 28 pruebas de contrato (con base vacía)
```
Variables opcionales: `APP_PORT`, `DB_PATH`.

## Uso con la API NestJS real
1. Iniciar la API y habilitar CORS en `main.ts`: `app.enableCors({ origin: 'http://localhost:8080' })`.
2. Publicar esta carpeta con un servidor estático (p. ej. `npx serve -l 8080 frontend_dashboard`).
3. Editar `js/config.js` → `API_BASE: 'http://localhost:3000/api/v1'`.

## Alcance y límites
- El servidor de referencia **replica el contrato HTTP**, no es el código NestJS. El dashboard aún no se ha ejecutado contra la API NestJS real.
- Sin autenticación (igual que la API original). Consumo de presupuesto calculado en el cliente.
- Probado solo en Chromium. Ver el documento técnico, secciones 16 a 26.
