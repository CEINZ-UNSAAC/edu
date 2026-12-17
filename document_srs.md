# CEINZ Educación
# Especificación de Requisitos de Software (SRS)

| Campo | Descripción |
|---|---|
| Proyecto | CEINZ Educación |
| Documento | Especificación de Requisitos de Software |
| Versión | 0.3 |
| Estado | Borrador de referencia (incluye módulo Credenciales en beta) |
| Fecha | Diciembre de 2026 |
| Organización | CEINZ |

---

# 1. Introducción

## 1.1 Propósito del documento

Este documento establece la descripción, propósito, alcance, arquitectura, requisitos y criterios de desarrollo de CEINZ Educación.

Su finalidad es proporcionar una referencia común para los desarrolladores, integradores y responsables del proyecto, evitando interpretaciones diferentes sobre las funcionalidades y los objetivos del sistema.

Servirá como referencia para:
- Desarrollo de nuevos módulos.
- Integración entre frontend y backend.
- Evaluación de entregas.
- Validación de funcionalidades.
- Control del alcance.
- Preparación de la versión institucional 1.0.

## 1.2 Descripción del producto

CEINZ Educación es una plataforma institucional destinada a centralizar la administración de integrantes, permisos, materiales y recursos educativos de CEINZ.

No se plantea únicamente como un portal informativo, sino como una herramienta de trabajo cotidiano que facilite la organización y gestión de los recursos institucionales.

## 1.3 Propósito institucional

El proyecto busca proporcionar un entorno digital propio que permita organizar los recursos educativos y administrativos de CEINZ, mejorar el acceso a la información y establecer mecanismos de control sobre las operaciones institucionales.

## 1.4 Objetivos generales

1. Administrar las cuentas de los integrantes de CEINZ.
2. Gestionar roles, responsabilidades y permisos.
3. Organizar materiales y documentos institucionales.
4. Centralizar recursos educativos.
5. Garantizar que las operaciones estén sujetas a autorización.
6. Mantener trazabilidad de las acciones administrativas importantes.
7. Proporcionar una plataforma mantenible y ampliable.
8. Emitir y administrar credenciales digitales institucionales (carnets) para los integrantes.

---

# 2. Alcance del proyecto

## 2.1 Funcionalidades incluidas

El sistema contempla:

- Gestión de cuentas institucionales.
- Administración de roles y permisos.
- Delegación de permisos limitados.
- Gestión de materiales educativos.
- Registro y organización de documentos.
- Almacenamiento y recuperación de archivos institucionales.
- Catálogo de recursos.
- Galería de recursos gráficos.
- Centralización de enlaces externos.
- Auditoría de operaciones administrativas.
- Emisión y administración de credenciales digitales (carnets institucionales).

## 2.2 Módulos prioritarios

### Módulo 1: Gestor de cuentas

Es responsable de administrar las cuentas institucionales y controlar el acceso a las funcionalidades.

Funciones previstas:
- Crear cuentas.
- Consultar y editar cuentas.
- Asignar roles autorizados.
- Suspender cuentas.
- Reactivar cuentas cuando corresponda.
- Desactivar cuentas.
- Administrar delegaciones.
- Restablecer contraseñas manualmente.
- Registrar operaciones administrativas.

### Módulo 2: Gestor de materiales

Es responsable de organizar y administrar los recursos educativos e institucionales.

Funciones previstas:
- Registrar materiales.
- Editar metadatos.
- Clasificar por categorías y tipos.
- Buscar y filtrar recursos.
- Ordenar resultados.
- Subir archivos.
- Descargar archivos autorizados.
- Archivar materiales.
- Restaurar materiales.
- Controlar el acceso a los recursos.

## 2.3 Módulos complementarios

### Documentos
Administración y consulta de documentos institucionales.

### Enlaces
Centralización de enlaces y recursos externos.

### Galería
Organización y visualización de recursos gráficos.

### Catálogo
Organización y consulta de recursos disponibles.

### Credenciales
Emisión y administración de carnets digitales institucionales para integrantes de CEINZ.

Funciones previstas:
- Listar y filtrar credenciales por persona, código, área, cargo y estado.
- Mostrar anverso y reverso del carnet con la identidad visual institucional.
- Registrar y editar integrantes autorizados.
- Suspender, reactivar y revocar credenciales según la política definida.
- Copiar el código institucional e imprimir/guardar el carnet como PDF.
- Verificar códigos cuando el backend defina el contrato correspondiente.

