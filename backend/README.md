# Gestión Financiera Personal – API REST

## 1. Descripción
API desarrollada con NestJS para registrar ingresos y gastos, organizar movimientos por categorías, definir presupuestos mensuales y consultar reportes. La persistencia local utiliza SQLite mediante TypeORM.

## 2. Requisitos
- Node.js 20 LTS o superior.
- npm 10 o superior.
- Git (opcional, para clonar el proyecto).
- Acceso a una terminal.

No se requiere instalar un servidor de base de datos: SQLite crea el archivo local configurado.

## 3. Instalación y configuración
1. Descomprima la entrega y abra una terminal en `codigo_fuente`.
2. Instale dependencias:

   ```bash
   npm install
   ```

3. Cree el archivo de configuración local copiando el ejemplo:

   **Windows PowerShell**
   ```powershell
   Copy-Item .env.example .env
   ```
   **Linux / macOS**
   ```bash
   cp .env.example .env
   ```

4. Abra `.env` y ajuste los valores para su equipo. No publique este archivo ni credenciales reales. Las variables se validan al iniciar; la aplicación no contiene rutas, puertos ni secretos sensibles incrustados en el código.
5. El directorio `data/` viene incluido en el proyecto para alojar el archivo SQLite.
6. Ejecute en desarrollo:
   ```bash
   npm run start:dev
   ```
7. Abra la documentación interactiva en `http://localhost:3000/api/docs`.

Para compilar y ejecutar la versión compilada:
```bash
npm run build
npm run start:prod
```

## 4. Funcionalidades y ejemplos
La API usa el prefijo `/api/v1`. Los ejemplos siguientes asumen que se está ejecutando localmente.

### 4.1 Crear categorías
`POST /api/v1/categories`

Categoría de ingreso:
```json
{"name":"Salario","type":"income","color":"#2E8B57"}
```
Categoría de gasto:
```json
{"name":"Alimentación","type":"expense","color":"#E67E22"}
```
Consultar: `GET /api/v1/categories`. Eliminar: `DELETE /api/v1/categories/{id}`. No se permite borrar categorías con movimientos asociados.

### 4.2 Registrar ingresos y gastos
`POST /api/v1/transactions`
```json
{"type":"expense","amount":45000,"description":"Compra de mercado","date":"2026-12-15","categoryId":2}
```
`amount` se envía en unidades monetarias; el sistema almacena internamente el valor como entero de centavos para evitar errores comunes de precisión decimal.

Consultar todos los movimientos: `GET /api/v1/transactions`.
Filtrar por fechas: `GET /api/v1/transactions?from=2026-12-01&to=2026-12-31`.
Actualizar: `PATCH /api/v1/transactions/{id}`. Eliminar: `DELETE /api/v1/transactions/{id}`.

La categoría debe existir y su tipo debe coincidir con el tipo del movimiento.

### 4.3 Crear presupuestos
`POST /api/v1/budgets`
```json
{"categoryId":2,"month":"2026-12","limit":500000}
```
Consultar todos: `GET /api/v1/budgets`. Filtrar por mes: `GET /api/v1/budgets?month=2026-12`. Eliminar: `DELETE /api/v1/budgets/{id}`. Solo se permiten categorías de gasto y un presupuesto por categoría y mes.

### 4.4 Consultar reportes
- `GET /api/v1/reports/monthly?month=2026-12`: total de ingresos, gastos y balance mensual.
- `GET /api/v1/reports/categories?month=2026-12`: totales agrupados por categoría y tipo.

## 5. Endpoints resumidos
| Recurso | Método | Ruta |
|---|---|---|
| Categorías | POST / GET / DELETE | `/api/v1/categories` |
| Movimientos | POST / GET / PATCH / DELETE | `/api/v1/transactions` |
| Presupuestos | POST / GET / DELETE | `/api/v1/budgets` |
| Reporte mensual | GET | `/api/v1/reports/monthly?month=YYYY-MM` |
| Reporte por categoría | GET | `/api/v1/reports/categories?month=YYYY-MM` |

## 6. Validaciones y reglas de negocio
- Los campos de entrada se validan mediante `class-validator` y `ValidationPipe`.
- Se rechazan propiedades no declaradas en los DTO.
- Montos deben ser positivos y admiten hasta dos decimales.
- Los movimientos deben asociarse a categorías del mismo tipo.
- Los presupuestos se asocian exclusivamente a categorías de gasto.
- Se evita duplicar categorías por nombre y presupuestos por categoría/mes.
- No se elimina una categoría relacionada con movimientos.

## 7. Estructura del proyecto
```text
src/
  categories/       # Entidad, DTO, servicio, controlador y módulo de categorías
  transactions/     # Entidad, DTO, servicio, controlador y módulo de movimientos
  budgets/          # Entidad, DTO, servicio, controlador y módulo de presupuestos
  reports/          # Consultas agregadas y endpoints de reportes
  common/filters/   # Filtro reutilizable de excepciones HTTP
  app.module.ts     # Configuración e integración de módulos
  main.ts           # Arranque, validación global y Swagger
```

## 8. Buenas prácticas y SOLID
- **S – Responsabilidad única:** controladores gestionan HTTP; servicios contienen reglas de negocio; entidades representan persistencia; DTO validan entradas.
- **O – Abierto/cerrado:** los módulos pueden ampliarse mediante nuevos servicios/endpoints sin mezclar responsabilidades existentes.
- **L – Sustitución de Liskov:** los servicios dependen de contratos de repositorio de TypeORM y respetan sus operaciones esperadas.
- **I – Segregación de interfaces:** cada servicio recibe repositorios específicos de las entidades que utiliza, evitando dependencias innecesarias.
- **D – Inversión de dependencias:** NestJS inyecta servicios y repositorios; la lógica no instancia directamente sus dependencias.

Además: configuración externa con `.env`, validación de variables, DTO, consultas parametrizadas, montos enteros en centavos, módulos por dominio y manejo uniforme de errores.

## 9. Consideraciones
Esta entrega es una API académica de uso local. Antes de exponerla a Internet o usarla con datos financieros reales se deben añadir autenticación/autorización, aislamiento de datos por usuario, HTTPS, copias de seguridad, política de retención y revisión de seguridad. En producción, configure `DB_SYNCHRONIZE=false` y gestione el esquema mediante migraciones revisadas.

## 10. Solución de problemas
- **Falla al iniciar por variables faltantes:** confirme que existe `.env` y que `DB_PATH` está definido.
- **Error al compilar `better-sqlite3`:** instale una versión LTS de Node.js compatible y las herramientas de compilación nativas de su sistema operativo.
- **Puerto ocupado:** cambie `APP_PORT` en `.env`.
- **No aparecen tablas:** para la primera ejecución local de desarrollo, verifique `DB_SYNCHRONIZE=true` y que la carpeta indicada por `DB_PATH` exista.
