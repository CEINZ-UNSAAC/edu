# CEINZ Educacion (Proyecto 10)

Repositorio del sistema **CEINZ Educacion** (gestor/admin) en desarrollo. Este proyecto se construye de forma modular y documentada para que pueda continuar cualquier persona/equipo leyendo el repositorio y su documentacion (independiente de proveedores de IA).

> Nota: `tarea.md` contiene la guia/rol general del proyecto (arquitecto coordinador + integracion con Claude para backend `.gs`). Este `README.md` es el punto de entrada operativo del repo.

## Alcance actual (prioridad)
- **Prioridad ahora**: organizar el repositorio, integrar y verificar **CEINZ Core v0.2 (fase 1)**.
- **No iniciar por ahora** (hasta validar la base): fase 2 permisos, fase 3 autenticacion, modulos funcionales de Educacion, maqueta UI, despliegues de produccion.

## Principios y reglas clave
- No modificar `Projects/05_EXPOBIO/*`.
- No sobrescribir archivos desarrollados por Claude sin revisar sus cambios primero.
- Todo debe quedar documentado en el repo (nada depende de conversaciones).
- Usar Git para historial y reversiones.
- **Frontend HTML/CSS/JS es publico**; **backend propietario `.gs` es privado**.
- La sincronizacion con **clasp** debe excluir archivos privados del repo publico/sincronizacion.
- Arquitectura modular, bajo acoplamiento. Evitar archivos monoliticos.
- Decisiones reversibles pueden tomarse y documentarse; cambios de stack, contratos fundamentales del Core, dependencias/servicios externos importantes, decisiones de seguridad, publicar/desplegar o sobrescribir implementaciones de Claude requieren **consulta/aprobacion** (ver `PROJECT_STATUS.md`).

## Estructura del repositorio (objetivo)
Esta estructura es la base que se mantiene y expande:

```
.
├── README.md
├── PROJECT_STATUS.md
├── tarea.md
├── docs/
│   ├── arquitectura.md
│   ├── modelo_datos.md
│   ├── flujos.md
│   ├── decisiones.md
│   ├── contratos_core.md
│   ├── entregas_claude.md
│   ├── seguridad_publicacion.md
│   ├── credenciales.md       (carnets digitales, beta demo)
│   └── repositorios.md       (qué es cada copia del proyecto)
├── claude/
│   └── incoming/
│       └── core-v0.2/
│           └── ceinz-core-v0.2.zip   (colocado manualmente por ti)
├── frontend/           (publico: HTML/CSS/JS)
│   ├── assets/
│   ├── css/
│   ├── js/
│   └── pages/          (o index.html/panel.html segun se defina)
├── backend/            (PRIVADO: .gs, Apps Script). No publicar tal cual en remoto publico si contiene logica propietaria.
│   ├── src/            (archivos .gs/.js de Apps Script)
│   └── appsscript.json (si aplica)
├── tests/              (scripts/checklists de pruebas; sin secretos)
├── tools/              (scripts de apoyo locales; sin secretos)
└── .gitignore
```

> La carpeta `claude/` es el espacio de intercambio con Claude. Claude puede incluir su propio `README.md` dentro de entregas o subcarpetas; no se duplica aqui.

## Flujo de trabajo (resumen)
- **Yo (Big Pickle)**: arquitectura, estructura, docs generales, integracion del codigo entregado por Claude (traslado manual), pruebas de compatibilidad, mantenimiento de `PROJECT_STATUS.md`.
- **Claude**: backend `.gs` y modulos especializados, documentacion tecnica (MD), contratos/pruebas; entrega archivos completos con rutas.
- **Tu (coordinador)**: mover entregas de Claude al repo, aprobar decisiones importantes y despliegues.

## Seguridad y publicacion (regla)
- Mantener separacion estricta: `frontend/` publico, `backend/` privado.
- No asumir que `.gitignore` protege secretos; se requiere estrategia adicional (incluyendo `.claspignore` y revision manual antes de push/deploy).
- Detalles: ver `docs/seguridad_publicacion.md`.

## Como continuar (siguiente paso inmediato)
1. Colocar el ZIP en `claude/incoming/core-v0.2/ceinz-core-v0.2.zip`.
2. Auditar e integrar Core v0.2 (fase 1): ver `PROJECT_STATUS.md` y `docs/entregas_claude.md`.
3. Ejecutar pruebas indicadas por Claude (`ceinzSetup`, `ceinzRunTests`) en entorno Apps Script y documentar resultados.

## Modulo Credenciales (beta)
El panel incluye **Credenciales** (carnets digitales anverso/reverso, filtros, CRUD y estados solo en memoria, QR ilustrativo). Fue integrado desde la copia publica `Projects/CEINZ_Educacion_Web/`; **no es operativo** (sin backend ni datos reales). Detalles: `docs/credenciales.md`. Aclaracion sobre las copias: `docs/repositorios.md`.

## Estado
Ver `PROJECT_STATUS.md`.
