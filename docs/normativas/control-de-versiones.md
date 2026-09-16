# Normativa para Control de Versiones
## Tipos de commit

| Tipo           | Descripción                                                                                       |
| ----------------| ---------------------------------------------------------------------------------------------------|
| **(new)**      | Se ha creado un método o recurso en el programa que no existía antes del commit.                  |
| **(improved)** | Se mejoró la forma en que se hacía un método o como se mostraba algo. No es un problema como tal. |
| **(fixed)**    | Se corrigió un problema o algo que estaba mal.                                                    |
| **(updated)**  | Se reemplazó un recurso o código por otro realizado por alguien más.                              |

### Convención de mensajes de commit

Los mensajes de commit deben seguir esta estructura:

**Ejemplo:**
- (new) agrega inicio de sesión
- (fixed) corrección contraste de colores en formularios
- (updated) actualización de requerimientos funcionales

---

## Estrategia de ramas (branches)

- `main`: contiene versiones estables y liberadas.
- `feature/*`: desarrollo de características específicas, el asterico se reemplaza por la historia de Jira correspondiente.
- `fix/*`: corrección de errores, el asterico se reemplaza por la historia de Jira correspondiente.
- `docs/*` o `docs`: cambios en documentación, el asterico se reemplaza por el documento correspondiente, en caso de ser único.
- `other/*`: en caso de que no coincida con ninguna, el asterico se reemplaza por el motivo conciso de la creación.  

**Ejemplo:**

- feature/formulario-inicio-sesion
- fix/barra-navegación
- docs/readme-actualización
- other/cherry-pick-estable
---
