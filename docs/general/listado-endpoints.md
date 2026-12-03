# Listado de endpoints por requerimiento funcional

## Propósito

Este documento complementa la matriz de trazabilidad. Su objetivo es listar cada endpoint del sistema y asociarlo con el requerimiento funcional que lo origina.

La matriz de trazabilidad sigue siendo la referencia de requerimientos, épicas, historias y prototipos. Este documento responde a la pregunta inversa: para qué sirve cada endpoint y qué requerimiento cubre.

## Convenciones

* Base de la API: /api/v1
* Las rutas protegidas requieren `Authorization: Bearer <token>`. El token se obtiene en `POST /auth/login`.
* Roles: Público, Autenticado, Administrador General, Colaborador de Seguimiento y Encargado.
* Los filtros se envían como query params y se aplican en el servidor.
* El alcance por rol nunca se toma del cliente.
* El Administrador General no tiene centro asignado. Puede ver todo, pero no llena, envía ni revisa formularios.
* El Colaborador de Seguimiento tiene circuitos asignados. Sus consultas se limitan a los centros de esos circuitos.
* El Encargado solo opera su propio centro.
* Los endpoints marcados como opcionales no son imprescindibles para el MVP.

## Tabla de endpoints

| Método | Endpoint | RF | Nombre del requerimiento | Rol | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- |
| POST | /api/v1/auth/login | RF-23 | Inicio de Sesión | Público | Valida credenciales y devuelve token y usuario. El Administrador General solo puede entrar con correo @mep.go.cr. |
| POST | /api/v1/auth/logout | RF-23 | Inicio de Sesión | Autenticado | Invalida el token de sesión. |
| GET | /api/v1/auth/me | RF-23 | Inicio de Sesión | Autenticado | Devuelve el usuario autenticado, su rol, centro o circuitos. |
| GET | /api/v1/publico/informacion | RF-24 | Página de Bienvenida | Público | Opcional. Si la landing es estática, no requiere endpoint. |
| GET | /api/v1/formularios | RF-01 | Gestión de Formularios Censales | Administrador General | Lista formularios con código, nombre, preguntas, versión y uso en censos. |
| POST | /api/v1/formularios | RF-01 | Gestión de Formularios Censales | Administrador General | Crea formulario desde cero. |
| GET | /api/v1/formularios/:id | RF-01, RF-03 | Gestión de Formularios Censales; Configuración de Formularios | Administrador General | Devuelve estructura, preguntas, enunciados, versión y estado. |
| PATCH | /api/v1/formularios/:id | RF-01, RF-03 | Gestión de Formularios Censales; Configuración de Formularios | Administrador General | Actualiza preguntas, opciones, enunciados o estado de publicación. |
| DELETE | /api/v1/formularios/:id | RF-01 | Gestión de Formularios Censales | Administrador General | Archiva el formulario. No borra las respuestas existentes. |
| POST | /api/v1/formularios/:id/duplicar | RF-01 | Gestión de Formularios Censales | Administrador General | Crea una copia como plantilla o formulario nuevo. |
| GET | /api/v1/formularios/plantillas | RF-01 | Gestión de Formularios Censales | Administrador General | Lista plantillas disponibles. |
| GET | /api/v1/catalogos/tipos-pregunta | RF-02 | Tipos de Preguntas en Formularios | Administrador General | Devuelve UNICA, MULTIPLE y DESCRIPCION. |
| GET | /api/v1/usuarios | RF-04 | Registro y Asignación de Colaboradores de Seguimiento | Administrador General | Lista usuarios con rol, estado y asignaciones. |
| POST | /api/v1/usuarios | RF-04 | Registro y Asignación de Colaboradores de Seguimiento | Administrador General | Registra usuario y asigna rol. |
| GET | /api/v1/usuarios/:id | RF-04 | Registro y Asignación de Colaboradores de Seguimiento | Administrador General | Devuelve el detalle del usuario. |
| PATCH | /api/v1/usuarios/:id | RF-04 | Registro y Asignación de Colaboradores de Seguimiento | Administrador General | Actualiza nombre, correo o rol. |
| PATCH | /api/v1/usuarios/:id/estado | RF-04 | Registro y Asignación de Colaboradores de Seguimiento | Administrador General | Activa o desactiva el usuario. |
| PATCH | /api/v1/usuarios/:id/asignacion | RF-04 | Registro y Asignación de Colaboradores de Seguimiento | Administrador General | Asigna circuitos a un colaborador o un centro a un encargado. |
| GET | /api/v1/centros | RF-04 | Registro y Asignación de Colaboradores de Seguimiento | Administrador General | Lista centros con su circuito, región y ofertas. |
| GET | /api/v1/centros/:id | RF-04 | Registro y Asignación de Colaboradores de Seguimiento | Administrador General | Devuelve el detalle del centro. |
| GET | /api/v1/centros/:id/colaboradores | RF-04 | Registro y Asignación de Colaboradores de Seguimiento | Administrador General | Opcional. Lista colaboradores asignados al centro. |
| GET | /api/v1/ofertas-educativas | RF-05 | Configuración de Censos y Ofertas | Administrador General | Lista ofertas educativas disponibles. |
| GET | /api/v1/censos | RF-05 | Configuración de Censos y Ofertas | Administrador General | Lista censos con oferta, fechas y estado. |
| POST | /api/v1/censos | RF-05 | Configuración de Censos y Ofertas | Administrador General | Crea censo y asocia ofertas y formularios. |
| GET | /api/v1/censos/:id | RF-05 | Configuración de Censos y Ofertas | Administrador General | Detalle administrativo del censo. |
| PATCH | /api/v1/censos/:id | RF-05 | Configuración de Censos y Ofertas | Administrador General | Actualiza nombre, ofertas, formularios o fechas. |
| POST | /api/v1/censos/:id/abrir | RF-06 | Control Manual de Estado de Censos | Administrador General | Pasa a ABIERTO y genera los folios de forma idempotente. |
| POST | /api/v1/censos/:id/pausar | RF-06 | Control Manual de Estado de Censos | Administrador General | Pasa a PAUSADO y bloquea envíos. |
| POST | /api/v1/censos/:id/cerrar | RF-06 | Control Manual de Estado de Censos | Administrador General | Pasa a CERRADO. Los folios en ACEPTADO pasan a FINALIZADO. |
| GET | /api/v1/colaborador/centros | RF-09 | Filtrado por Perfil del Colaborador de Seguimiento | Colaborador de Seguimiento | Lista solo los centros de los circuitos asignados al colaborador. |
| GET | /api/v1/colaborador/centros/:id | RF-09 | Filtrado por Perfil del Colaborador de Seguimiento | Colaborador de Seguimiento | Devuelve un centro asignado. |
| GET | /api/v1/colaborador/centros/:id/formularios | RF-09 | Filtrado por Perfil del Colaborador de Seguimiento | Colaborador de Seguimiento | Lista formularios del centro asignado. |
| GET | /api/v1/colaborador/formularios-remitidos | RF-10 | Revisión de Formularios Remitidos | Colaborador de Seguimiento | Lista formularios de los centros de sus circuitos asignados. |
| GET | /api/v1/colaborador/formularios-remitidos/:id | RF-10 | Revisión de Formularios Remitidos | Colaborador de Seguimiento | Devuelve respuestas y observaciones del formulario. |
| POST | /api/v1/colaborador/formularios-remitidos/:id/aceptar | RF-10 | Revisión de Formularios Remitidos | Colaborador de Seguimiento | Cambia de EN_REVISION a ACEPTADO. |
| POST | /api/v1/colaborador/formularios-remitidos/:id/devolver | RF-10, RF-21 | Revisión de Formularios Remitidos; Corregir y Reenviar | Colaborador de Seguimiento | Cambia de EN_REVISION a SUBSANAR con observación general o por pregunta (`pregunta_id`). |
| GET | /api/v1/colaborador/formularios-remitidos/:id/estado | RF-11 | Monitoreo de Estado del Formulario | Colaborador de Seguimiento | Devuelve el estado vigente del formulario. |
| GET | /api/v1/historial/gestiones | RF-13 | Consultar Historial de Gestiones del Censo | Colaborador de Seguimiento | Historial de los centros de sus circuitos. El Administrador puede consultarlo con alcance global. |
| GET | /api/v1/reportes/seguimiento | RF-14, RF-16 | Consultar Reportes de Seguimiento; Visualizar Reportes con Filtros | Colaborador de Seguimiento, Administrador General | Avance por centro. Filtros por censo y centro. |
| GET | /api/v1/reportes/cortes | RF-15, RF-16 | Consultar Cortes de Matrícula por Fecha; Visualizar Reportes con Filtros | Colaborador de Seguimiento, Administrador General | Corte por fecha de referencia y centro. |
| GET | /api/v1/reportes/consolidado | RF-08 | Visores y Reportes Consolidados | Administrador General | Totales por región, circuito y centro. |
| GET | /api/v1/reportes/consolidado/ultimo-corte | RF-08 | Visores y Reportes Consolidados | Administrador General | Devuelve la fecha del último corte. |
| GET | /api/v1/reportes/consolidado/filtros | RF-08 | Visores y Reportes Consolidados | Administrador General | Opcional. Devuelve regiones, circuitos y centros disponibles. |
| GET | /api/v1/historial/propio | RF-22 | Consultar Historial Propio | Autenticado | Actividades del usuario autenticado. |
| GET | /api/v1/encargado/censos | RF-17 | Consultar Censos por Oferta | Encargado | Censos habilitados para las ofertas de su centro. |
| GET | /api/v1/encargado/censos/:id | RF-17, RF-25 | Consultar Censos por Oferta; Consulta del Detalle del Censo | Encargado | Detalle con oferta, fechas, estado y formularios. |
| GET | /api/v1/encargado/respuestas | RF-18, RF-21 | Llenar y Guardar Datos al Sistema SICEN; Corregir y Reenviar Formulario Devuelto | Encargado | Lista los formularios del centro para abrir el folio. |
| GET | /api/v1/encargado/respuestas/:id | RF-18, RF-21 | Llenar y Guardar Datos al Sistema SICEN; Corregir y Reenviar Formulario Devuelto | Encargado | Devuelve folio, formulario, respuestas y observaciones. |
| PATCH | /api/v1/encargado/respuestas/:id | RF-18 | Llenar y Guardar Datos al Sistema SICEN | Encargado | Guardado automático o manual. |
| GET | /api/v1/encargado/respuestas/:id/completitud | RF-18 | Llenar y Guardar Datos al Sistema SICEN | Encargado | Opcional. Indica campos obligatorios faltantes. |
| GET | /api/v1/encargado/respuestas/:id/estado | RF-11, RF-20 | Monitoreo de Estado del Formulario; Visualizar Estado y Envío Final | Encargado | Devuelve el estado vigente del formulario. |
| POST | /api/v1/encargado/respuestas/:id/enviar | RF-20 | Visualizar Estado y Envío Final | Encargado | Cambia de BORRADOR a EN_REVISION. |
| GET | /api/v1/encargado/respuestas/:id/observaciones | RF-21 | Corregir y Reenviar Formulario Devuelto | Encargado | Devuelve observaciones por campo. |
| POST | /api/v1/encargado/respuestas/:id/reenviar | RF-21 | Corregir y Reenviar Formulario Devuelto | Encargado | Cambia de SUBSANAR a EN_REVISION y crea una nueva versión. |
| GET | /api/v1/encargado/respuestas/:id/versiones | RF-26 | Consulta del Historial de Versiones del Formulario | Encargado | Lista versiones de la más reciente a la más antigua. |
| GET | /api/v1/encargado/respuestas/:id/versiones/:numero | RF-26 | Consulta del Historial de Versiones del Formulario | Encargado | Devuelve el contenido de una versión anterior. |

