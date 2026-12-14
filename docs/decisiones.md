# Decisiones

Registro de decisiones del proyecto. Las decisiones que impactan stack, contratos fundamentales del Core, dependencias/servicios externos importantes, seguridad, publicacion/despliegue o sobrescritura de implementaciones de Claude requieren **aprobacion** (ver `PROJECT_STATUS.md`).

## 2026-12-14 — Organizacion inicial del repositorio
- **Decision**: Crear estructura base (`README.md`, `PROJECT_STATUS.md`, `docs/*`, `frontend/`, `backend/`, `tests/`, `tools/`, `claude/incoming/core-v0.2/`).
- **Motivo**: Cumplir instrucciones: yo gestiono estructura/docs; `claude/` solo para intercambios; preparar integracion de Core v0.2 fase 1.
- **Estado**: Aplicada (reversible).
- **Impacto**: Bajo.

## Pendientes por decidir (requieren input/aprobacion)
- Stack definitivo y forma de despliegue (Web App Apps Script vs enfoque hibrido), si difiere de `tarea.md`.
- Politica exacta de separacion publico/privado en Git/clasp (rutas, `.claspignore`, ramas) — ver borrador en `docs/seguridad_publicacion.md`.
- Contratos fundamentales del Core v0.2 (fase 1): se definiran/ajustaran tras auditoria de la entrega de Claude y deben documentarse en `docs/contratos_core.md` (cambios fundamentales requieren aprobacion).
