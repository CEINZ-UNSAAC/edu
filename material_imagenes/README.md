# material_imagenes/ (originales)

Archivos de imagen **de origen**, conservados sin modificar. No son los que consume el frontend.

## Inventario (14 archivos)

### `logo/` (3)
| Archivo | Uso |
|---|---|
| `CEINZ.png` | Logotipo sobre fondo claro. |
| `CEINZ_blanco.png` | Logotipo sobre fondo oscuro. |
| `favicon.png` | Icono del sitio. |

### `insectos_imagenes_de_calidad/` (11)
Fotografías de insectos usadas **solo como adorno del front** (fondos/hero). No se muestran
en la galería ni como contenido del catálogo. Los nombres conservan el autor y el
identificador de Unsplash:

| Archivo | Autor (según nombre de archivo) |
|---|---|
| `afshana-nasser-Bx2FvNW9UjU-unsplash.jpg` | Afshana Nasser |
| `alfonso-betancourt-cxBfeD18hMk-unsplash.jpg` | Alfonso Betancourt |
| `alfonso-betancourt-VHtx8jVtN1w-unsplash.jpg` | Alfonso Betancourt |
| `avinash-kumar-RptZvPJfXqQ-unsplash.jpg` | Avinash Kumar |
| `dmytro-koplyk-2ORZyKX-ves-unsplash.jpg` | Dmytro Koplyk |
| `dmytro-koplyk-SDvE6D666qk-unsplash.jpg` | Dmytro Koplyk |
| `ekamelev-jEgLCyl8NHU-unsplash.jpg` | Ekamelev |
| `heiko-haller-NABcJwd6p90-unsplash.jpg` | Heiko Haller |
| `rosie-kerr-0VEpqskYPgI-unsplash.jpg` | Rosie Kerr |
| `usgs-9F1DpPB0NSU-unsplash.jpg` | USGS |
| `usgs-FXy1UM5os4Y-unsplash.jpg` | USGS |

> Antes de publicar, verificar licencia y atribución de cada fotografía en Unsplash.
> `USGS` puede tener condiciones propias además de la de Unsplash.

## Relación con el frontend

- Las copias **optimizadas** están en `../frontend/assets/img/` (`galeria/`, `catalogo/`,
  `CEINZ.png`, `CEINZ_blanco.png`, `favicon.png`, fondos). Son las que carga la UI.
- Esta carpeta es el **respaldo de los originales**: no editar, renombrar ni mover los
  archivos sin actualizar `../frontend/assets/img/` y la documentación.
- Para agregar imágenes: colocar el original aquí, generar la copia optimizada en
  `frontend/assets/img/`, registrar el cambio en `../PROJECT_STATUS.md`.

## Git

Carpeta actualmente **sin seguimiento** (`git status` la lista como untracked) y pesada
(~13 MB en fotografías). Decisión pendiente: versionar los originales o conservar solo
las copias optimizadas. No se agregó al repositorio durante la integración de Credenciales.
