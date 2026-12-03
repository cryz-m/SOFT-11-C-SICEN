# Especificación de Diseño de Software

**Proyecto:** SICEN – Sistema de Gestión de Censos Escolares (DAE / MEP)

---

## 1. Propósito y alcance del sistema

El sistema SICEN tiene como propósito centralizar y automatizar el levantamiento, registro, seguimiento y validación de la información estadística de los centros educativos públicos y privados del Ministerio de Educación Pública, sustituyendo los registros manuales actuales. El sistema permitirá:

- Configurar, versionar y publicar formularios censales desde cero o a partir de plantillas preexistentes, con los tipos de pregunta de selección única, selección múltiple y descripción, configuración de enunciados, reglas de validación por pregunta, versiones y estado de publicación.
- Registrar usuarios, asignarles su rol de Administrador General, Colaborador de Seguimiento o Encargado, y asignarles el circuito o la dirección regional que seguirán, de modo que solo vean y gestionen los centros educativos de su perfil.
- Parametrizar censos asociando formularios a ofertas educativas y estableciendo las fechas de apertura y cierre, con control manual del estado del censo.
- Diligenciar, guardar y remitir el formulario censal a través de los estados Borrador, En revisión, Subsanar, Aceptado y Finalizado, con guardado automático, recuperación de la última versión e historial auditable.
- Revisar los formularios remitidos, devolverlos con observaciones sobre los campos señalados, validarlos y cerrarlos.
- Generar visores y reportes consolidados, reportes de avance de llenado y cortes de matrícula por fecha de referencia, limitados a los centros educativos que cada usuario tiene autorizados.
- Auditar la operación mediante el historial de gestiones del censo, el historial de versiones de cada formulario y el historial personal de cada usuario.

El alcance considera 23 requerimientos funcionales en alcance. Tres quedaron fuera por reducción de alcance: el módulo de notificaciones, el envío de alertas a responsables y la consulta de instructivos adjuntos. El sistema contempla una página pública de bienvenida que no requiere autenticación y tres perfiles de acceso: Administrador General, Colaborador de Seguimiento y Encargado. La interfaz y los formularios se construyen en español, y el diseño de vistas y prototipos se rige por la normativa técnica de accesibilidad y sistema de diseño del proyecto, con WCAG 2.1 Nivel AA como estándar obligatorio.

---

## 2. Arquitectura, base de datos y tecnologías utilizadas

### 2.1 Arquitectura

Se implementará una arquitectura cliente-servidor de tres capas, siguiendo el patrón Modelo-Vista-Controlador (MVC) y la organización modular de NestJS para asegurar la separación de responsabilidades:

- **Capa de presentación (Vista):** Interfaces HTML5, CSS y JavaScript del lado del cliente, construidas con Bootstrap para garantizar un diseño responsivo y accesible. Las vistas incluyen la página de bienvenida, el inicio de sesión y las pantallas de los tres perfiles de acceso. La navegación presenta únicamente las secciones de primer nivel y las vistas de detalle se alcanzan por rutas de contexto. El diseño aplica la paleta institucional del MEP, con azul institucional en encabezados, navegación y botones primarios, y garantiza el contraste mínimo exigido, el foco visible por teclado y el uso del color acompañado siempre de texto o icono, nunca como única vía de información. Los formularios de llenado presentan etiqueta visible en cada campo, mensajes de error redactados en lenguaje claro debajo del campo que falla, y agrupación de las preguntas mediante fieldset y legend.
- **Capa de lógica de negocio (Controlador):** Implementada en Node.js con NestJS, organizada en módulos, controladores, servicios, guards, pipes e interceptores. Gestiona las peticiones HTTP, orquesta las validaciones, aplica las reglas de negocio, resuelve los permisos según el rol del usuario autenticado y comunica los modelos con las vistas. Concentra la máquina de estados del censo y la del formulario, la asignación de centros educativos por circuito o dirección regional, el registro de una nueva versión en cada reenvío, la generación de los reportes consolidados y de los cortes de matrícula, y la escritura de las trazas de auditoría.
- **Capa de datos (Modelo):** Gestiona la persistencia utilizando Mongoose como capa de abstracción sobre MongoDB Atlas. Los documentos representan las entidades del dominio: usuarios con su rol y asignación territorial, centros educativos con sus ofertas, censos con sus fechas y estado, formularios censales con sus preguntas, versiones de cada formulario con la instantánea de cada envío, respuestas del censo y trazas de historial.
- **Comunicación cliente-servidor:** La comunicación entre el cliente y el servidor se realiza mediante peticiones Fetch a una API RESTful que retorna datos en formato JSON, permitiendo una experiencia dinámica sin recargas completas de página. La API se expone bajo el prefijo /api/v1.