> Estado: beta visual (v0.1). Los datos son ficticios, las acciones existen solo en memoria y el QR es ilustrativo (no verificable). No se usarán datos personales reales ni se declarará módulo operativo sin contrato de backend y validación de permisos aprobada.

Los módulos complementarios no deben retrasar la implementación de los dos módulos prioritarios.

---

# 3. Delimitación del alcance y exclusiones

CEINZ Educación es una plataforma de gestión y organización institucional. No pretende reemplazar todos los sistemas educativos, administrativos o tecnológicos existentes.

Su desarrollo debe mantenerse enfocado en la administración de integrantes, el control de accesos y la organización de recursos institucionales.

## 3.1 No es una plataforma de enseñanza virtual

No se busca desarrollar un LMS como Moodle o Canvas.

Quedan fuera:
- Aulas virtuales.
- Clases en directo.
- Cursos estructurados por unidades.
- Evaluaciones y exámenes académicos.
- Calificaciones.
- Certificaciones automatizadas.
- Seguimiento académico individual de estudiantes.

La plataforma puede almacenar materiales educativos, pero no tiene como objetivo impartir formación virtual.

## 3.2 No es un sistema de gestión universitaria

No reemplaza los sistemas administrativos de la UNSAAC.

Quedan fuera:
- Matrículas universitarias.
- Historiales académicos.
- Notas y actas oficiales.
- Asistencia a clases universitarias.
- Gestión de docentes y estudiantes de la universidad.
- Trámites administrativos universitarios.

CEINZ Educación administra sus propios integrantes y recursos institucionales.

## 3.3 No es una red social

No pretende convertirse en una plataforma de interacción social.

Quedan fuera:
- Mensajería instantánea.
- Publicaciones personales.
- Seguidores y perfiles sociales.
- Reacciones y comentarios.
- Chats privados.
- Sistemas de comunidad similares a Discord o Facebook.

La comunicación institucional puede apoyarse en herramientas externas.

## 3.4 No es un servicio generalista de almacenamiento en la nube

Google Drive será utilizado como infraestructura de almacenamiento, pero CEINZ Educación no pretende competir con Dropbox, OneDrive o Google Drive.

Quedan fuera:
- Sincronización general de carpetas.
- Exploradores de archivos avanzados.
- Edición colaborativa de documentos.
- Almacenamiento ilimitado.
- Gestión generalista de archivos personales.

El almacenamiento se limita a los materiales y documentos relacionados con CEINZ.

## 3.5 No es un ERP ni un sistema financiero

No pretende administrar toda la operación económica de la organización.

Quedan fuera:
- Contabilidad.
- Facturación.
- Nóminas.
- Gestión bancaria.
- Inventario comercial.
- Compras y ventas.
- Gestión financiera avanzada.

## 3.6 No es una plataforma de investigación científica

Aunque CEINZ pueda desarrollar actividades académicas y científicas, la plataforma no está diseñada para ejecutar procesos científicos especializados.

Quedan fuera:
- Administración de experimentos.
- Procesamiento de secuencias genómicas.
- Análisis bioinformáticos.
- Gestión especializada de laboratorios.
- Análisis estadísticos científicos.
- Gestión editorial y revisión por pares.

Estas actividades podrán desarrollarse con herramientas especializadas independientes.

## 3.7 No es un sistema de vigilancia personal

La auditoría se utilizará para garantizar seguridad y responsabilidad institucional.

Quedan fuera:
- Geolocalización de integrantes.
- Monitoreo invasivo.
- Vigilancia de actividad personal.
- Puntuaciones automatizadas de productividad.
- Seguimiento de comportamiento ajeno a las operaciones institucionales.

## 3.8 Criterio para incorporar nuevas funcionalidades

Una funcionalidad debe incorporarse cuando contribuya directamente a:

1. Administrar integrantes.
2. Controlar accesos y permisos.
3. Organizar materiales y documentos.
4. Centralizar recursos institucionales.

Las funcionalidades ajenas a estos objetivos deberán resolverse mediante herramientas externas o proyectos independientes.

Que una función esté fuera del alcance inicial no significa que CEINZ nunca pueda necesitarla; significa que no debe desarrollarse dentro de esta plataforma sin una justificación y aprobación de alcance.

---

# 4. Usuarios y roles

El sistema distingue entre cargo institucional y rol técnico.

## 4.1 Roles del sistema

