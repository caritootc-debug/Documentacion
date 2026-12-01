# NOVARO'S – Avance del frontend (React + Vite)

> **Actualización de estética:** la paleta final es carbón/negro, blanco, grises neutros y rojo escarlata como único acento (no verde). Donde esta página mencione tonos verdes, rige lo descrito en `guia-frontend-windows.md`, sección 4. Las instrucciones para ejecutar y entrar están en `docs/guia-frontend-windows.md`.

> El backend **no se modificó**: queda exactamente como en el 30 %. Todo el trabajo está en `novaros/frontend/`.
> Dependencias: las mismas del 15 % (`react`, `react-dom`, `vite`, `@vitejs/plugin-react`). No se agregó ninguna.

## 1. Estado de verificación (leer primero)

En el entorno donde se construyó no hay red, así que **no se pudo ejecutar `npm install` ni `vite`** ni correr contra el backend real.

| Verificación | Resultado |
|---|---|
| Compilación de todo el código con **esbuild** (modo desarrollo y producción minificado) | Sin errores |
| Prueba en **Chromium (Playwright)** con una API simulada que replica los contratos del backend 30 % | Sin errores de JavaScript |
| Flujos probados | login con credenciales incorrectas (mensaje del backend) y correctas; navegación por 18 rutas como administrador y 7 como operario; cierre de sesión llamando a `POST /auth/logout`; ruta restringida (`/personas` como operario → "Sin acceso"); registro de entrada; cambio de estado de una tarea; formulario de nueva persona; vista móvil |
| `npm run dev` / `npm run build` con Vite | **No ejecutado** |
| Contra el backend real (FastAPI + MySQL) | **No ejecutado** |

Antes de dar el avance por cerrado, el equipo debe correr: `npm install`, `npm run dev`, iniciar sesión con el administrador creado por `create_super_admin` y recorrer el menú. Cualquier desajuste con la API real aparecerá en la pestaña *Network* del navegador.

**Sobre el diseño del login:** la imagen de referencia de la pantalla de login de Novaro's **no llegó a esta sesión** (solo estaba el DER). El login se diseñó con criterio propio: panel verde oscuro con la marca a la izquierda y formulario a la derecha. Si envías la imagen, se ajusta.

## 2. Qué se hizo, cómo y por qué

### 2.1 Diseño visual (`src/styles.css`)
- **Paleta:** carbón/negro (`#0b0b0c`–`#3a3a3f`) para menú lateral, panel del login y textos; blanco para superficies; grises neutros para fondos y bordes; rojo escarlata (`#d71920`) como único acento en botones principales, logo, iconos y estados activos. Los estados críticos usan el mismo escarlata en versión sólida.
- Tipografía del sistema, tarjetas con borde suave, tablas con encabezado verde claro, estados de **carga** (spinner), **vacío** (ilustración + texto guía) y **error** (mensaje + botón Reintentar) en cada pantalla.
- **Responsive:** en pantallas ≤ 860 px el menú pasa a un panel deslizable y las tablas se convierten en tarjetas (cada celda lleva su etiqueta).
- Accesibilidad básica: foco visible, `aria-label` en botones de icono, `role="alert"` en errores, respeto a `prefers-reduced-motion`.

### 2.2 Autenticación y sesión (`src/auth/AuthContext.jsx`, `src/lib/api.js`, `src/lib/session.js`)
| Requisito | Implementación |
|---|---|
| Login | `POST /auth/login` con `{nombre_usuario, password}` (el backend usa usuario, no correo). Un 401 de credenciales muestra el mensaje genérico del backend y **no** dispara el cierre global de sesión. |
| Perfil | Tras el login se llama `GET /auth/me`; el campo `panel` (`administrador`/`supervisor`/`operario`) decide menú y rutas. |
| Logout | `POST /auth/logout` (el backend revoca el `jti`) y se limpia token, caché y estado. Si falla la red, igual se cierra localmente. |
| Token | Se guarda en `sessionStorage` (se pierde al cerrar la pestaña) junto con su vencimiento (`expires_in` está en segundos). Al recargar se valida con `/auth/me`. Todo acceso al almacenamiento va en `try/catch`. |
| Expiración (120 min) | Un reloj interno cierra la sesión al llegar al vencimiento con el aviso "Tu sesión expiró". |
| Inactividad (30 min) | Se mide con eventos de ratón, teclado, scroll y toque. Dos minutos antes aparece un diálogo "¿Sigues ahí?" con cuenta regresiva; mientras está abierto solo el botón *Seguir conectado* renueva la actividad. Al cumplirse, se llama a logout. |
| Latido | El backend mide la inactividad por peticiones, así que mientras haya actividad en pantalla se envía `GET /auth/me` cada 10 min para que no cierre la sesión por su lado. |
| 401 en cualquier petición | Manejador global: limpia la sesión y vuelve al login con "Tu sesión ya no es válida". |
| Rutas protegidas | `App.jsx` redirige a `/login` sin sesión y muestra "Sin acceso" si el panel no puede ver la ruta. La API sigue siendo la autoridad; el frontend solo evita pantallas que devolverían 403. |

> Los valores 120 / 30 min están en `src/config.js` y deben coincidir con el `.env` del backend.