A continuación se presenta el diagrama de arquitectura por capas:

![Diagrama de arquitectura por capas](../diagramas/diagrama-de-arquitectura-por-capas.png)

> Nota: el diagrama de arquitectura se actualizará para reflejar NestJS. La implementación de referencia descrita en esta especificación usa NestJS.

#### Flujo de una petición

1. El usuario interactúa con una vista HTML/CSS/JavaScript.
2. El cliente envía una petición Fetch con método HTTP y cuerpo JSON.
3. NestJS recibe la petición en un controlador, aplica guards de autenticación y autorización, y valida el cuerpo con pipes.
4. El controlador delega la regla de negocio en un servicio.
5. El servicio consulta o modifica los documentos mediante los modelos de Mongoose.
6. Mongoose ejecuta la operación en MongoDB Atlas.
7. El servidor responde con JSON y el cliente actualiza la interfaz sin recargar la página.

### 2.2 Patrones arquitectónicos y justificación

La solución se apoya en una arquitectura cliente-servidor de tres capas porque separa la presentación, la lógica de negocio y la persistencia. Esta separación permite modificar la interfaz sin reescribir las reglas del censo, y cambiar o ajustar la base de datos sin afectar las vistas. El patrón MVC organiza cada capa en modelos, vistas y controladores, lo que facilita el mantenimiento, las pruebas y la localización de errores.

NestJS aporta una organización modular: cada dominio del sistema, como autenticación, usuarios, formularios, censos, respuestas, historial y reportes, se agrupa en un módulo con su controlador, servicio, DTO y pruebas. Esta estructura reduce el acoplamiento y permite que varias personas trabajen en paralelo sobre dominios distintos. Dentro de cada módulo, los controladores atienden las peticiones HTTP y delegan la lógica en los servicios; los servicios concentran las reglas de negocio y utilizan los modelos de Mongoose para acceder a MongoDB Atlas. Así, ningún controlador accede directamente a la base de datos.

La API REST se eligió porque permite representar los recursos del sistema mediante rutas, métodos HTTP y respuestas JSON. Esto facilita el consumo desde el frontend con Fetch y deja preparada la integración con otros sistemas del MEP. Los guards y middleware de autorización centralizan la validación de la sesión y del rol, de modo que el alcance por centro o circuito se resuelve en el servidor y no se toma del cliente. Los DTO y los pipes de validación rechazan peticiones incompletas o malformadas antes de que lleguen a la lógica de negocio.

Finalmente, MongoDB se eligió por su modelo documental. Las preguntas, respuestas y versiones pueden almacenarse como documentos embebidos, y los snapshots del centro y del formulario conservan la información tal como estaba al momento del envío, aunque el formulario cambie después. Esta decisión simplifica la lectura del formulario completo y mantiene la trazabilidad de cada versión.

### 2.3 Base de datos

Se utilizará MongoDB Atlas por su flexibilidad para almacenar documentos con estructura variable, como los formularios censales con sus preguntas y las versiones de cada formulario con la instantánea completa de cada envío, y por su escalabilidad en la nube.

A continuación se presenta el diagrama de colecciones:

![Diagrama de colecciones](../diagramas/diagrama-de-colecciones.png)

#### Colecciones y validaciones

##### USUARIOS

| Campo | Tipo | Obligatorio | Único | Reglas de validación |
| :--- | :--- | :--- | :--- | :--- |
| _id | ObjectId | Sí | Sí | Generado automáticamente por MongoDB. |
| nombre | string | Sí | No | Texto entre 2 y 100 caracteres, sin espacios al inicio ni al final. |
| correo | string | Sí | Sí | Formato de correo válido. El Administrador General solo admite correo terminado en @mep.go.cr. |
| password_hash | string | Sí | No | Contraseña almacenada como hash; nunca en texto plano. |
| rol | string | Sí | No | Valor permitido: ADMINISTRADOR_GENERAL, COLABORADOR_SEGUIMIENTO o ENCARGADO. |
| estado | string | Sí | No | Valor permitido: ACTIVO o INACTIVO. |
| centro_id | ObjectId | Condicional | Sí | Obligatorio para el rol ENCARGADO; referencia a CENTROS._id. Índice único parcial para garantizar un solo encargado por centro. |
| circuito_ids | array\<string\> | No | No | Lista sin elementos duplicados; se usa para el alcance del COLABORADOR_SEGUIMIENTO. |
| ultimo_acceso_en | date | No | No | Fecha y hora en UTC de la última autenticación exitosa. |