| Rol | Descripción |
|---|---|
| ADMIN | Administrador técnico principal. |
| PRESIDENCIA | Administración institucional limitada. |
| MIEMBRO | Usuario institucional ordinario. |
| VOLUNTARIO | Usuario con acceso ordinario limitado. |

## 4.2 Autoridad

### ADMIN
- Controla todas las cuentas.
- Administra permisos y roles.
- Autoriza nuevos administradores.
- Restablece contraseñas.
- Realiza operaciones técnicas administrativas.

### PRESIDENCIA
- Administra miembros y voluntarios.
- Puede delegar capacidades limitadas.
- No puede crear ni conceder ADMIN.

### MIEMBRO
- No tiene permisos administrativos por defecto.
- Puede recibir delegaciones explícitas y revocables.

### VOLUNTARIO
- Tiene acceso limitado a las funciones autorizadas.
- No dispone de administración por defecto.

## 4.3 Separación de responsabilidades

El cargo institucional no determina automáticamente los privilegios técnicos.

Etiquetas como:
- Gestor de proyecto.
- Investigación.
- Comunicación.
- EXPOBIO.
- Coordinador de actividades.

Son descriptivas y no conceden permisos por sí mismas.

## 4.4 Delegaciones

Las delegaciones deben:
- Ser explícitas.
- Estar limitadas a capacidades concretas.
- Tener un responsable.
- Poder revocarse.
- Respetar la autoridad del otorgante.

Ningún usuario puede conceder privilegios superiores a los que posee.

---

# 5. Requisitos funcionales

Los requisitos siguientes representan la base inicial y deberán detallarse mediante casos de uso y criterios de aceptación.

## 5.1 Autenticación

| ID | Requisito |
|---|---|
| RF-001 | El sistema deberá permitir iniciar sesión con credenciales institucionales. |
| RF-002 | El sistema deberá permitir cerrar sesión. |
| RF-003 | El sistema deberá exigir el cambio de contraseña en el primer acceso. |
| RF-004 | El sistema deberá permitir restablecimientos manuales por ADMIN. |
| RF-005 | El sistema deberá controlar la expiración de sesiones. |
| RF-006 | El sistema deberá bloquear o limitar intentos de autenticación según una política definida. |

## 5.2 Gestión de cuentas

| ID | Requisito |
|---|---|
| RF-007 | ADMIN podrá crear cuentas. |
| RF-008 | Los usuarios autorizados podrán consultar cuentas según sus permisos. |
| RF-009 | Los usuarios autorizados podrán editar los campos permitidos. |
| RF-010 | El sistema permitirá suspender cuentas. |
| RF-011 | El sistema permitirá reactivar cuentas cuando la política lo autorice. |
| RF-012 | ADMIN podrá desactivar cuentas. |
| RF-013 | El sistema permitirá asignar roles respetando la jerarquía de autoridad. |
| RF-014 | El sistema permitirá crear y revocar delegaciones. |
| RF-015 | El sistema registrará operaciones administrativas relevantes. |

## 5.3 Gestión de materiales

| ID | Requisito |
|---|---|
| RF-016 | El sistema permitirá registrar materiales. |
| RF-017 | El sistema permitirá editar metadatos. |
| RF-018 | El sistema permitirá clasificar materiales. |
| RF-019 | El sistema permitirá buscar y filtrar materiales. |
| RF-020 | El sistema permitirá ordenar resultados. |
| RF-021 | El sistema permitirá subir archivos autorizados. |
| RF-022 | El sistema permitirá descargar archivos autorizados. |
| RF-023 | El sistema permitirá archivar materiales. |
| RF-024 | El sistema permitirá restaurar materiales. |
| RF-025 | El sistema controlará el acceso según permisos. |

## 5.4 Auditoría

| ID | Requisito |
|---|---|
| RF-026 | El sistema registrará operaciones administrativas importantes. |
| RF-027 | Los registros identificarán al actor y la operación. |
| RF-028 | Los registros no deberán exponer contraseñas, tokens ni secretos. |
| RF-029 | El acceso a los registros estará restringido. |

## 5.5 Credenciales

| ID | Requisito |
|---|---|
| RF-030 | El sistema permitirá listar credenciales según los permisos del usuario. |
| RF-031 | El sistema permitirá buscar y filtrar credenciales por persona, código, área, cargo y estado. |
| RF-032 | El sistema permitirá visualizar el anverso y el reverso del carnet institucional. |
| RF-033 | Los usuarios autorizados podrán registrar y editar integrantes asociados a una credencial. |
| RF-034 | El sistema permitirá suspender, reactivar y revocar credenciales respetando la jerarquía de autoridad. |
| RF-035 | El sistema permitirá copiar el código institucional y generar una versión imprimible del carnet. |
| RF-036 | En la versión operativa, el código/QR deberá ser verificable por el backend antes de considerarse válido. |

