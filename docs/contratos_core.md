# Contratos del Core (plantilla)

> Este documento debe reflejar los **contratos reales** del Core (funciones publicas, parametros, retornos, errores, estructuras de datos, dependencias).
> Regla: **no modificar contratos fundamentales del Core sin aprobacion**. Cualquier cambio debe registrarse aqui y en `docs/decisiones.md`.

## Estado
- Pendiente de auditoria de entrega: **CEINZ Core v0.2 (fase 1)** (ZIP en `claude/incoming/core-v0.2/ceinz-core-v0.2.zip`).

## Como documentar (formato sugerido)
Para cada funcion/entrada publica:
- **Nombre**
- **Modulo/archivo** (ruta destino en `backend/`)
- **Proposito**
- **Parametros** (tipo, requerido/opcional, validaciones)
- **Retorno** (estructura, codigos/errores)
- **Efectos secundarios** (lecturas/escrituras en Sheets/Drive, logs)
- **Ejemplo minimo**
- **Notas de compatibilidad**

## Funciones/entrypoints esperados (por confirmar con entrega)
- `ceinzSetup(...)` — por confirmar firma y comportamiento.
- `ceinzRunTests(...)` — por confirmar firma y comportamiento.

## Historial de cambios de contratos
- (vacio)