##### CENTROS

| Campo | Tipo | Obligatorio | Único | Reglas de validación |
| :--- | :--- | :--- | :--- | :--- |
| _id | ObjectId | Sí | Sí | Generado automáticamente por MongoDB. |
| codigo | string | Sí | Sí | Código institucional único, en mayúsculas y sin espacios. |
| nombre | string | Sí | No | Texto entre 3 y 150 caracteres. |
| region | string | Sí | No | Dirección regional a la que pertenece el centro. |
| circuito | string | Sí | No | Circuito educativo al que pertenece el centro. |
| ofertas | array\<string\> | Sí | No | Al menos una oferta educativa asociada. |
| encargado_id | ObjectId | No | Sí | Referencia a USUARIOS._id. Índice único parcial para garantizar un solo encargado por centro. |
| estado | string | Sí | No | Valor permitido: ACTIVO o INACTIVO. |

##### RESPUESTAS

| Campo | Tipo | Obligatorio | Único | Reglas de validación |
| :--- | :--- | :--- | :--- | :--- |
| _id | ObjectId | Sí | Sí | Generado automáticamente por MongoDB. |
| codigo | string | Sí | Sí | Código de folio único. |
| censo_id | ObjectId | Sí | No | Referencia a CENSOS._id. |
| centro_id | ObjectId | Sí | No | Referencia a CENTROS._id. |
| formulario_id | ObjectId | Sí | No | Referencia a FORMULARIOS._id. |
| centro_snapshot | object | Condicional | No | Copia de los datos del centro al momento del envío. Obligatorio desde el primer envío. |
| formulario_snapshot | object | Condicional | No | Copia de la estructura del formulario al momento del envío. Obligatorio desde el primer envío. |
| estado | string | Sí | No | Valor permitido: BORRADOR, EN_REVISION, SUBSANAR, ACEPTADO o FINALIZADO. |
| version_actual | number | Sí | No | Entero mayor o igual a 1. |
| respuestas | array\<object\> | Sí | No | Arreglo de respuestas; puede estar vacío mientras el formulario esté en BORRADOR. |
| observaciones | array\<object\> | No | No | Observaciones por campo, generadas al devolver el formulario. |
| versiones | array\<object\> | No | No | Historial embebido de versiones; cada elemento conserva respuestas, estado, autor y fecha. |
| enviado_en | date | No | No | Fecha y hora del primer envío o del último reenvío. |
| revisado_en | date | No | No | Fecha y hora de la última revisión. |

Regla compuesta: no puede existir más de una respuesta para la misma combinación de censo_id, centro_id y formulario_id.

##### CENSOS

| Campo | Tipo | Obligatorio | Único | Reglas de validación |
| :--- | :--- | :--- | :--- | :--- |
| _id | ObjectId | Sí | Sí | Generado automáticamente por MongoDB. |
| codigo | string | Sí | Sí | Código único del censo. |
| nombre | string | Sí | No | Texto entre 3 y 150 caracteres. |
| ofertas | array\<string\> | Sí | No | Al menos una oferta educativa asociada. |
| formulario_ids | array\<ObjectId\> | Sí | No | Al menos un formulario; referencias a FORMULARIOS._id. |
| fecha_apertura | date | Sí | No | Fecha de apertura del censo. |
| fecha_cierre | date | Sí | No | Debe ser igual o posterior a fecha_apertura. |
| estado | string | Sí | No | Valor permitido: ABIERTO, PAUSADO o CERRADO. |
| creado_por | ObjectId | Sí | No | Referencia a USUARIOS._id del Administrador General que creó el censo. |

##### FORMULARIOS

| Campo | Tipo | Obligatorio | Único | Reglas de validación |
| :--- | :--- | :--- | :--- | :--- |
| _id | ObjectId | Sí | Sí | Generado automáticamente por MongoDB. |
| codigo | string | Sí | Sí | Código único del formulario. |
| nombre | string | Sí | No | Texto entre 3 y 150 caracteres. |
| version | number | Sí | No | Entero mayor o igual a 1; se incrementa al publicar cambios. |
| estado | string | Sí | No | Valor permitido: BORRADOR, PUBLICADO o ARCHIVADO. |
| preguntas | array\<object\> | Sí | No | Al menos una pregunta. Cada pregunta incluye identificador, tipo, enunciado, opciones y obligatoriedad. |
| es_plantilla | boolean | Sí | No | Valor por defecto false. Es true cuando el formulario se usa como plantilla. |
| plantilla_origen_id | ObjectId | No | No | Referencia a FORMULARIOS._id cuando el formulario se creó a partir de una plantilla. |
| creado_por | ObjectId | Sí | No | Referencia a USUARIOS._id. |
| creado_en | date | Sí | No | Fecha de creación. |
| actualizado_en | date | Sí | No | Fecha de la última actualización. |

