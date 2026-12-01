# NOVARO'S – Guía para ejecutar y usar el frontend (Windows)

> Esta guía está escrita paso a paso porque el frontend no se pudo ejecutar en el entorno donde se construyó (sin red). Lo que sí se verificó: compilación del código y una prueba en navegador con una API simulada. **Todo lo demás lo estás comprobando tú por primera vez**; si algo falla, ve a la sección 5.

## 0. Requisitos (una sola vez)

| Programa | Versión | Cómo comprobarlo (PowerShell) |
|---|---|---|
| Node.js (LTS) | 18 o superior | `node -v` y `npm -v` |
| Python | 3.11 o superior | `python --version` |
| MySQL Server + Workbench | 8.x | que el servicio MySQL esté iniciado |

Si `node` no se reconoce, instala Node.js LTS desde nodejs.org y **cierra y vuelve a abrir PowerShell**.

## 1. Cómo se ejecuta

El frontend necesita el backend funcionando. Usa **dos ventanas de PowerShell**: una para el backend y otra para el frontend. Las rutas de abajo asumen que la carpeta `novaros` está en `C:\proyectos\novaros`; cámbialas por la tuya.

### 1.1 Base de datos (MySQL Workbench, una sola vez)
```sql
CREATE DATABASE novaros_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

### 1.2 Backend (ventana 1)
```powershell
cd C:\proyectos\novaros\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```
Si PowerShell dice que la ejecución de scripts está deshabilitada, ejecuta una vez
`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` y repite la activación. Cuando funcione verás `(.venv)` al inicio de la línea.

```powershell
pip install -r requirements.txt
copy .env.example .env
notepad .env
```
En `.env` ajusta:
- `DATABASE_URL=mysql+pymysql://USUARIO:CONTRASEÑA@localhost:3306/novaros_db?charset=utf8mb4` con tu usuario y contraseña de MySQL (si la contraseña tiene caracteres como `@` o `#`, escríbelos codificados: `%40`, `%23`).
- `SECRET_KEY=` una clave aleatoria de 32 caracteres o más. Puedes generarla con:
  `python -c "import secrets; print(secrets.token_urlsafe(48))"`

Crear tablas y primer administrador:
```powershell
alembic upgrade head
python -m scripts.create_super_admin
uvicorn app.main:app --reload
```
> **No ejecutes `alembic revision --autogenerate`**: las migraciones del 30 % ya vienen en el proyecto y duplicarías las tablas.

`create_super_admin` te pregunta tipo de documento (por ejemplo `CC`), documento, nombres, apellidos, **nombre de usuario**, correo y contraseña (mínimo 12 caracteres). **Anota el nombre de usuario y la contraseña: son los que usarás para entrar.**

Verifica el backend: abre http://127.0.0.1:8000/health → debe mostrar un estado "ok". Déjalo corriendo.

### 1.3 Frontend React + Vite (ventana 2)

El frontend es un proyecto estándar de **React 18 + Vite 5**. Estructura de `novaros\frontend`:

```
frontend\
├── package.json         # dependencias y scripts (dev, build, preview)
├── vite.config.js       # puerto 5173 y proxy hacia el backend http://127.0.0.1:8000
├── index.html           # punto de entrada de Vite (carga /src/main.jsx)
├── .env.example         # VITE_API_URL (vacío en desarrollo)
├── public\favicon.svg
└── src\                 # main.jsx, App.jsx, styles.css, auth\, lib\, components\, pages\
```

Comandos exactos (PowerShell, con el backend ya corriendo en la ventana 1):
```powershell
cd C:\proyectos\novaros\frontend
npm install
copy .env.example .env
npm run dev
```
- `npm install` descarga React y Vite (crea `node_modules` y `package-lock.json`; **sube el `package-lock.json` a Git** después de la primera vez). Requiere internet y tarda 1–2 minutos.
- `copy .env.example .env` deja `VITE_API_URL=` **vacío**. En desarrollo Vite reenvía `/api` y `/health` a `http://127.0.0.1:8000` (definido en `vite.config.js`, constante `BACKEND`), por eso no hay problemas de CORS.
- `npm run dev` arranca el servidor de desarrollo en **http://localhost:5173**. Si ese puerto está ocupado, Vite se detiene con un error (está configurado `strictPort`): cierra lo que lo use o cambia `port` en `vite.config.js`.
- Si cambias `.env` o `vite.config.js`, detén con `Ctrl + C` y vuelve a ejecutar `npm run dev`.

Otros comandos:
| Comando | Para qué |
|---|---|
| `npm run build` | Compila para producción en `dist\` (comprueba que no hay errores de compilación) |
| `npm run preview` | Sirve `dist\` en http://localhost:4173 (también con proxy al backend) |

### 1.4 Cómo verificar que abre sin errores
1. En la ventana 2 debe aparecer algo como:
   ```
   VITE v5.x.x  ready in NNN ms
   ➜  Local:   http://localhost:5173/
   ```
2. Abre **http://localhost:5173** en el navegador: debes ver la pantalla de login (panel negro con logo rojo a la izquierda, formulario blanco a la derecha).
3. Pulsa **F12 → pestaña Console**: no debe haber textos en rojo al cargar. (Un `401` al probar una contraseña equivocada es normal.)
4. Prueba la conexión con el backend: abre http://localhost:5173/health; debe mostrar `{"status":"ok","service":"novaros-api"}`, igual que http://127.0.0.1:8000/health.
5. Entra con el administrador (sección 2) y confirma que carga **Inicio**.
6. Para detener un servidor: `Ctrl + C` en su ventana.

## 2. Cómo se entra

**URL en local:** http://localhost:5173 (te lleva a `#/login` si no hay sesión).

