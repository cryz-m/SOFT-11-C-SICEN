# SOFT-11-C-SICEN

## Resumen

El proyecto consiste en el desarrollo e implementación de una solución web para el Ministerio de Educación Pública (MEP), cuyo objetivo principal es modernizar y automatizar los procesos de levantamiento, registro, seguimiento y validación de información estadística de los centros educativos públicos y privados, sustituyendo los registros manuales actuales. La plataforma debe centralizar los datos en un repositorio único y auditable, de modo que cada registro quede asociado a un usuario y una fecha y no existan duplicados entre censos, e incorporar distintos perfiles de usuario con roles específicos para la creación de formularios, revisión de datos, subsanación de errores y generación de reportes, con el fin de optimizar la gestión institucional y facilitar la toma de decisiones.

---

## Características principales

### Roles de Usuario

Los roles se nombran de forma canónica en toda la documentación. Los sinónimos entre paréntesis se declaran únicamente en este glosario.

- **Administrador General** (Jefatura de la DAE): Administrador y configurador del sistema.
- **Colaborador de Seguimiento** (Técnico de la DAE): Revisor, validador y analista operativo.
- **Encargado** (Director del Centro Educativo): Usuario final, proveedor de datos.

### Actores

- **Ministerio de Educación Pública (MEP)**: Ente rector que requiere la modernización. Es el cliente y dueño del ecosistema donde potencialmente se integrará el sistema como un módulo de su plataforma ministerial.
- **Centros Educativos Públicos y Privados**: Entidades externas cuyos datos estadísticos son el objeto de recolección, registro, seguimiento y validación.

### Tecnologías utilizadas

- **Frontend:** HTML5, CSS, JavaScript y Bootstrap.
- **Backend:** Node.js (NestJS, Mongoose).
- **Base de Datos:** MongoDB Atlas (MongoDB online).
- **Entorno de Desarrollo:** Visual Studio Code, Node.js LTS, npm, Postman e interfaz web de MongoDB Atlas.
- **Pruebas:** Chrome, Edge y Firefox, con Lighthouse y axe para la revisión de accesibilidad.
- **Control de Versiones:** GitHub.

---

## Estructura de carpetas

La estructura actual del repositorio integrado es la siguiente:

    .
    ├── backend
    ├── frontend
    ├── docs
    │   ├── diagramas
    │   ├── general
    │   │   ├── dependencias.md
    │   │   ├── especificacion-de-diseno-de-software.md
    │   │   ├── listado-endpoints.md
    │   │   ├── restricciones.md
    │   │   └── suposiciones.md
    │   ├── matriz-de-trazabilidad
    │   │   └── matriz-de-trazabilidad.md
    │   ├── normativas
    │   │   ├── accesibilidad-y-diseño.md
    │   │   ├── control-de-versiones.md
    │   │   └── nomenclatura-y-formato-del-codigo.md
    │   ├── prototipos
    │   │   ├── administrador-general/
    │   │   ├── colaborador-de-seguimiento/
    │   │   ├── encargado/
    │   │   └── general/
    │   └── requerimientos
    │       └── requerimientos-funcionales.md
    └── README.md

Los archivos PNG de prototipos se omiten en el árbol: hay 17 en total, 5 por cada rol y 2 compartidas entre la página de bienvenida y el inicio de sesión.

---

## Ejecución local

### Requisitos

- Node.js LTS y npm.
- Una base MongoDB accesible mediante `MONGODB_URI`.
- Dos terminales: una para el backend y otra para el frontend.

### 1. Configurar el backend

```bash
cd backend
cp .env.example .env
```

Editar `backend/.env` y definir la conexión real:

```env
MONGODB_URI=mongodb+srv://usuario:contrasena@cluster.mongodb.net/sicen
PORT=3000
CORS_ORIGIN=http://localhost:8080,http://127.0.0.1:8080
```

Instalar dependencias:

```bash
npm install
```

### 2. Levantar el backend

Desde `backend/`:

```bash
npm run start:dev
```

El backend queda disponible en:

```text
http://localhost:3000/api/v1
```

Para ejecutarlo compilado:

```bash
npm run build
npm run start:prod
```

### 3. Levantar el frontend

Desde la raíz del repositorio, en otra terminal:

```bash
node frontend/server.js
```

El frontend queda disponible en:

```text
http://localhost:8080/
```

El puerto se puede cambiar con `FRONTEND_PORT`:

```bash
FRONTEND_PORT=8081 node frontend/server.js
```

### 4. Abrir la aplicación

```text
http://localhost:8080/
```

El frontend es estático y no se sirve desde Nest. `frontend/js/config.js` apunta a `http://localhost:3000/api/v1` cuando se abre en local. El backend debe estar levantado antes de iniciar sesión.

### Puertos

| Servicio | Puerto por defecto | Variable |
|---|---:|---|
| Backend NestJS | `3000` | `PORT` |
| Frontend estático | `8080` | `FRONTEND_PORT` |
| MongoDB | Según Atlas | `MONGODB_URI` |

Para detener los servidores, usar `Ctrl+C` en cada terminal.

### Datos de demostración

Para cargar centros, usuarios, formularios, censos, respuestas y eventos de ejemplo:

```bash
cd backend
npm run seed:demo
```

Si la base ya tiene datos, el script se detiene. Para reemplazar la demo:

```bash
npm run seed:demo -- --force
```

Todas las cuentas usan la contraseña `Demo1234`:

| Rol | Correo |
|---|---|
| Administrador General | `admin.demo@mep.go.cr` |
| Colaborador de Seguimiento | `colaborador.central@mep.go.cr` |
| Colaborador de Seguimiento | `colaborador.norte@mep.go.cr` |
| Encargado C-01 | `encargado.c01@mep.go.cr` |
| Encargado C-02 | `encargado.c02@mep.go.cr` |
| Encargado C-03 | `encargado.c03@mep.go.cr` |
| Encargado C-04 | `encargado.c04@mep.go.cr` |
| Encargado C-05 | `encargado.c05@mep.go.cr` |
| Encargado C-06 | `encargado.c06@mep.go.cr` |

La demo incluye 7 centros, 10 usuarios, 7 formularios, 4 censos, 22 respuestas en todos los estados y 90 eventos de historial.

---

## Documentación

- [Suposiciones](docs/general/suposiciones.md)
- [Restricciones](docs/general/restricciones.md)
- [Dependencias](docs/general/dependencias.md)
- [Requerimientos Funcionales](docs/requerimientos/requerimientos-funcionales.md)
- [Matriz de Trazabilidad](docs/matriz-de-trazabilidad/matriz-de-trazabilidad.md)
- [Listado de endpoints](docs/general/listado-endpoints.md)
- [Normativa de Nomenclatura y Formato del Código](docs/normativas/nomenclatura-y-formato-del-codigo.md)
- [Normativa para el Control de Versiones](docs/normativas/control-de-versiones.md)
- [Normativa Técnica de Accesibilidad y Diseño de UI](docs/normativas/accesibilidad-y-diseño.md)
- [Especificación de Diseño de Software](docs/general/especificacion-de-diseno-de-software.md)
- Diagramas: docs/diagramas/, con el diagrama de arquitectura por capas, el diagrama de colecciones en PNG y SVG, el diagrama de casos de uso y los mapas de sitio de los tres roles.
- Prototipos: docs/prototipos/, con las carpetas administrador-general/, colaborador-de-seguimiento/, encargado/ y general/.