Tipos de pregunta permitidos: UNICA, MULTIPLE y DESCRIPCION.

##### EVENTOS

| Campo | Tipo | Obligatorio | Único | Reglas de validación |
| :--- | :--- | :--- | :--- | :--- |
| _id | ObjectId | Sí | Sí | Generado automáticamente por MongoDB. |
| fecha | date | Sí | No | Fecha y hora en UTC del evento. |
| actor_id | ObjectId | Sí | No | Referencia a USUARIOS._id. |
| actor_nombre | string | Sí | No | Copia del nombre del usuario al momento del evento. |
| accion | string | Sí | No | Acción realizada; por ejemplo CREAR, ACTUALIZAR, ENVIAR, DEVOLVER, ACEPTAR, CERRAR o INICIAR_SESION. |
| entidad | string | Sí | No | Valor permitido: USUARIO, CENTRO, CENSO, FORMULARIO, RESPUESTA o SESION. |
| entidad_id | ObjectId | Sí | No | Identificador del documento afectado. |
| centro_id | ObjectId | No | No | Referencia a CENTROS._id cuando el evento está asociado a un centro. |
| censo_id | ObjectId | No | No | Referencia a CENSOS._id cuando el evento está asociado a un censo. |
| detalle | object | No | No | Datos adicionales del evento; no debe contener contraseñas ni información sensible. |

#### Estructuras embebidas en arrays

Los arrays que almacenan objetos se detallan a continuación. Los arrays de valores simples solo requieren indicar el tipo del elemento.

##### Arrays de valores simples

| Array | Tipo de elemento | Obligatorio | Único | Reglas de validación |
| :--- | :--- | :--- | :--- | :--- |
| USUARIOS.circuito_ids | string | No | No | Código de circuito. Sin elementos duplicados dentro del arreglo. |
| CENTROS.ofertas | string | Sí | No | Código de oferta educativa. Al menos un elemento y sin duplicados dentro del arreglo. |
| CENSOS.ofertas | string | Sí | No | Código de oferta educativa. Al menos un elemento y sin duplicados dentro del arreglo. |
| CENSOS.formulario_ids | ObjectId | Sí | No | Referencia a FORMULARIOS._id. Al menos un elemento y sin duplicados dentro del arreglo. |

##### FORMULARIOS.preguntas

| Campo | Tipo | Obligatorio | Único | Reglas de validación |
| :--- | :--- | :--- | :--- | :--- |
| id | string | Sí | Sí | Identificador único dentro del formulario. |
| tipo | string | Sí | No | Valor permitido: UNICA, MULTIPLE o DESCRIPCION. |
| enunciado | string | Sí | No | Texto de la pregunta, entre 3 y 500 caracteres. |
| opciones | arreglo de string | Condicional | No | Obligatorio para preguntas UNICA y MULTIPLE. Debe tener al menos dos opciones. |
| obligatoria | boolean | Sí | No | Indica si la pregunta debe responderse antes del envío. |
| orden | number | Sí | Sí | Entero mayor o igual a 1. No se repite dentro del formulario. |
| validaciones | object | No | No | Puede contener min, max, minSeleccion, maxSeleccion y patron. |

##### RESPUESTAS.respuestas

| Campo | Tipo | Obligatorio | Único | Reglas de validación |
| :--- | :--- | :--- | :--- | :--- |
| pregunta_id | string | Sí | Sí | Debe existir en el formulario_snapshot del documento. No se repite dentro del arreglo. |
| tipo | string | Sí | No | Debe coincidir con el tipo de la pregunta original. |
| valor | string, number, arreglo de string o null | Condicional | No | Obligatorio si la pregunta es obligatoria. El tipo depende de la pregunta. |
| actualizado_en | date | Sí | No | Fecha y hora de la última modificación de la respuesta. |

##### RESPUESTAS.observaciones

