# Conciliación DER (21 tablas) vs épicas de NOVARO'S

Fuentes usadas: imagen del DER y `Epicas_NOVAROS_Modulos.docx`.
**Pendiente:** el script SQL de *controlate* no fue entregado, por lo que la comparación contra el script
no se ha hecho (ver sección "Pendiente de contrastar con el script").

## 1. Tipos de PK/FK

| Grupo | PK | Tablas que la referencian (FK) |
|---|---|---|
| `personas` | `VARCHAR(20)` | `modulo.id_supervisor`, `lote_produccion.id_supervisor`, `recepcion.id_personas`, `defecto.id_supervisor` (todas `VARCHAR(20)`) |
| `tipo_documento` | `VARCHAR(10)` | `personas.id_tipo_documento` (`VARCHAR(10)`) |
| `rol` | `INT` | `personas.id_rol` |
| `operario` | `INT` | `horarios`, `dias_libres`, `tiempo`, `produccion`, `pagos`, `tareas`, `rendimiento` (`id_operario`) |
| `operacion` | `INT` | `produccion`, `tareas`, `control_calidad` (`id_operacion`) |
| `lote_produccion` | `INT` | `produccion`, `tareas`, `control_calidad`, `defecto` (`id_lote`) |
| `maquina` | `INT` | `operacion.id_maquina`, `rendimiento`, `reporte_maquinaria` |
| `modulo` | `INT` | `maquina.id_modulo` |
| `empresa_contratante` | `INT` | `lote_produccion.id_empresa`, `recepcion.id_empresa` |
| `referencia_pantalon` | `INT` | `lote_produccion.id_referencia` |
| `produccion` | `INT` | `tareas.id_produccion` |
| `control_calidad` | `INT` | `defecto.id_control` |

Regla aplicada en los modelos: el tipo de cada FK es **idéntico** al de la PK que referencia
(si no, MySQL rechaza la migración). Verificado de forma estática sobre los 21 modelos.

## 2. Orden de dependencias (creación de tablas)
Sin ciclos. Raíces: `rol`, `tipo_documento`, `operario`, `empresa_contratante`, `referencia_pantalon`
→ `personas` → `modulo` → `maquina` → `operacion` → `lote_produccion` → `recepcion`, `horarios`,
`dias_libres`, `tiempo`, `produccion` → `pagos`, `tareas`, `rendimiento`, `reporte_maquinaria`,
`control_calidad` → `defecto`. Alembic ordena por FK al autogenerar.

## 3. Ajustes y observaciones por épica

### E-01 Control de Asistencia → `tiempo`
- El DER guarda **una fila por jornada** con `hora_entrada`, `inicio_descanso`, `fin_descanso`, `hora_salida`
  (RN-03). Registrar un movimiento = crear la fila (entrada) y luego actualizarla.
- `tiempo.empleado VARCHAR` es redundante con `id_operario INT`; la épica filtra por `id_operario` (RNF-03).
  Se mantiene tal cual en el DER; decidir en el 30% si se usa o se elimina.

### E-07 Gestión de Horarios → `horarios`, `dias_libres`
- `horarios.dia` es texto (día de la semana), no fecha: sirve para turnos semanales, no mensuales.
- `dias_libres` (tipo, fecha, motivo, estado) cubre permisos/vacaciones/días libres y el estado
  Pendiente/Aprobada/Rechazada (RN-04). No guarda quién aprobó (RN-05).
- **Hueco:** la cobertura mínima por turno (RN-06, CA-05) no tiene tabla ni columna. No se inventó.

### E-03 Gestión de Tareas → `tareas`
- Coincide con la épica (id_operario, título, descripción, estado, fechas, id_operacion, id_lote,
  cantidad_planificada). El DER añade `fecha_asignacion`, `fecha_limite`, `fecha_inicio`,
  `fecha_finalizacion` e `id_produccion` (no mencionado en el JSON de la épica).
- Estados (Pendiente, En Proceso, En Espera, Finalizada) son texto `VARCHAR(30)`; sin restricción en BD.

### E-04 Producción y Pagos → `produccion`, `pagos`, `rendimiento`
- `produccion.pago_calculado` es `DECIMAL(10,2)` (la épica lo nombra `pago_calculated` / `pago_calculado`).
  RNF-01 pide números como números: los importes usan `Numeric`, no `Float`.
- `pagos` tiene cantidad, estado, método y rendimiento (RN-06). `pagos.rendimiento` es `DECIMAL(5,2)`
  y es distinto de la tabla `rendimiento`.

### E-06 Usuarios, Roles y Seguridad → `personas`, `rol`, `tipo_documento`, `operario`
- `personas` guarda credenciales: `nombre_usuario` y `contraseña VARBINARY(255)`. En Python el atributo
  es `contrasena` y la columna se llama `contraseña`. El hash (y dónde se verifica) se define en E-06.
- `personas.gmail` y `personas.correo` coexisten (posible duplicado).
- **El vínculo `personas` ↔ `operario` no es una FK en el DER.** Se asume lógico por
  `operario.documento` (`VARCHAR(20)`) = `personas.id`. Se modeló como columna simple, sin FK.
  Decisión pendiente del equipo: convertirlo en FK o mantenerlo lógico.

### E-08 Reportes y Analítica
- Horas trabajadas salen de `tiempo`; ingresos de `operacion.precio` × `produccion`.
- **Hueco:** la épica menciona horas extra; no existe campo ni tabla para ello.

## 4. Anomalías de nombres/tipos en el DER (modeladas como en el DER)
| Tabla | Observación |
|---|---|
| `modulo` | tiene `codigo_maquina` (probable error de nombre; ¿`codigo_modulo`?) |
| `recepcion` | `telefonos` (plural) y `nit` repiten datos de `empresa_contratante` |
| `operario` / `personas` | repiten nombres, apellidos, estado y teléfono |
| `reporte_maquinaria` | `nombre_maquina` repite información de `maquina` |

## 5. Pendiente de contrastar con el script de controlate
- Longitudes cortadas en la imagen del DER (leídas así: nombres/descripciones `VARCHAR(100)`;
  `id_supervisor`, `id_personas`, `documento`, `empleado` `VARCHAR(20)`; `dias_libres.estado`
  `VARCHAR(30)`; `reporte_maquinaria.descripcion` `VARCHAR(50)`): **verificar contra el script**.
- Nulabilidad: el DER no la muestra de forma legible; **todas las columnas no-PK quedaron `NULL`**.
  Ajustar a `NOT NULL` donde el script lo indique.
- Valores por defecto, `UNIQUE` (p. ej. `personas.nombre_usuario`, `nit`) y `ON DELETE`: no están en el DER.
