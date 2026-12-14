# Modelo de datos (borrador inicial)

> Este documento se completara cuando se definan requisitos finales del gestor (modulos: Materiales, Admins, Documentos, Links con importancia precargada, Galeria; contenido orientado a insectos). Por ahora queda como plantilla.

## Principios
- Fuente de verdad inicial: **Google Sheets** (estructura tabular), con archivos en **Google Drive** cuando aplique.
- Diseno modular: tablas/hojas por entidad o por dominio, evitando acoplamientos innecesarios.
- Cada registro debe poder auditarse minimamente (fecha de creacion/actualizacion si se define).

## Entidades previstas (pendiente de detalle)
### Insectos (catalogo) (opcional/por definir)
- Campos sugeridos: `id`, `nombre_comun`, `nombre_cientifico` (opcional), `grupo_familia` (opcional), `notas`, `imagen_referencia_url` (opcional), `created_at`, `updated_at`.

### Admins (usuarios administradores)
- Campos sugeridos: `id`, `nombre`, `email` o `usuario`, `rol` (por definir), `estado` (activo/inactivo), `created_at`.
- Nota: si hay login real, definir campos adicionales con cuidado (no almacenar secretos en texto plano).

### Materiales
- Campos sugeridos: `id`, `titulo`, `descripcion`, `tipo/categoria`, `insecto_ids` (relacion), `enlaces_o_archivos` (referencias), `importancia` (si aplica), `tags`, `autor_admin_id`, `visibilidad` (opcional), `created_at`, `updated_at`.

### Documentos
- Campos sugeridos: `id`, `titulo`, `categoria`, `archivo_url` o `drive_file_id`, `version/fecha_doc`, `importancia` (si aplica), `insecto_ids`, `tags`, `visibilidad` (opcional), `created_at`, `updated_at`.

### Links (con importancia precargada)
- Campos sugeridos: `id`, `titulo`, `url`, `descripcion`, `fuente`, `insecto_ids`, `tags`, `importancia` (obligatoria al crear; valores/escala por definir), `autor_admin_id`, `created_at`, `updated_at`.

### Galeria
- Campos sugeridos: `id`, `titulo_leyenda`, `imagen_url` o `drive_file_id`, `insecto_ids`, `creditos`, `tags`, `orden` (opcional), `importancia` (opcional), `created_at`, `updated_at`.

## Importancia (por definir)
- Definir si es `Alta/Media/Baja` (o similar) o escala numerica (ej. 1-5), valor por defecto, y si aplica a Links/Materiales/Documentos/Galeria.
- Definir como se usa: orden, filtros, resaltado visual (badges/seccion destacados).

## Relaciones
- Relacion muchos-a-muchos sugerida entre entidades de contenido e `Insectos` mediante lista de IDs o tabla intermedia (segun implementacion en Sheets).

## Pendientes (requieren decisiones)
- Nombres exactos de hojas (tabs) y columnas.
- Convenciones de IDs.
- Reglas de validacion por campo.
- Politica de borrado (fisico vs logico) y permisos de edicion.
