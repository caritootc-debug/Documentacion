# NOVARO'S – Avance 30 %

> Base: el 15 % (estructura, 21 modelos ORM, Alembic, frontend base) **no se modificó**; el 30 % se construye encima.
> Los PDF de Harmony Spa se usaron solo como **patrón de estructura y de autenticación**; el modelo de datos, los nombres y las reglas son los del DER y las épicas de NOVARO'S.

## 1. Resumen

| Área | Resultado |
|---|---|
| Seguridad | Login con Argon2id, JWT HS256 con `jti`, sesiones en BD, logout con revocación, inactividad de 30 min |
| E-06 Usuarios y roles | CRUD de `rol`, `tipo_documento`, `personas`, `operario` (RF-06.1, 06.2, 06.3) |
| E-04 Producción | CRUD base de `produccion` (RF-04.1) |
| E-01 Asistencia | Movimientos de jornada, historial propio y gestión admin (RF-01.1, 01.2, 01.3) |
| E-07 Horarios | CRUD de `horarios` y `dias_libres` con flujo de solicitudes (RF-07.1, 07.2) |
| E-03 Tareas | CRUD, tareas propias y cambio de estado (RF-03.1, 03.2, 03.3) |
| Catálogos | `empresa_contratante`, `referencia_pantalon`, `lote_produccion`, `modulo`, `maquina`, `operacion` |
| Integración | 16 routers en `app/api/v1/router.py`, pruebas de 401 y de seguridad |

## 2. Estado de verificación (leer primero)

En el entorno donde se generó este avance **no había red ni MySQL**, y no estaban instalados `fastapi`, `sqlalchemy` ni `pwdlib`. Por eso:

- **Sí se verificó:** que todos los `.py` compilan (`compileall`); que los 22 modelos están registrados en `app/models/__init__.py` y `migrations/env.py`; que las tablas de las migraciones coinciden con los modelos; que la cadena de migraciones es `3f9a1c5d7b21 → 8c4e2a6f9d03`; que todos los routers están incluidos; que los imports internos existen; que no hay llaves `{}` en ninguna ruta.
- **No se ejecutó:** `pytest`, `uvicorn`, `alembic upgrade head` ni una llamada real a la API.
- Las dos migraciones están **escritas a mano**. Antes de dar el avance por cerrado, el equipo debe correr en su máquina:

```bash
pip install -r requirements.txt
alembic upgrade head
alembic check            # no debería detectar diferencias con los modelos
pytest tests -v
```

Cualquier error que aparezca ahí es del código entregado, no del entorno del equipo.

## 3. Seguridad (responsable: líder)

**Qué se hizo y por qué**

| Componente | Archivo | Qué hace / por qué |
|---|---|---|
| Configuración | `app/core/config.py` | Agrega `SECRET_KEY` (mínimo 32 caracteres), `ALGORITHM="HS256"`, `ACCESS_TOKEN_EXPIRE_MINUTES=120`, `SESSION_INACTIVITY_MINUTES=30`. Valida al arrancar para no levantar con una clave débil. |
| Hash y JWT | `app/core/security.py` | Argon2id con `pwdlib` (contraseña mínima de 12 caracteres); `create_access_token` genera `sub`, `jti` (UUID), `iat`, `exp`; `decode_access_token` exige esos cuatro campos. Hay una verificación ficticia cuando el usuario no existe para que el tiempo de respuesta no revele qué usuarios existen. |
| Errores | `app/core/exceptions.py` | `NotFoundError` 404, `ConflictError` 409, `BusinessRuleError` 422, `PermissionDeniedError` 403, con un handler único registrado en `main.py`. Los servicios no dependen de HTTP. |
| Sesiones | `app/models/user_session.py` + migración `8c4e2a6f9d03` | Tabla `user_sessions` (`jti` único, `last_activity_at`, `expires_at`, `revoked_at`, `is_active`, IP y user-agent). `user_id` es `VARCHAR(20)` porque `personas.id` también lo es. |
| Dependencias | `app/api/dependencies.py` | `get_current_user` valida: token bien formado → firma → sesión existe → no revocada → activa → no vencida → sin inactividad > 30 min → persona activa. `require_roles`, `get_current_admin`, `get_current_staff`, `get_current_operario`. |
| Servicio | `app/services/auth_service.py` | `authenticate_user`, `revoke_session`, `revoke_user_sessions`. Mensaje de error idéntico para usuario inexistente y contraseña incorrecta. |
| Endpoints | `app/api/v1/auth.py` | `POST /auth/login`, `GET /auth/me`, `POST /auth/logout` (revoca la sesión). |
| Script | `scripts/create_super_admin.py` | Crea los roles base (Administrador, Supervisor, Operario), el tipo de documento y el primer administrador. Se niega a correr si ya hay un Administrador. Uso: `python -m scripts.create_super_admin`. |

