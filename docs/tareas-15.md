# Tareas del avance 15%

## Líder (estructura, backend/Alembic, E-04 y E-06, documentación)
- [x] Crear `novaros/` con `backend/`, `frontend/` y `docs/`.
- [x] Archivos base del backend (main, config, health, base de datos, tests).
- [x] Configurar Alembic (`alembic.ini`, `migrations/env.py`).
- [x] Modelos ORM de las 21 tablas y registro en `app/models/__init__.py` y `migrations/env.py`.
- [ ] Crear la BD `novaros_db` en MySQL, completar `.env` y correr `pytest tests -v`.
- [ ] Generar la primera migración (`alembic revision --autogenerate`), revisarla y aplicarla.
- [ ] Revisar con el script de controlate los puntos de `der-vs-epicas.md` (sección 5).
- [ ] E-04: revisar `produccion`, `pagos`, `rendimiento` y listar endpoints de RF-04.1 a RF-04.3.
- [ ] E-06: revisar `personas`, `rol`, `tipo_documento`; decidir vínculo `personas` ↔ `operario`.
- [ ] Publicar el repositorio en GitHub y coordinar `docs/avance-15.md`.

## Carol (E-01 Control de Asistencia, E-07 Gestión de Horarios)
- [ ] Clonar el repo, crear su entorno virtual y correr los tests.
- [ ] Revisar `tiempo`, `horarios`, `dias_libres` contra el DER y el script; anotar diferencias.
- [ ] Proponer cómo cubrir la cobertura mínima por turno (RN-06 de E-07), que hoy no tiene tabla.
- [ ] Listar endpoints de RF-01.1, RF-01.2, RF-01.3 y RF-07.1 a RF-07.4.

## Johan (E-03 Gestión de Tareas y módulos de planta)
- [ ] Clonar el repo, crear su entorno virtual y correr los tests.
- [ ] Revisar `tareas` y las tablas de planta (`modulo`, `maquina`, `operacion`, `lote_produccion`,
      `recepcion`, `referencia_pantalon`, `empresa_contratante`, `reporte_maquinaria`,
      `control_calidad`, `defecto`) contra el DER y el script.
- [ ] Confirmar la anomalía `modulo.codigo_maquina` con el equipo.
- [ ] Listar endpoints de RF-03.1 a RF-03.3.

## Compartido (E-08 Reportes y ajustes transversales)
Se reparte de forma equilibrada en el 30%: reportes de productividad e ingresos (Líder),
horas trabajadas y ocupación (Carol), exportación PDF/Excel y ajustes de planta (Johan).