### 2.3 Infraestructura reutilizable
- **`src/lib/api.js`:** cliente `fetch` con `Authorization: Bearer`, manejo de 204, y traducción de errores de FastAPI (`detail` como texto o lista de validación 422) a mensajes legibles en español.
- **`src/lib/router.jsx`:** enrutador por hash (`#/ruta`), sin dependencia extra ni configuración del servidor.
- **`src/components/ResourcePage.jsx` + `FormModal.jsx`:** pantalla CRUD dirigida por configuración (columnas, campos, permisos, búsqueda, paginación de 10 filas, confirmación de borrado). Evita repetir ~12 pantallas casi idénticas y asegura el mismo comportamiento en todas.
- **`src/lib/lookups.js`:** catálogos para los `select` (roles, operarios, lotes…) y para mostrar nombres en lugar de ids. Se guardan en caché por sesión y no se piden los que el rol no puede listar. Si un catálogo no está disponible (p. ej. un supervisor no puede listar `personas`), el campo pasa a entrada de texto del ID.

### 2.4 Cobertura por módulos

**Mi frente – sesión, producción, pagos, usuarios**
| Pantalla | Ruta | Endpoints | Quién |
|---|---|---|---|
| Login / Perfil | `/login`, `/perfil` | `/auth/login`, `/auth/me`, `/auth/logout` | todos |
| Inicio | `/inicio` | varios (tolera fallos individuales) | todos, distinto por panel |
| Personas | `/personas` | `/personas` | administrador |
| Operarios | `/operarios` | `/operarios` | ver: staff · escribir: administrador |
| Roles | `/roles` | `/roles` | ver: staff · escribir: administrador |
| Tipos de documento | `/tipos-documento` | `/tipos-documento` | ver: todos · escribir: administrador |
| Producción | `/produccion` | `/produccion` | staff |
| Pagos | `/pagos` | `/produccion` (+ `/pagos` si existiera) | staff |

**Carol – asistencia y horarios**
| Pantalla | Detalle |
|---|---|
| Asistencia (operario) | Reloj, cuatro botones (`entrada`, `inicio_descanso`, `fin_descanso`, `salida`) que se habilitan según lo ya registrado hoy, horas trabajadas y historial propio con filtro por fechas (RF-01.1, 01.2). |
| Asistencia (staff) | Tabla de todo el personal, edición de horas/estado y eliminación (solo administrador) (RF-01.3). Si el staff tiene operario vinculado, también ve su propia jornada. |
| Horarios | Operario: semana en tarjetas con "Hoy" resaltado. Staff: CRUD por operario y día, con "día libre" (RF-07.1). |
| Días libres | Operario: formulario (Permiso, Vacaciones, Día libre) y estado de sus solicitudes. Staff: tabla; **solo el administrador** aprueba/rechaza (RF-07.2). |

**Johan – tareas y planta**
| Pantalla | Detalle |
|---|---|
| Tareas | Tablero de 4 columnas (Pendiente, En Proceso, En Espera, Finalizada). Se cambia el estado arrastrando la tarjeta o con el selector (`PATCH /tareas/{id}/estado`, con actualización optimista que se revierte si el backend rechaza). El operario ve solo `mis-tareas`; el staff crea, edita, reasigna y elimina. Marca tareas vencidas. |
| Catálogos | Empresas contratantes, Referencias de pantalón, Lotes, Módulos, Máquinas y Operaciones: lectura para todos, escritura para staff. |

### 2.5 Pagos: cómo se manejó lo que el backend aún no tiene
La tabla `pagos` **no tiene endpoints en el backend 30 %**. En vez de inventar llamadas, `Pagos.jsx`:
1. consolida el `pago_calculado` de `/produccion` por operario, con filtros de operario y fechas, totales y exportación a CSV;
2. intenta `GET /pagos`; si responde 404/405 muestra un aviso informativo, y si el endpoint aparece más adelante, lista esos registros sin cambiar el código.

## 3. Límites y pendientes conocidos
1. **Verificación real pendiente** (sección 1).
2. **Pagos formales (RF-04.3)** y producción propia (RF-04.2): requieren endpoints del backend.
3. **Tablas sin endpoints en el backend**: `recepcion`, `control_calidad`, `defecto`, `rendimiento`, `reporte_maquinaria`. No tienen pantalla; el 100 % aquí significa *todos los módulos que el backend 30 % expone*.
4. **Reportes y exportación PDF/Excel (E-08):** solo hay exportación CSV en Pagos.
5. El backend limita los listados a 500 registros por consulta y no ofrece filtros, así que **búsqueda, filtros y paginación son del lado del cliente**; la pantalla avisa si se alcanza el tope.
6. **Cambio de contraseña propio:** el backend solo permite cambiarla vía `PUT /personas/{id}` (administrador), por lo que el perfil no incluye ese formulario.
7. Un operario cuyo usuario no esté vinculado a un registro de operario (`operario.documento == personas.id`) recibe 403 en asistencia/tareas; el perfil lo avisa.
8. No hay pruebas automatizadas del frontend (las pruebas con navegador descritas se hicieron de forma manual y no se incluyen en el repositorio).
9. Modo oscuro no incluido.

## 4. Git sugerido
```bash
git checkout -b feature/frontend-100
git add novaros/frontend novaros/docs/avance-frontend.md
git commit -m "feat(frontend): login real, rutas por rol y módulos de asistencia, tareas, producción, pagos y administración"
git push -u origin feature/frontend-100
```
Reparto de revisión sugerido: líder (`auth/`, `lib/`, `Login`, `Perfil`, `Pagos`, `recursos.jsx` de E-06/E-04), Carol (`Asistencia`, `Horarios`, `DiasLibres`), Johan (`Tareas` y catálogos de `recursos.jsx`).
