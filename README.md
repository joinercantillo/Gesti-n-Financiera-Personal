# Gestión Financiera Personal — Proyecto integrado

Este paquete reúne el **backend NestJS original**, el **dashboard web responsivo** y el **esquema SQLite** en una sola estructura. El dashboard apunta a la API NestJS; no se utiliza el servidor Node.js de demostración como backend alternativo.

## Estructura

```text
gestion_financiera_integrada/
├── backend/              # API NestJS + TypeORM + better-sqlite3
│   ├── src/
│   ├── database/schema.sql
│   ├── data/              # Aquí se crea finanzas.sqlite al iniciar
│   ├── .env.example
│   └── package.json
├── frontend/             # HTML, CSS y JavaScript del dashboard
├── database/schema.sql   # Esquema lógico SQLite
├── scripts/
│   ├── seed.js           # Datos de demostración vía API HTTP
│   └── pruebas_api.js    # Pruebas de contrato HTTP
└── docs/                 # PDF, DOCX, capturas, diagramas y evidencias
```

## Requisitos

- Node.js 20 LTS o superior (recomendado Node 22 LTS).
- npm 10 o superior.

## 1. Iniciar el backend y la base de datos

En una terminal:

```bash
cd backend
npm install
```

Copie la configuración de ejemplo:

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

**Linux / macOS**
```bash
cp .env.example .env
```

Inicie la API:

```bash
npm run start:dev
```

La API crea la base SQLite en `backend/data/finanzas.sqlite` al iniciar, usando TypeORM y `DB_SYNCHRONIZE=true` de la configuración de desarrollo. El esquema de referencia está en `database/schema.sql`.

- API: http://localhost:3000/api/v1
- Swagger: http://localhost:3000/api/docs

## 2. Iniciar el frontend

Abra una segunda terminal desde la carpeta raíz del proyecto:

```bash
npx serve -l 8080 frontend
```

Abra http://localhost:8080.

El archivo `frontend/js/config.js` ya está configurado para consumir `http://localhost:3000/api/v1`. El backend permite CORS únicamente desde `localhost:8080` y `127.0.0.1:8080` para este entorno local.

## 3. Cargar datos de demostración (opcional)

Con el backend en ejecución, abra una tercera terminal desde la raíz:

```bash
node scripts/seed.js
```

El script crea categorías, movimientos y presupuestos de ejemplo en COP. Ejecútelo sobre una base vacía; no está diseñado para repetirse porque las categorías tienen nombres únicos.

## 4. Ejecutar pruebas de contrato (opcional)

Con el backend iniciado y una base de datos vacía:

```bash
node scripts/pruebas_api.js
```

## 5. Configurar la base de datos

Variables disponibles en `backend/.env`:

```env
NODE_ENV=development
APP_PORT=3000
DB_PATH=./data/finanzas.sqlite
DB_SYNCHRONIZE=true
```

Para producción, no use `DB_SYNCHRONIZE=true`; gestione cambios de esquema con migraciones revisadas y configure autenticación, autorización, aislamiento por usuario, HTTPS y copias de seguridad antes de manejar información financiera real.

## Notas de integración

- El backend ejecutable es el proyecto NestJS ubicado en `backend/`.
- El frontend está en `frontend/` y consume la API REST mediante `API_BASE`.
- SQLite es la base de datos local; el archivo físico se genera al ejecutar el backend y no se incluye una base con datos personales.
- La carpeta `docs/` conserva la documentación técnica, capturas de escritorio/tablet/móvil, diagramas y evidencias de la entrega documental.
- El antiguo servidor de referencia Node.js no se incluye como backend activo para evitar mantener dos implementaciones distintas. Se conserva el script de carga de datos y el de pruebas de contrato.
