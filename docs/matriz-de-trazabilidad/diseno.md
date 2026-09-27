# Guía Técnica de Accesibilidad y Sistema de Diseño de UI

**Proyecto:** SICEN – Sistema de Gestión de Censos Escolares (DAE / MEP)  
**Estándar:** WCAG 2.1 Nivel AA  
**Uso:** Obligatorio para el diseño de wireframes, prototipos y desarrollo frontend.

---

## 1. Paleta de Colores Institucionales del MEP

Para mantener la identidad del Ministerio de Educación Pública de Costa Rica y garantizar un contraste accesible, se utiliza la siguiente paleta cromática oficial:

### Colores Primarios Institucionales

* **Azul Institucional MEP (`#003366`):** Se usa en encabezados, barras de navegación superiores, botones primarios y títulos principales (H1, H2). Ofrece excelente lectura sobre fondos blancos.
* **Azul Secundario / Acción (`#005A9C`):** Se aplica en enlaces activos, estados al pasar el cursor (hover) por encima de botones y elementos interactivos.
* **Gris Neutro (`#F4F6F8`):** Sirve como fondo general de la plataforma y contenedor de formularios.
* **Gris Oscuro (`#1A1A1A`):** Se emplea para el cuerpo de texto, etiquetas de formulario y lecturas continuas (se evita el negro puro `#000000` para reducir la fatiga visual).

### Colores de Estado y Notificaciones

* **Éxito / Aceptado:** `#1B7E5A` (Verde accesible)
* **Advertencia / Devuelto / Pendiente:** `#C05621` (Naranja oscuro / Ámbar)
* **Error / Bloqueado:** `#C53030` (Rojo accesible)
* **Información / Borrador:** `#2B6CB0` (Azul informativo)

---

## 2. Pautas de Accesibilidad Web (WCAG 2.1 AA)

### 2.1. Contraste Mínimo de Color (Criterio 1.4.3)

* **Texto normal (menos de 18pt o menos de 14pt en negrita):** Debe tener una relación de contraste mínima de 4.5:1 respecto al fondo.
* **Texto grande (18pt o más, o 14pt o más en negrita) y componentes de UI:** Debe tener una relación de contraste mínima de 3:1.
* **Regla para pantallas:** Todo texto escrito sobre fondos azules institucionales (`#003366`) va estrictamente en blanco (`#FFFFFF`).

### 2.2. Uso del Color Independiente (Criterio 1.4.1)

* **Regla:** El color no debe ser la única vía para transmitir información, indicar una acción o mostrar un cambio de estado.
* **Aplicación en SICEN:**
  * Los estados del censo (Borrador, Enviado, Devuelto, Aceptado) llevan un icono o texto explicativo adjunto, nunca solo un círculo de color.
  * Los campos con error incluyen borde rojo junto con un mensaje de texto explicativo e icono de alerta.

### 2.3. Navegación por Teclado y Foco Visible (Criterios 2.1.1 y 2.4.7)

* **Navegabilidad completa por teclado:** Toda la interfaz se puede operar usando las teclas Tab, Shift + Tab, Enter, Espacio y flechas de dirección.
* **Foco visible:** Al navegar con teclado, el elemento seleccionado resalta con un contorno o anillo azul (`#005A9C`) de 3px de grosor y sombra exterior.

---

## 3. Estándar para Formularios y Lectores de Pantalla

Dado que los formularios censales constituyen el núcleo funcional de SICEN, sus diseños siguen las siguientes reglas:

### 3.1. Etiquetas Explícitas en Todos los Campos (Criterio 3.3.2)

* **Regla:** Todo campo de entrada (`input`, `select`, `textarea`) lleva una etiqueta de texto (`<label>`) fija y visible sobre el recuadro o al lado del campo[cite: 1].
* **Prohibición:** Se prohíbe usar el texto de relleno dentro del campo (placeholder) como reemplazo de la etiqueta[cite: 1].

### 3.2. Mensajes de Error Claros y Accesibles (Criterios 3.3.1 y 3.3.3)

* **Ubicación:** Los mensajes de error se muestran justo debajo del campo con la falla.
* **Redacción:** Indican con claridad el problema y cómo corregirlo (por ejemplo: *"Campo obligatorio: Seleccione el circuito escolar asignado"* en lugar de *"Error 404"* o *"Dato inválido"*).
* **Lectores de pantalla:** Se vinculan mediante atributos `aria-describedby` y `aria-invalid="true"`.

### 3.3. Compatibilidad con Lectores de Pantalla (Criterio 4.1.2)

* Las preguntas del censo (Selección Única, Selección Múltiple y Descripción) se agrupan dentro de etiquetas `<fieldset>` con su respectivo `<legend>` explicativo.
* Las imágenes, instructivos y botones que solo usan icono llevan su texto alternativo obligatorio (`alt` o `aria-label`).

---

## 4. Checklist para Revisión de Wireframes

Antes de dar por aprobado un diseño o prototipo en Figma, se debe revisar lo siguiente:

- [ ] ¿El texto sobre el fondo azul `#003366` es blanco y se lee sin esfuerzo?
- [ ] ¿Los botones e insumos interactivos muestran cómo se ven al enfocar con el teclado?
- [ ] ¿Las alertas de error incluyen texto e icono además del color rojo?
- [ ] ¿Todos los campos de los formularios tienen su etiqueta visible sobre el recuadro?[cite: 1]
- [ ] ¿Las tipografías del cuerpo de texto tienen un tamaño mínimo de 14px?