| Campo | Tipo | Obligatorio | Único | Reglas de validación |
| :--- | :--- | :--- | :--- | :--- |
| pregunta_id | string | Sí | No | Debe existir en el formulario_snapshot del documento. |
| mensaje | string | Sí | No | Texto de la observación, entre 3 y 500 caracteres. |
| autor_id | ObjectId | Sí | No | Referencia a USUARIOS._id. |
| autor_nombre | string | Sí | No | Copia del nombre del usuario que registró la observación. |
| fecha | date | Sí | No | Fecha y hora en UTC de la observación. |
| estado | string | Sí | No | Valor permitido: PENDIENTE o CORREGIDA. |

##### RESPUESTAS.versiones

| Campo | Tipo | Obligatorio | Único | Reglas de validación |
| :--- | :--- | :--- | :--- | :--- |
| numero | number | Sí | Sí | Entero mayor o igual a 1. No se repite dentro del arreglo. |
| estado | string | Sí | No | Estado del formulario en esa versión. |
| respuestas | arreglo de objetos | Sí | No | Copia de las respuestas con la misma estructura de RESPUESTAS.respuestas. |
| observaciones | arreglo de objetos | No | No | Copia de las observaciones con la misma estructura de RESPUESTAS.observaciones. |
| autor_id | ObjectId | Sí | No | Referencia a USUARIOS._id. |
| autor_nombre | string | Sí | No | Copia del nombre del usuario que generó la versión. |
| fecha | date | Sí | No | Fecha y hora en UTC de la versión. |
| comentario | string | No | No | Comentario opcional del envío o reenvío. |

Estos arrays se almacenan embebidos en el documento y no generan colecciones independientes.

#### Relaciones y cardinalidad

| Relación | Cardinalidad | Implementación |
| :--- | :--- | :--- |
| USUARIOS – CENTROS (encargado) | 1:1 | USUARIOS.centro_id y CENTROS.encargado_id. |
| USUARIOS – CENTROS (colaborador) | N:M lógica | USUARIOS.circuito_ids contra CENTROS.circuito. |
| CENTROS – RESPUESTAS | 1:N | RESPUESTAS.centro_id. |
| CENSOS – RESPUESTAS | 1:N | RESPUESTAS.censo_id. |
| FORMULARIOS – RESPUESTAS | 1:N | RESPUESTAS.formulario_id. |
| CENSOS – FORMULARIOS | N:M | CENSOS.formulario_ids. |
| FORMULARIOS – FORMULARIOS (plantilla) | 1:N | FORMULARIOS.plantilla_origen_id. |
| FORMULARIOS – preguntas | 1:N embebida | FORMULARIOS.preguntas. |
| RESPUESTAS – respuestas | 1:N embebida | RESPUESTAS.respuestas. |
| RESPUESTAS – observaciones | 1:N embebida | RESPUESTAS.observaciones. |
| RESPUESTAS – versiones | 1:N embebida | RESPUESTAS.versiones. |
| USUARIOS, CENTROS, CENSOS, FORMULARIOS y RESPUESTAS – EVENTOS | 1:N polimórfica | EVENTOS.entidad y EVENTOS.entidad_id. |

Según el diagrama, las ofertas se almacenan como arreglos de cadenas dentro de CENTROS.ofertas y CENSOS.ofertas. No existe una colección independiente de ofertas.

### 2.4 Estructura del sistema

#### Frontend

La estructura actual del frontend es la siguiente:

    frontend/
    ├── landing.html
    ├── login.html
    ├── server.js
    ├── administrador-general/
    ├── colaborador-seguimiento/
    ├── encargado/
    ├── css/
    └── js/

| Carpeta o archivo | Descripción |
| :--- | :--- |
| landing.html | Página pública de bienvenida, sin autenticación. |
| login.html | Formulario de inicio de sesión; redirige según el rol del usuario. |
| server.js | Servidor estático de desarrollo para el frontend, independiente de Nest. |
| administrador-general/ | Vistas de formularios, censos, usuarios, reportes e historial propio. |
| colaborador-seguimiento/ | Vistas de centros asignados, formularios remitidos, reportes e historial. |
| encargado/ | Vistas del expediente del centro, detalle del censo, formulario censal, historial de versiones e historial propio. |
| css/ | Tokens de diseño, estilos base y estilos de los componentes. |
| js/ | Cliente de API, sesión, guardas de rol y validación de formularios. |

#### Backend

