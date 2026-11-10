# Especificación de Diseño de Software

**Proyecto:** SICEN – Sistema de Gestión de Censos Escolares (DAE / MEP)

---

## 1. Propósito y alcance del sistema

El sistema SICEN tiene como propósito centralizar y automatizar el levantamiento, registro, seguimiento y validación de la información estadística de los centros educativos públicos y privados del Ministerio de Educación Pública, sustituyendo los registros manuales actuales. El sistema permitirá:

- Configurar, versionar y publicar formularios censales desde cero o a partir de plantillas preexistentes, con los tipos de pregunta de selección única, selección múltiple y descripción, con apariencia personalizable y con una secuencia de aprobación definida.
- Registrar usuarios, asignarles su rol de Administrador General, Colaborador de Seguimiento o Encargado, y asignarles el circuito o la dirección regional que seguirán, de modo que solo vean y gestionen los centros educativos de su perfil.
- Parametrizar censos asociando formularios a ofertas educativas y estableciendo las fechas de apertura y cierre, con control manual del estado del censo.
- Diligenciar, guardar y remitir el formulario censal a través de los estados Borrador, En revisión, Subsanar, Aceptado y Finalizado, con guardado automático, recuperación de la última versión e historial auditable.
- Revisar los formularios remitidos, devolverlos con observaciones sobre los campos señalados, validarlos y cerrarlos.
- Generar visores y reportes consolidados, reportes de avance de llenado y cortes de matrícula por fecha de referencia, limitados a los centros educativos que cada usuario tiene autorizados.
- Auditar la operación mediante el historial de gestiones del censo, el historial de versiones de cada formulario y el historial personal de cada usuario.

El alcance considera 23 requerimientos funcionales en alcance. Tres quedaron fuera por reducción de alcance: el módulo de notificaciones, el envío de alertas a responsables y la consulta de instructivos adjuntos. El sistema contempla una página pública de bienvenida que no requiere autenticación y tres perfiles de acceso: Administrador General, Colaborador de Seguimiento y Encargado. La interfaz y los formularios se construyen en español, y el diseño de vistas y prototipos se rige por la normativa técnica de accesibilidad y sistema de diseño de la proyecto, con WCAG 2.1 Nivel AA como estándar obligatorio.

---

## 2. Arquitectura, base de datos y tecnologías utilizadas

### Arquitectura

Se implementará una arquitectura cliente-servidor de tres capas, siguiendo el patrón Modelo-Vista-Controlador (MVC) para asegurar la separación de responsabilidades:

- **Capa de presentación (Vista):** Interfaces HTML5, CSS y JavaScript del lado del cliente, construidas con el framework Bootstrap para garantizar un diseño responsivo y accesible. Las vistas incluyen la página de bienvenida, el inicio de sesión, y las pantallas de los tres perfiles de acceso, en las que la navegación presenta únicamente las secciones de primer nivel y las vistas de detalle se alcanzan por rutas de contexto. El diseño aplica la paleta institucional del MEP, con azul institucional en encabezados, navegación y botones primarios, y garantiza el contraste mínimo exigido, el foco visible por teclado y el uso del color acompañado siempre de texto o icono, nunca como única vía de información. Los formularios de llenado presentan etiqueta visible en cada campo, mensajes de error redactados en lenguaje claro debajo del campo que falla, y agrupación de las preguntas mediante fieldset y legend.
- **Capa de controlador (Controlador):** Implementada en Node.js con Express.js, gestionará las peticiones HTTP, orquestará las validaciones, aplicará las reglas de negocio, resolverá los permisos según el rol del usuario autenticado, y comunicará los modelos con las vistas. Concentrará la máquina de estados del censo y la del formulario, la asignación de centros educativos por circuito o dirección regional, el registro de una nueva versión en cada reenvío, la generación de los reportes consolidados y de los cortes de matrícula, y la escritura de las trazas de auditoría. 
- **Capa de datos (Modelo):** Gestionará la persistencia utilizando Mongoose como capa de abstracción sobre la base de datos documental. Los documentos representarán las entidades del dominio, entre ellas los usuarios con su rol y su asignación territorial, los centros educativos, las ofertas educativas, los censos con sus fechas y su estado, los formularios censales con sus preguntas, las versiones de cada formulario con la instantánea de cada envío, las respuestas del censo y las trazas de historial.
- **Comunicación cliente-servidor:** La comunicación entre el cliente y el servidor se realizará mediante peticiones Fetch a una API RESTful que retorna datos en formato JSON, permitiendo una experiencia dinámica sin recargas completas de página.

### Base de datos

Se utilizará MongoDB Atlas por su flexibilidad para almacenar documentos con estructura variable, que es el caso de los formularios censales con sus preguntas y de las versiones de cada formulario con la instantánea completa de cada envío, y por su escalabilidad en la nube. Las colecciones con sus campos se detallarán cuando se inicie el diseño de la base de datos.

### Tecnologías utilizadas

| Capa                  | Tecnologías                                                                        |
| --------------------- | ---------------------------------------------------------------------------------- |
| Frontend              | HTML5, CSS3, JavaScript, Bootstrap                                                  |
| Backend               | Node.js, Express.js, Mongoose                                                      |
| Base de datos         | MongoDB Atlas                                                                      |
| Entorno de desarrollo | Visual Studio Code, Node.js LTS, npm, Postman, interfaz web de MongoDB Atlas      |
| Pruebas               | Chrome, Edge, Firefox, Lighthouse y axe para la revisión de accesibilidad           |

---
## 3. Base de datos

A continuación se presenta el diagrama de colecciones:

![diagrama de colecciones](./../diagramas/diagrama-de-colecciones.png)

### Endpoints

El listado de endpoints se encuentrado en el siguiente documento: [Listado de endpoints](./../general/listado-endpoints.md)

## 4. Consideraciones adicionales

El desarrollo se realizará en dos entregas:

- **Etapa 1: Frontend estático.** Con HTML, CSS, Bootstrap y JavaScript, y simulación de datos mediante arrays o localStorage. Se implementarán todas las vistas del proyecto y las validaciones de los formularios, habilitando el ensayo del flujo censal completo con sus estados, el diseño responsivo y el cumplimiento de la paleta institucional y de los criterios de WCAG 2.1 Nivel AA. El código sigue la convención de nomenclatura del proyecto: funciones en camelCase, variables en snake_case y constantes en SCREAMING_SNAKE_CASE.
- **Etapa 2: Integración con backend.** Con Node.js, Express.js y MongoDB Atlas, y aplicación completa del patrón MVC, incluyendo autenticación con correo institucional, persistencia de datos, control de estados del censo y del formulario, versionado de envíos, generación de reportes y registro de auditoría.

El sistema debe garantizar confidencialidad, integridad y disponibilidad de la información, en especial durante los periodos de apertura y cierre de los censos, y cumplir con las políticas institucionales de seguridad de la información del MEP. No reemplaza los sistemas existentes del MEP, sino que se entrega como un módulo nuevo integrado a la plataforma ministerial.
