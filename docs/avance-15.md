# Avance 15% – NOVARO'S

Equipo: Líder, Carol y Johan · Fecha de elaboración: 21/11/2026

## 1. Qué se hizo
- Estructura del proyecto `novaros/` con `backend/` (FastAPI), `frontend/` (React + Vite) y `docs/`.
- Archivos base del backend: configuración (`Settings`), conexión a MySQL, sesión por solicitud,
  endpoints `/health` y `/health/ready`, router `api/v1` vacío, excepciones de negocio y prueba de health.
- Configuración de Alembic para leer la conexión desde `.env` y usar `Base.metadata`.
- 21 modelos ORM (uno por archivo en `backend/app/models/`) con las tablas del DER, registrados en
  `app/models/__init__.py` y en `migrations/env.py`.
- Frontend base con una pantalla que consulta `/health`.
- Documentación: conciliación DER vs épicas, tareas por persona y comandos de Git.

## 2. Cómo se hizo
1. **Estructura:** carpetas y archivos exactos del pedido; las carpetas de `domain/` quedan con
   `__init__.py` (reservadas para fases posteriores).
2. **Núcleo del backend:** `create_application()` registra `health_router` y `api_router` con el prefijo
   `settings.API_V1_PREFIX`. `Settings` hereda de `BaseSettings` y lee `.env`. El engine usa
   `pool_pre_ping=True, pool_size=5, max_overflow=10, pool_recycle=1800`.
3. **Modelos:** cada tabla del DER es una clase SQLAlchemy 2.0 (`Mapped` / `mapped_column`) con nombres de
   tabla y columna iguales a los del DER. Las FK usan el mismo tipo que la PK referenciada
   (`INT` o `VARCHAR(20)` hacia `personas`). `personas.contraseña` es `VARBINARY(255)`.
4. **Alembic:** `env.py` importa los 21 modelos, así que `alembic revision --autogenerate` detecta todas
   las tablas y las crea en orden de dependencias.
5. **Documentación:** `der-vs-epicas.md` registra ajustes, huecos y dudas.

## 3. Por qué se hizo así
- **Respetar el DER al pie de la letra:** es el modelo acordado y las épicas (E-06, E-04, etc.) usan sus
  nombres (`personas`, `id_rol`, `nombre_usuario`, `pago_calculado`). Renombrar o normalizar habría
  contradicho esos documentos.
- **Tipos de FK idénticos a la PK:** MySQL rechaza claves foráneas con tipos distintos (por ejemplo `INT`
  contra `VARCHAR(20)`).
- **Importes con `Numeric`:** la épica E-04 (RNF-01) exige números, y `Float` introduce errores de redondeo.
- **Todo lo no-PK nullable:** el DER no muestra la nulabilidad de forma legible; se ajusta al contrastar
  con el script SQL, en vez de inventar restricciones.
- **Sin autenticación ni endpoints de negocio:** pertenecen a E-06 y a los avances siguientes.
- **Proxy de Vite en el frontend:** evita configurar CORS en el backend, que el `main.py` base no incluye.

## 4. Estado y verificación
Verificado en el entorno de elaboración (sin red, sin MySQL y sin dependencias instaladas):
- Todos los archivos Python compilan sin errores de sintaxis.
- Revisión estática de los 21 modelos: 21 tablas con los nombres del DER, 145 columnas, PK `id` en todas,
  cada FK apunta a una tabla/columna existente con **el mismo tipo**, sin ciclos de dependencia, y los
  21 modelos están en `app/models/__init__.py` y en `migrations/env.py`.

**No se ejecutó** `pytest`, `uvicorn`, `alembic` ni `npm run build`: requieren instalar dependencias y
MySQL. Deben correrse en la máquina del equipo (ver sección 5).

## 5. Pasos para validar en local
```bash
cd backend
python -m venv .venv && source .venv/bin/activate     # Windows (Git Bash): source .venv/Scripts/activate
pip install -r requirements.txt
# En MySQL Workbench: CREATE DATABASE novaros_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
# Editar .env con usuario, contraseña y host reales.
pytest tests -v
alembic revision --autogenerate -m "crear tablas iniciales"
alembic upgrade head
alembic current
uvicorn app.main:app --reload       # http://127.0.0.1:8000/docs
```
Comprobación en MySQL: `USE novaros_db; SHOW TABLES;` debe listar 21 tablas más `alembic_version`.

## 6. Pendientes y dudas
- La primera migración **no está generada** (requiere conexión a MySQL): se genera con el comando anterior.
- Falta contrastar el DER con el script SQL de controlate (ver `der-vs-epicas.md`, sección 5).
- Huecos de las épicas sin tabla: cobertura mínima por turno (E-07) y horas extra (E-08).
- Decidir si `operario.documento` pasa a ser FK hacia `personas.id`.
- Frontend: `npm install` y `npm run build` sin ejecutar.