> RF-030 a RF-036 están en fase de demostración. La verificación real (RF-036) depende de un contrato de backend aprobado.

---

# 6. Requisitos no funcionales

## 6.1 Seguridad

- Las contraseñas nunca se almacenarán en texto plano.
- No se utilizará SHA-256 simple como mecanismo de derivación de contraseñas.
- El servidor deberá validar todos los permisos.
- El frontend no será considerado una barrera de seguridad.
- Las sesiones deberán validarse en el backend.
- Los secretos no deberán publicarse en GitHub.
- Las operaciones sensibles deberán auditarse.

## 6.2 Rendimiento

- Las lecturas y escrituras de Sheets deberán realizarse preferentemente por lotes.
- Se evitarán consultas redundantes.
- Se reducirán las comunicaciones innecesarias entre frontend y backend.
- Se medirá el rendimiento real antes de establecer objetivos numéricos.
- La paginación se evaluará según el volumen de datos.

## 6.3 Mantenibilidad

- Los módulos deberán tener responsabilidades separadas.
- Los contratos API deberán estar documentados.
- Las dependencias entre módulos deberán ser explícitas.
- Los prototipos y mocks deberán distinguirse del código operativo.
- Las pruebas deberán poder ejecutarse de manera reproducible.

## 6.4 Compatibilidad

La interfaz deberá adaptarse a:
- Escritorio.
- Tabletas.
- Dispositivos móviles.

El frontend deberá poder publicarse mediante GitHub Pages.

---

# 7. Arquitectura tecnológica

## 7.1 Frontend

- HTML.
- CSS.
- JavaScript vanilla.
- GitHub Pages.

Responsabilidades:
- Interfaz.
- Navegación.
- Presentación de información.
- Validaciones de experiencia de usuario.
- Comunicación con la API.

## 7.2 Backend

- Google Apps Script V8.

Responsabilidades:
- Autenticación.
- Autorización.
- Lógica de negocio.
- Validación de operaciones.
- Comunicación con almacenamiento.
- Auditoría.

## 7.3 Persistencia

Google Sheets:
- Datos estructurados.
- Cuentas y registros.
- Metadatos.
- Permisos y auditoría, según el diseño definitivo.

Google Drive:
- Documentos.
- Materiales.
- Archivos institucionales.

## 7.4 Versionamiento

- Git.
- GitHub.
- clasp.

No se incorporarán frameworks, servidores o bases de datos adicionales sin una decisión arquitectónica expresa.

---

# 8. Seguridad y restricciones operativas

1. Las cuentas se crean y entregan manualmente.
2. No se utilizará correo electrónico para login, verificación o recuperación.
3. ADMIN podrá restablecer contraseñas manualmente.
4. El primer acceso exigirá cambio de contraseña.
5. El backend será responsable de autorizar operaciones.
6. Las delegaciones serán explícitas y revocables.
7. Las operaciones importantes quedarán auditadas.
8. No se publicarán datos personales ni credenciales.
9. No se ejecutarán despliegues de Apps Script sin autorización.
10. No se modificarán manifiestos, scopes ni archivos `.clasp*` sin autorización.
11. No se realizarán pruebas destructivas en el proyecto institucional.
12. El diseño de autenticación A1 permanece bloqueado hasta revisión y aprobación expresa.
13. Las credenciales en beta son demostrativas: no se usarán datos personales reales, el QR no es verificable y la emisión operativa requiere autorización y contrato de backend aprobado.

---

# 9. Estado actual del desarrollo

## 9.1 Frontend

- Panel principal publicado en GitHub Pages.
- Gestor de materiales y documentos en memoria.
- SPA FIRE independiente para cuentas y materiales.
- Adaptador simulado.
- Módulo Credenciales en beta v0.1: carnet anverso/reverso, filtros, CRUD y cambios de estado solo en memoria; QR ilustrativo, sin backend.
- Pruebas de Chromium reportadas por FIRE: 49/49 aprobadas.
- No existe todavía conexión validada con backend real.

## 9.2 Backend