**Decisiones que difieren del ejemplo Harmony (por el DER de NOVARO'S)**

- El login es por `nombre_usuario` (RN-03 de E-06), no por correo.
- La contraseña se guarda en `personas.contraseña` (`VARBINARY(255)`; atributo Python `contrasena`).
- El rol se identifica por `rol.descripcion` sin distinguir mayúsculas; *staff* = Administrador o Supervisor.
- El DER no tiene columna de "super admin único", así que el script lo controla preguntando si ya existe un Administrador.

## 4. E-06 – Usuarios, roles y seguridad (líder)

- `rol` y `tipo_documento`: CRUD protegido (solo administrador escribe).
- `personas`: solo administrador. El servicio cifra la contraseña, valida unicidad de `nombre_usuario`, **revoca las sesiones** al cambiar contraseña o desactivar, y no permite que un administrador se elimine a sí mismo.
- `operario`: CRUD para staff y `GET /operarios/me` para el propio operario. El vínculo con la persona es `operario.documento == personas.id`.
- Reutiliza `app/services/crud_base.py` (`CRUDService`), que centraliza validación de claves foráneas, campos únicos y obligatorios.

## 5. E-04 – Producción (líder, inicio)

`produccion`: CRUD base (RF-04.1) con importes `Decimal` en BD y número en JSON (RNF-01).
**Pendiente para fases siguientes:** `pagos` (RF-04.3) y producción propia (RF-04.2).

## 6. E-01 y E-07 (Carol)

| Requisito | Endpoint |
|---|---|
| RF-01.1 registrar movimiento | `POST /tiempo/movimientos` (operario) |
| RF-01.2 historial propio (filtrado por `id_operario`) | `GET /tiempo/mis-registros` |
| RF-01.3 administración | `GET /tiempo`, `GET/PUT/DELETE /tiempo/{id}` (staff) |
| RF-07.1 horarios | `GET/POST /horarios`, `GET /horarios/mis-horarios`, `PUT/DELETE` |
| RF-07.2 días libres | `POST /dias-libres/solicitudes`, `GET /dias-libres/mis-solicitudes`, `PATCH /dias-libres/{id}/estado` (solo admin) |

Los movimientos son `MovimientoJornada` (entrada, inicio/fin de descanso, salida) y el servicio impide secuencias inválidas. La hora de asistencia es la hora local del servidor; sesiones y JWT usan UTC.

## 7. E-03 y catálogos (Johan)

- `tareas`: `GET /tareas/mis-tareas` (RF-03.2); CRUD para staff (RF-03.1); `PATCH /tareas/{id}/estado` (RF-03.3) con estados **Pendiente, En Proceso, En Espera, Finalizada**. Un operario solo puede cambiar el estado de **sus** tareas.
- CRUD de `empresa_contratante`, `referencia_pantalon`, `lote_produccion`, `modulo`, `maquina`, `operacion`: lectura para usuarios autenticados, escritura para staff.

## 8. Integración y pruebas

- `app/api/v1/router.py` registra los 16 routers; `main.py` registra los handlers de errores.
- `tests/conftest.py` fija `SECRET_KEY` y `DATABASE_URL` de prueba para importar la app sin MySQL.
- `tests/test_auth_protegidos.py`: 38 endpoints deben responder **401 con `WWW-Authenticate: Bearer`** sin token; token falso → 401; login con cuerpo vacío → 422; `/health` sigue público.
- `tests/test_security.py`: hash Argon2id, rechazo de contraseñas cortas, claims y 120 min del JWT, `jti` único, firma inválida rechazada.
- `tests/test_health.py` (del 15 %) queda igual.

## 9. Git: ramas y commits sugeridos

Parte desde `main` con el 15 % ya subido.

**Líder**
```bash
git checkout -b feature/lider-seguridad-e06-e04
git add backend/requirements.txt backend/.env.example backend/app/core backend/app/domain backend/app/models/user_session.py backend/app/models/__init__.py backend/migrations
git commit -m "feat: seguridad base (config, hash Argon2id, JWT) y tabla user_sessions con migraciones"
git add backend/app/api/dependencies.py backend/app/schemas/auth.py backend/app/schemas/common.py backend/app/services/auth_service.py backend/app/api/v1/auth.py backend/scripts
git commit -m "feat: login, me y logout con sesiones en BD y script de administrador inicial"
git add backend/app/services/crud_base.py backend/app/schemas/rol.py backend/app/services/rol_service.py backend/app/api/v1/rol.py backend/app/schemas/tipo_documento.py backend/app/services/tipo_documento_service.py backend/app/api/v1/tipo_documento.py backend/app/schemas/personas.py backend/app/services/personas_service.py backend/app/api/v1/personas.py backend/app/schemas/operario.py backend/app/services/operario_service.py backend/app/api/v1/operario.py
git commit -m "feat(E-06): CRUD de roles, tipos de documento, personas y operarios"
git add backend/app/schemas/produccion.py backend/app/services/produccion_service.py backend/app/api/v1/produccion.py
git commit -m "feat(E-04): CRUD base de producción (RF-04.1)"
git push -u origin feature/lider-seguridad-e06-e04
```

**Carol**
```bash
git checkout -b feature/carol-e01-e07
git add backend/app/schemas/tiempo.py backend/app/services/tiempo_service.py backend/app/api/v1/tiempo.py
git commit -m "feat(E-01): movimientos de jornada, historial propio y gestión admin"
git add backend/app/schemas/horarios.py backend/app/services/horarios_service.py backend/app/api/v1/horarios.py backend/app/schemas/dias_libres.py backend/app/services/dias_libres_service.py backend/app/api/v1/dias_libres.py
git commit -m "feat(E-07): horarios y solicitudes de días libres"
git push -u origin feature/carol-e01-e07
```

**Johan**
```bash
git checkout -b feature/johan-e03-planta
git add backend/app/schemas/tareas.py backend/app/services/tareas_service.py backend/app/api/v1/tareas.py
git commit -m "feat(E-03): CRUD de tareas, tareas propias y cambio de estado"
git add backend/app/schemas/empresa_contratante.py backend/app/services/empresa_contratante_service.py backend/app/api/v1/empresa_contratante.py backend/app/schemas/referencia_pantalon.py backend/app/services/referencia_pantalon_service.py backend/app/api/v1/referencia_pantalon.py backend/app/schemas/lote_produccion.py backend/app/services/lote_produccion_service.py backend/app/api/v1/lote_produccion.py
git commit -m "feat: CRUD de empresas, referencias y lotes de producción"
git add backend/app/schemas/modulo.py backend/app/services/modulo_service.py backend/app/api/v1/modulo.py backend/app/schemas/maquina.py backend/app/services/maquina_service.py backend/app/api/v1/maquina.py backend/app/schemas/operacion.py backend/app/services/operacion_service.py backend/app/api/v1/operacion.py
git commit -m "feat: CRUD de módulos, máquinas y operaciones"
git push -u origin feature/johan-e03-planta
```

**Integración (líder, al final, tras fusionar las tres ramas)**
```bash
git checkout main && git pull
git merge feature/lider-seguridad-e06-e04
git merge feature/carol-e01-e07
git merge feature/johan-e03-planta
git add backend/app/api/v1/router.py backend/app/main.py backend/tests backend/README.md docs/avance-30.md
git commit -m "feat: integración del 30% - routers, pruebas de 401 y documentación"
git push origin main
```

Al fusionar, `backend/app/api/v1/router.py` es el archivo donde pueden aparecer conflictos: conservar los 16 `include_router`. Cada commit debe terminar con las líneas de coautoría que use el equipo.

## 10. Pendientes y riesgos

1. **Validar migraciones y pruebas en MySQL real** (sección 2). Es lo primero que hay que hacer.
2. E-04: `pagos` (RF-04.3) y producción propia (RF-04.2).
3. RN-06 de E-04 queda con cobertura parcial (solo CRUD base).
4. El script SQL de *controlate* nunca se recibió; la conciliación sigue basada en el DER y las épicas (`docs/der-vs-epicas.md`).
5. El DER no declara `UNIQUE`; la unicidad (p. ej. `nombre_usuario`) se valida en los servicios. Conviene añadir restricciones en una migración futura.
6. `.env` incluye una `SECRET_KEY` generada para desarrollo: **no se sube a Git** y debe cambiarse en cada entorno.
7. E-08 (reportes, exportación PDF/Excel) y el frontend de login quedan para los próximos avances.