## Endpoints compartidos

| Endpoint | Requerimientos |
| :--- | :--- |
| /api/v1/formularios/:id | RF-01, RF-03 |
| PATCH /api/v1/formularios/:id | RF-01, RF-03 |
| /api/v1/reportes/seguimiento | RF-14, RF-16 |
| /api/v1/reportes/cortes | RF-15, RF-16 |
| /api/v1/encargado/censos/:id | RF-17, RF-25 |
| /api/v1/encargado/respuestas/:id | RF-18, RF-21 |
| /api/v1/encargado/respuestas/:id/estado | RF-11, RF-20 |

## Requerimientos sin endpoints

| RF | Nombre | Motivo |
| :--- | :--- | :--- |
| RF-07 | Módulo de Notificaciones | Fuera de alcance |
| RF-12 | Enviar Alertas a Responsables | Fuera de alcance |
| RF-19 | Consultar Instructivos Adjuntos | Fuera de alcance |

## Notas de implementación

* `FORMULARIOS.estado` usa BORRADOR, PUBLICADO y ARCHIVADO. `RESPUESTAS.estado` usa BORRADOR, EN_REVISION, SUBSANAR, ACEPTADO y FINALIZADO. Son ciclos de vida distintos.
* Al publicar un formulario pasa a PUBLICADO y se incrementa su versión. Si se editan las preguntas de un formulario ya PUBLICADO, también se incrementa la versión. DELETE /api/v1/formularios/:id lo pasa a ARCHIVADO; no borra respuestas.
* `CENSOS.ofertas` y `CENSOS.formulario_ids` son arreglos obligatorios. No se aceptan los campos escalares `oferta` ni `formulario`.
* `POST /censos` recibe `nombre`, `ofertas[]`, `formulario_ids[]`, `fecha_apertura` y `fecha_cierre`. `codigo` y `estado` son opcionales.
* `GET /encargado/censos/:id` incluye `formularios[]` con código, nombre, versión y estado de cada formulario asociado.
* El alcance del Colaborador de Seguimiento se deriva de `USUARIOS.circuito_ids` contra `CENTROS.circuito`; no de una lista de centros enviada por el cliente.
* Los historiales se leen de la colección `EVENTOS`. Los reportes de seguimiento, cortes y consolidado se calculan desde `CENSOS`, `CENTROS` y `RESPUESTAS`; no usan datos de prueba.
* Los endpoints con `:id` validan que el recurso pertenezca al centro o circuito del usuario autenticado; el `id` no otorga acceso por sí solo.
* DELETE /api/v1/formularios/:id debe ser un archivado lógico, no un borrado físico.
* Las preguntas aceptan `validaciones` opcionales: `min`, `max`, `minSeleccion`, `maxSeleccion` y `patron`. Se configuran en el constructor y se aplican al validar el envío o reenvío.
* POST /api/v1/censos/:id/abrir genera los folios de forma idempotente con el índice único de censo, centro y formulario.
* PATCH /api/v1/encargado/respuestas/:id sirve para guardado automático y manual. Solo permite editar en BORRADOR o SUBSANAR y registra el evento con usuario y fecha.
* POST /api/v1/encargado/respuestas/:id/enviar solo permite el paso de BORRADOR a EN_REVISION, exige completitud y un censo ABIERTO.
* POST /api/v1/colaborador/formularios-remitidos/:id/aceptar solo permite el paso de EN_REVISION a ACEPTADO.
* POST /api/v1/colaborador/formularios-remitidos/:id/devolver solo permite el paso de EN_REVISION a SUBSANAR, requiere una observación y acepta `pregunta_id` para señalar un campo.
* POST /api/v1/encargado/respuestas/:id/reenviar solo permite el paso de SUBSANAR a EN_REVISION, exige al menos una respuesta corregida y crea una nueva versión.
* POST /api/v1/censos/:id/cerrar pasa los folios en ACEPTADO a FINALIZADO.
* Los filtros de reportes se aplican sobre el centro o su snapshot histórico.
* El Administrador General no usa endpoints de llenado ni de revisión.