- Entregas de Claude v0.1, v0.3 y v0.4.
- Interfaz formal Authz incorporada en la entrega v0.4.
- Pruebas simuladas reportadas: 77 comprobaciones.
- Runner de pruebas GAS protegido mediante propiedad de entorno.
- Preparación documental para pruebas aisladas.
- No se han ejecutado pruebas reales en Apps Script.

## 9.3 Herramientas auxiliares

PSAN entregó herramientas para:
- Inspección de repositorios.
- Comprobación de enlaces.
- Validación de JavaScript.
- Generación de datos simulados.
- Escenarios de prueba.
- Medición de latencia.
- Generación de informes.

## 9.4 Bloqueos actuales

- Integración frontend-backend.
- Validación de autenticación.
- Validación de sesiones reales.
- Persistencia de cuentas.
- Persistencia de materiales.
- Subida y descarga de archivos.
- Pruebas de GAS aislado.
- Aprobación de la arquitectura de autenticación.

Las pruebas independientes de frontend y backend no demuestran por sí solas que el sistema completo funcione.

---

# 10. Organización del desarrollo

| Responsable | Responsabilidad |
|---|---|
| Big Pickle | Integración y consolidación del repositorio. |
| Claude | Backend, API, Authz y pruebas GAS. |
| FIRE | Frontend y pruebas de interfaz. |
| PSAN | Herramientas auxiliares de diagnóstico. |
| ChatGPT | Coordinación, arquitectura y documentación. |

Cada agente trabaja sobre su propia copia y entrega paquetes independientes.

Big Pickle es el integrador con acceso al repositorio local.

No se debe asumir que un agente puede revisar código que no tiene disponible.

---

# 11. Hoja de ruta

## Etapa 1. Consolidación técnica

- Incorporar la interfaz Authz de Claude v0.4.
- Conservar el frontend actualizado de FIRE.
- Resolver incompatibilidades.
- Confirmar los contratos API.
- Documentar componentes simulados y reales.

## Etapa 2. Backend operativo

- Cerrar Authz.
- Validar autenticación.
- Validar sesiones.
- Implementar autorización real.
- Completar operaciones de cuentas.

## Etapa 3. Gestores funcionales

- Conectar cuentas con el backend.
- Conectar materiales con el backend.
- Definir el contrato de Credenciales (emisión, estados y verificación) antes de conectarlo.
- Implementar persistencia.
- Validar almacenamiento en Drive.
- Validar recuperación de archivos.

## Etapa 4. Pruebas aisladas

- Preparar un proyecto GAS independiente.
- Ejecutar pruebas de integración.
- Verificar permisos.
- Verificar persistencia.
- Probar recuperación y limpieza.
- Documentar errores.

## Etapa 5. Beta funcional

- Publicar los módulos prioritarios operativos.
- Eliminar dependencias de mocks en esos módulos.
- Verificar experiencia en escritorio y móvil.
- Preparar documentación de uso.

## Etapa 6. CEINZ Educación 1.0

- Pruebas de aceptación.
- Revisión de seguridad.
- Documentación técnica.
- Documentación de usuario.
- Preparación de presentación institucional.

---

# 12. Criterios de aceptación de CEINZ Educación 1.0

La versión 1.0 deberá cumplir, como mínimo, con los siguientes criterios:

1. Autenticación institucional validada.
2. Sesiones controladas por backend.
3. Gestión de cuentas operativa.
4. Roles y permisos comprobados en servidor.
5. Delegaciones verificadas.
6. Gestión de materiales con persistencia real.
7. Almacenamiento y recuperación de archivos validados.
8. Auditoría de operaciones importantes.
9. Pruebas de integración y aceptación.
10. Separación entre datos de prueba e institucionales.
11. Documentación técnica y operativa.
12. Ausencia de dependencias simuladas en los módulos declarados como funcionales.
13. Si el módulo Credenciales se declara operativo, sus códigos son verificables en backend y sus datos fueron autorizados.

La publicación de una interfaz o un prototipo no constituye por sí sola una versión funcional.

---

# 13. Principio rector

CEINZ Educación debe ser una herramienta institucional operativa, segura y mantenible.

Su desarrollo debe priorizar la administración de integrantes, el control de accesos y la organización de recursos educativos.

El crecimiento del proyecto no debe depender de acumular funcionalidades, sino de consolidar correctamente las que responden a su propósito.

**Una plataforma útil no es la que hace de todo, sino la que resuelve bien las necesidades para las que fue construida.**