El backend implementado en NestJS tiene la siguiente estructura objetivo:

    backend/
    ├── src/
    │   ├── modules/
    │   │   ├── auth/
    │   │   ├── usuarios/
    │   │   ├── centros/
    │   │   ├── formularios/
    │   │   ├── censos/
    │   │   ├── respuestas/
    │   │   ├── historial/
    │   │   └── reportes/
    │   ├── common/
    │   │   ├── guards/
    │   │   ├── decorators/
    │   │   ├── filters/
    │   │   └── interceptors/
    │   ├── config/
    │   ├── schemas/
    │   ├── main.ts
    │   └── app.module.ts
    ├── test/
    ├── package.json
    ├── tsconfig.json
    └── nest-cli.json

| Carpeta o archivo | Descripción |
| :--- | :--- |
| modules/ | Módulos de dominio; cada uno agrupa controlador, servicio, DTO y pruebas. |
| modules/auth/ | Autenticación, inicio y cierre de sesión, y consulta del usuario autenticado. |
| modules/usuarios/ | Registro, consulta, actualización y asignación de usuarios. |
| modules/centros/ | Consulta de centros y asignación de colaboradores. |
| modules/formularios/ | Creación, edición, duplicación, plantillas y tipos de pregunta. |
| modules/censos/ | Configuración de censos, ofertas, fechas y control manual de estado. |
| modules/respuestas/ | Llenado, guardado, envío, reenvío, versiones y observaciones. |
| modules/historial/ | Historial de gestiones e historial propio. |
| modules/reportes/ | Reportes de seguimiento, cortes de matrícula y reportes consolidados. |
| common/ | Código transversal: guards, decoradores, filtros e interceptores. |
| config/ | Configuración de la aplicación y conexión a MongoDB Atlas. |
| schemas/ | Esquemas de Mongoose para las colecciones. |
| main.ts | Punto de entrada de la aplicación NestJS. |
| app.module.ts | Módulo raíz que importa los módulos de dominio. |
| test/ | Pruebas unitarias y de integración. |

### 2.5 API REST

La API sigue el estilo REST, usa JSON y se expone bajo la base /api/v1. El catálogo completo de endpoints, con requerimiento funcional, método, ruta, rol y notas, está en [Listado de endpoints](./listado-endpoints.md).

Convenciones generales:

- Los recursos se identifican con rutas en plural.
- Las operaciones de consulta usan GET, las de creación POST, las de actualización PATCH y las de archivado DELETE.
- Los filtros se envían como query params y se aplican en el servidor.
- El alcance por rol se resuelve en el servidor; nunca se toma del cliente.
- Las respuestas de error usan códigos HTTP y un cuerpo JSON con mensaje y detalle.
- Los endpoints de llenado, revisión y cierre validan la máquina de estados correspondiente.

### 2.6 Tecnologías utilizadas

| Capa                  | Tecnologías                                                                        |
| --------------------- | ---------------------------------------------------------------------------------- |
| Frontend              | HTML5, CSS3, JavaScript, Bootstrap                                                  |
| Backend               | Node.js, NestJS, Mongoose                                                           |
| Base de datos         | MongoDB Atlas                                                                      |
| Entorno de desarrollo | Visual Studio Code, Node.js LTS, npm, Postman, interfaz web de MongoDB Atlas      |
| Pruebas               | Chrome, Edge, Firefox, Lighthouse y axe para la revisión de accesibilidad           |

---

## 3. Consideraciones adicionales

El desarrollo se realizará en dos entregas:

- **Etapa 1: Frontend estático.** Con HTML, CSS, Bootstrap y JavaScript, y simulación de datos mediante arrays o localStorage. Se implementan todas las vistas del proyecto y las validaciones de los formularios, habilitando el ensayo del flujo censal completo con sus estados, el diseño responsivo y el cumplimiento de la paleta institucional y de los criterios de WCAG 2.1 Nivel AA. El código sigue la convención de nomenclatura del proyecto: funciones en camelCase, variables en snake_case y constantes en SCREAMING_SNAKE_CASE.
- **Etapa 2: Integración con backend.** Con Node.js, NestJS, Mongoose y MongoDB Atlas, y aplicación completa del patrón MVC, incluyendo autenticación con correo institucional, persistencia de datos, control de estados del censo y del formulario, versionado de envíos, generación de reportes y registro de auditoría.

El sistema debe garantizar confidencialidad, integridad y disponibilidad de la información, en especial durante los periodos de apertura y cierre de los censos, y cumplir con las políticas institucionales de seguridad de la información del MEP. No reemplaza los sistemas existentes del MEP, sino que se entrega como un módulo nuevo integrado a la plataforma ministerial.
