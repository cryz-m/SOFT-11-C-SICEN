# SOFT-11-C-SICEN-ERS

## Resumen

El proyecto consiste en el desarrollo e implementación de una solución web para el Ministerio de Educación Pública (MEP), cuyo objetivo principal es modernizar y automatizar los procesos de levantamiento, registro, seguimiento y validación de información estadística de los centros educativos públicos y privados, sustituyendo los registros manuales actuales. La plataforma debe centralizar los datos para garantizar su confiabilidad y transparencia, e incorporar distintos perfiles de usuario con roles específicos para la creación de formularios, revisión de datos, subsanación de errores, notificaciones y generación de reportes, con el fin de optimizar la gestión institucional y facilitar la toma de decisiones.

---

## Características principales
### Perfiles de Usuario

- **Jefatura de la DAE o Administrador General**: Administrador y configurador del sistema.
- **Técnico de la DAE o Colaborador de Seguimiento**: Revisor, validador y analista operativo.
- **Director del Centro Educativo o Encargado**: Usuario final, proveedor de datos.

### Actores
- **Ministerio de Educación Pública (MEP)**: Ente rector que requiere la modernización. Es el cliente y dueño del ecosistema donde potencialmente se integrará el sistema como un módulo de su plataforma ministerial.

- **Centros Educativos Públicos y Privados**: Entidades externas cuyos datos estadísticos son el objeto de recolección, registro, seguimiento y validación.

### Tecnologías utilizadas

- **Frontend:** HTML5, CSS, JavaScript y Bootstrap.
- **Backend:** Node.js (express, mongoose)
- **Base de Datos:** MongoDB.
- **Control de Versiones:** GitHub.

---

## Estructura de carpetas

```
├── docs
│   ├── general
│   │   ├── dependencias.md
│   │   ├── restricciones.md
│   │   └── supocisiones.md
│   ├── matriz-de-trazabilidad
│   │   └── matriz-de-trazabilidad.md
│   ├── normativas
│   │   ├── control-de-versiones.md
│   │   └── nomenclatura-y-formato-del-codigo.md
│   └── requerimientos
│       └── requerimientos-funcionales.md
└── README.md

```

---

## Documentación

- [Supocisiones](docs/general/supocisiones.md)
- [Restricciones](docs/general/restricciones.md)
- [Dependencias](docs/general/dependencias.md)
- [Requerimientos Funcionales](docs/requerimientos/requerimientos-funcionales.md)
- [Matriz de Trazabilidad](docs/matriz-de-trazabilidad/matriz-de-trazabilidad.md)
- [Normativa de Nomenclatura y Formato del Código](docs/normativas/nomenclatura-y-formato-del-codigo.md)
- [Normativa para el Control de Versiones](docs/normativas/control-de-versiones.md)