1. Escribe el **nombre de usuario** (no el correo) y la **contraseña** del administrador creado en el paso 1.2.
2. Pulsa **Ingresar**.
   - Datos incorrectos → aparece un recuadro con el mensaje del servidor ("Nombre de usuario o contraseña incorrectos."); no se indica cuál de los dos datos falló.
3. Si son correctos, ocurre esto internamente:
   - `POST /api/v1/auth/login` devuelve un **token JWT** y `expires_in` (7200 s = 120 min).
   - La aplicación llama `GET /api/v1/auth/me`, que devuelve tus datos y tu **panel** (`administrador`, `supervisor` u `operario`).
   - El token se guarda en `sessionStorage` (se borra al cerrar la pestaña) y se envía en cada petición como `Authorization: Bearer …`.
   - Te lleva a **Inicio**.
4. **Duración de la sesión:** vence a los **120 minutos** y se cierra tras **30 minutos sin actividad**. Dos minutos antes aparece "¿Sigues ahí?": pulsa **Seguir conectado** para continuar.
5. **Cerrar sesión:** botón *Cerrar sesión* abajo del menú lateral. Llama a `POST /api/v1/auth/logout`: el servidor revoca el token, que deja de servir aunque no haya vencido.
6. Si el servidor responde 401 en cualquier momento (sesión revocada o vencida), vuelves al login con un aviso.

## 3. Cómo navegar

El **menú lateral** (negro) muestra solo lo que tu rol puede usar; la sección activa se resalta en rojo. En pantallas pequeñas se abre con el botón de las tres rayas.

| Sección | Administrador | Supervisor | Operario |
|---|---|---|---|
| Inicio (resumen) | ✔ | ✔ | ✔ (tu jornada, turno y tareas) |
| Asistencia | todo el personal; edita/elimina | todo el personal; edita | registrar jornada e historial propio |
| Horarios | CRUD | CRUD | ver los propios |
| Días libres | aprobar / rechazar | solo ver | solicitar y ver las propias |
| Tareas | crear, editar, eliminar, mover | ídem | ver y mover las propias |
| Producción, Pagos | ✔ | ✔ | — |
| Lotes, Operaciones, Referencias, Empresas, Módulos, Máquinas | CRUD | CRUD | solo lectura |
| Personas | CRUD | — | — |
| Operarios, Roles | CRUD | solo ver | — |
| Tipos de documento | CRUD | solo ver | solo ver |

Consejos de uso:
- En las tablas: buscador arriba, páginas de 10 filas, lápiz = editar, papelera = eliminar (pide confirmación).
- **Orden recomendado para el primer arranque** (como administrador): *Tipos de documento* y *Roles* (ya existen los base) → *Personas* (crea supervisores y operarios) → *Operarios* (el campo **documento** debe ser el mismo ID de la persona) → catálogos de planta (*Empresas, Referencias, Lotes, Módulos, Máquinas, Operaciones*) → *Horarios* → *Tareas* → *Producción*.
- Para probar la vista de operario, crea una persona con rol **Operario**, un registro en *Operarios* con su mismo documento, cierra sesión y entra con ella.
- **Perfil:** clic en tu nombre (abajo a la izquierda).

## 4. Colores y estética

Solo se usan: **carbón/negro** (menú lateral, panel del login, textos), **blanco** (superficies), **grises neutros** (fondos, bordes, estados secundarios) y **rojo escarlata `#d71920`** como único acento (botones principales, logo, iconos, ítem activo, columna "En Proceso", foco de los campos). Los estados usan: carbón sólido (activo/aprobada/finalizada), gris con borde (pendiente/en espera), rojo suave (en proceso) y rojo sólido (rechazada). Todo el tema está en `frontend\src\styles.css`, en el bloque `:root` del inicio.

La imagen de referencia **no llegó a la sesión** donde se hizo este cambio; la paleta se aplicó según lo descrito (negro/carbón, blanco, grises y escarlata). Si el tono exacto de rojo o de negro difiere de tu imagen, cambia solo las variables `--acento` y `--carbon-*` de `:root`.

## 5. Problemas frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| `npm` o `node` no reconocido | Node no instalado o terminal abierta antes de instalarlo | Instalar Node LTS y reabrir PowerShell |
| `npm install` falla (`ENOTFOUND`, `ETIMEDOUT`) por red o proxy | Sin internet / proxy de la institución | Probar otra red; `npm config get registry` debe ser `https://registry.npmjs.org/` |
| Login muestra "No se pudo conectar con el servidor" | Backend apagado o en otro puerto | Revisar la ventana 1 y http://127.0.0.1:8000/health |
| Login: "Nombre de usuario o contraseña incorrectos" con datos correctos | Usuario inactivo, o usaste el correo en vez del nombre de usuario | Entrar con el **nombre de usuario** creado en `create_super_admin` |
| `alembic upgrade head` falla | `DATABASE_URL` incorrecta o MySQL apagado | Revisar usuario, contraseña, puerto y que la base `novaros_db` exista |
| Error al iniciar uvicorn por `SECRET_KEY` | Clave de menos de 32 caracteres | Generar una con el comando de la sección 1.2 |
| Un operario ve error 403 en asistencia o tareas | Su persona no tiene registro en *Operarios* con el mismo documento | Crear el operario con ese documento |
| Cambié `.env` del frontend y no se aplica | Vite lee `.env` al arrancar | Detener (`Ctrl + C`) y volver a `npm run dev` |
| `Error: Port 5173 is already in use` | Otro programa (o otra ventana de `npm run dev`) usa el puerto | Cerrarlo, o cambiar `port` en `vite.config.js` |
| Pantalla en blanco | Error de JavaScript | F12 → Console, y avisa el mensaje |

Documentación técnica del frontend: `docs\avance-frontend.md`.
