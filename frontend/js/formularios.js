import { api } from './api.js';
import { exigirSesion } from './auth.js';

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

let formularios = [];
let plantillas = [];
let tiposPregunta = [];
let formularioEliminar = null;
let contadorPreguntas = 0;

const usuario = exigirSesion(
  ['ADMINISTRADOR_GENERAL'],
  '../login.html',
);
const creadoPor = usuario?._id;

const tbody = document.getElementById('tabla-formularios');
const mensajeFormularios = document.getElementById('mensaje-formularios');
const formCrear = document.getElementById('form-crear-formulario');
const mensajeCrear = document.getElementById('mensaje-crear');
const formDuplicar = document.getElementById('form-duplicar-formulario');
const mensajeDuplicar = document.getElementById('mensaje-duplicar');
const selectPlantilla = document.getElementById('duplicar-plantilla');
const btnDuplicar = document.getElementById('btn-duplicar');
const formEditar = document.getElementById('form-editar-formulario');
const mensajeEditar = document.getElementById('mensaje-editar');
const modalEditar = document.getElementById('modal-editar');
const modalEliminar = document.getElementById('modal-eliminar');
const textoEliminar = document.getElementById('texto-eliminar');
const btnEliminar = document.getElementById('btn-confirmar-eliminar');
const btnAbrirCrear = document.getElementById('btn-abrir-crear');
const btnAbrirPlantilla = document.getElementById('btn-abrir-plantilla');
const crearPreguntas = document.getElementById('crear-preguntas');
const editarPreguntas = document.getElementById('editar-preguntas');
const btnAgregarPreguntaCrear = document.getElementById(
  'btn-agregar-pregunta-crear',
);
const btnAgregarPreguntaEditar = document.getElementById(
  'btn-agregar-pregunta-editar',
);

function escapar(valor) {
  return String(valor ?? '').replace(
    /[&<>"']/g,
    (caracter) => REEMPLAZOS_HTML[caracter],
  );
}

function mostrar(elemento, texto, tipo = 'info') {
  elemento.textContent = texto;
  elemento.className = `alert alert-${tipo} mt-3`;
  elemento.classList.toggle('d-none', !texto);
}

function idDe(formulario) {
  return formulario._id ?? formulario.id;
}

function etiquetaTipo(valor) {
  const tipo = tiposPregunta.find((item) => item.valor === valor);
  return tipo?.etiqueta ?? valor;
}

async function cargarTiposPregunta() {
  try {
    const lista = await api.get('/catalogos/tipos-pregunta');
    tiposPregunta = Array.isArray(lista) ? lista : [];
  } catch (error) {
    tiposPregunta = [
      { valor: 'UNICA', etiqueta: 'Selección única' },
      { valor: 'MULTIPLE', etiqueta: 'Selección múltiple' },
      { valor: 'DESCRIPCION', etiqueta: 'Descripción' },
    ];
    mostrar(
      mensajeFormularios,
      'No se pudo cargar el catálogo de tipos; se usan etiquetas locales.',
      'warning',
    );
  }
}

function alternarOpciones(item) {
  const tipo = item.querySelector('.pregunta-tipo').value;
  const contenedor = item.querySelector('.pregunta-opciones-contenedor');
  const opciones = item.querySelector('.pregunta-opciones');
  const requiere = tipo === 'UNICA' || tipo === 'MULTIPLE';

  contenedor.classList.toggle('d-none', !requiere);
  opciones.required = requiere;
}

function agregarPregunta(contenedor, datos = {}) {
  const id =
    datos.id ?? `p${Date.now()}-${String(contadorPreguntas++).padStart(2, '0')}`;
  const tipo = datos.tipo ?? 'DESCRIPCION';
  const opciones = Array.isArray(datos.opciones) ? datos.opciones : [];
  const validaciones = datos.validaciones ?? {};
  const item = document.createElement('div');
  item.className = 'pregunta-item border rounded p-3 mb-3';
  item.dataset.id = id;

  const opcionesTipo = tiposPregunta
    .map(
      (opcion) => `
        <option value="${escapar(opcion.valor)}" ${
          opcion.valor === tipo ? 'selected' : ''
        }>
          ${escapar(opcion.etiqueta)}
        </option>
      `,
    )
    .join('');

  item.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-2">
      <span class="badge text-bg-secondary">${escapar(id)}</span>
      <button
        type="button"
        class="btn btn-outline-danger btn-sm"
        data-eliminar-pregunta
        data-no-validar
      >
        Quitar
      </button>
    </div>
    <div class="mb-2">
      <label class="form-label">Tipo</label>
      <select class="form-select pregunta-tipo" required>
        ${opcionesTipo}
      </select>
    </div>
    <div class="mb-2">
      <label class="form-label">Enunciado</label>
      <textarea class="form-control pregunta-enunciado" rows="2" required>${escapar(
        datos.enunciado ?? '',
      )}</textarea>
    </div>
    <div class="mb-2 pregunta-opciones-contenedor">
      <label class="form-label">Opciones, una por línea</label>
      <textarea class="form-control pregunta-opciones" rows="3">${escapar(
        opciones.join('\n'),
      )}</textarea>
    </div>
    <div class="form-check">
      <input
        type="checkbox"
        class="form-check-input pregunta-obligatoria"
        ${datos.obligatoria === false ? '' : 'checked'}
      />
      <label class="form-check-label">Obligatoria</label>
    </div>
    <details class="mt-2">
      <summary class="form-label">Validaciones</summary>
      <div class="row g-2 mt-1">
        <div class="col-md-3">
          <label class="form-label">Valor mínimo</label>
          <input
            type="number"
            step="any"
            class="form-control pregunta-min"
            value="${validaciones.min ?? ''}"
          />
        </div>
        <div class="col-md-3">
          <label class="form-label">Valor máximo</label>
          <input
            type="number"
            step="any"
            class="form-control pregunta-max"
            value="${validaciones.max ?? ''}"
          />
        </div>
        <div class="col-md-3">
          <label class="form-label">Mínimo de opciones</label>
          <input
            type="number"
            min="0"
            step="1"
            class="form-control pregunta-min-seleccion"
            value="${validaciones.minSeleccion ?? ''}"
          />
        </div>
        <div class="col-md-3">
          <label class="form-label">Máximo de opciones</label>
          <input
            type="number"
            min="0"
            step="1"
            class="form-control pregunta-max-seleccion"
            value="${validaciones.maxSeleccion ?? ''}"
          />
        </div>
        <div class="col-md-6">
          <label class="form-label">Patrón de texto</label>
          <input
            type="text"
            class="form-control pregunta-patron"
            placeholder="Ejemplo: ^[0-9]+$"
            value="${escapar(validaciones.patron ?? '')}"
          />
        </div>
      </div>
    </details>
  `;

  contenedor.append(item);
  alternarOpciones(item);
}

function leerPreguntas(contenedor) {
  const items = [...contenedor.querySelectorAll('.pregunta-item')];

  if (items.length === 0) {
    throw new Error('Agrega al menos una pregunta.');
  }

  const ids = new Set();

  return items.map((item, indice) => {
    const id = item.dataset.id;
    const tipo = item.querySelector('.pregunta-tipo').value;
    const enunciado = item
      .querySelector('.pregunta-enunciado')
      .value.trim();
    const opciones = item
      .querySelector('.pregunta-opciones')
      .value.split('\n')
      .map((opcion) => opcion.trim())
      .filter(Boolean);

    if (ids.has(id)) {
      throw new Error('Las preguntas tienen identificadores repetidos.');
    }
    ids.add(id);

    if (enunciado.length < 3) {
      throw new Error('Cada pregunta requiere un enunciado de al menos 3 caracteres.');
    }

    if (
      (tipo === 'UNICA' || tipo === 'MULTIPLE') &&
      new Set(opciones).size < 2
    ) {
      throw new Error(
        'Las preguntas de selección requieren al menos dos opciones distintas.',
      );
    }

    const validaciones = {};
    const camposValidacion = [
      ['pregunta-min', 'min'],
      ['pregunta-max', 'max'],
      ['pregunta-min-seleccion', 'minSeleccion'],
      ['pregunta-max-seleccion', 'maxSeleccion'],
    ];

    for (const [clase, clave] of camposValidacion) {
      const campo = item.querySelector(`.${clase}`);
      const texto = campo?.value.trim() ?? '';

      if (!texto) {
        continue;
      }

      const numero = Number(texto);

      if (Number.isFinite(numero)) {
        validaciones[clave] = numero;
      }
    }

    const patron = item
      .querySelector('.pregunta-patron')
      ?.value.trim();

    if (patron) {
      validaciones.patron = patron;
    }

    if (
      validaciones.min !== undefined &&
      validaciones.max !== undefined &&
      validaciones.min > validaciones.max
    ) {
      throw new Error('El valor mínimo no puede superar el máximo.');
    }

    if (
      validaciones.minSeleccion !== undefined &&
      validaciones.maxSeleccion !== undefined &&
      validaciones.minSeleccion > validaciones.maxSeleccion
    ) {
      throw new Error(
        'El mínimo de opciones no puede superar el máximo.',
      );
    }

    return {
      id,
      tipo,
      enunciado,
      opciones: tipo === 'DESCRIPCION' ? [] : [...new Set(opciones)],
      obligatoria: item.querySelector('.pregunta-obligatoria').checked,
      orden: indice + 1,
      validaciones:
        Object.keys(validaciones).length > 0
          ? validaciones
          : undefined,
    };
  });
}

function formatearFecha(valor) {
  if (!valor) {
    return '—';
  }

  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime())
    ? '—'
    : fecha.toLocaleDateString('es-CR');
}

function renderFormularios() {
  if (formularios.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-muted py-3">
          No hay formularios registrados.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = formularios
    .map((formulario) => {
      const id = idDe(formulario);
      const preguntas = Array.isArray(formulario.preguntas)
        ? formulario.preguntas.length
        : 0;
      const version = formulario.version ?? 1;
      const actualizado = formatearFecha(
        formulario.actualizado_en ?? formulario.creado_en,
      );
      const plantilla = formulario.es_plantilla ? 'Sí' : 'No';

      return `
        <tr>
          <th scope="row">${escapar(formulario.codigo)}</th>
          <td>${escapar(formulario.nombre)}</td>
          <td>${preguntas}</td>
          <td>${version}</td>
          <td>${escapar(actualizado)}</td>
          <td>${plantilla}</td>
          <td>
            <button
              type="button"
              class="btn btn-outline-primary btn-sm me-1"
              data-accion="editar"
              data-id="${escapar(id)}"
            >
              Editar
            </button>
            <button
              type="button"
              class="btn btn-outline-danger btn-sm"
              data-accion="eliminar"
              data-id="${escapar(id)}"
            >
              Archivar
            </button>
          </td>
        </tr>
      `;
    })
    .join('');
}

function sugerirCopia() {
  const plantilla = plantillas.find(
    (item) => String(idDe(item)) === selectPlantilla.value,
  );

  if (!plantilla) {
    return;
  }

  document.getElementById('duplicar-codigo').value =
    `${plantilla.codigo}-COPIA`;
  document.getElementById('duplicar-nombre').value =
    `Copia de ${plantilla.nombre}`;
}

function renderPlantillas() {
  selectPlantilla.innerHTML = '';

  if (plantillas.length === 0) {
    const opcion = document.createElement('option');
    opcion.textContent = 'No hay plantillas disponibles';
    opcion.disabled = true;
    selectPlantilla.append(opcion);
    btnDuplicar.disabled = true;
    return;
  }

  btnDuplicar.disabled = false;

  for (const plantilla of plantillas) {
    const opcion = document.createElement('option');
    opcion.value = String(idDe(plantilla));
    opcion.textContent = `${plantilla.codigo} · ${plantilla.nombre}`;
    selectPlantilla.append(opcion);
  }

  sugerirCopia();
}

async function cargar() {
  const [listaFormularios, listaPlantillas] = await Promise.all([
    api.get('/formularios?activo=true'),
    api.get('/formularios/plantillas'),
  ]);

  formularios = Array.isArray(listaFormularios) ? listaFormularios : [];
  plantillas = Array.isArray(listaPlantillas) ? listaPlantillas : [];

  renderFormularios();
  renderPlantillas();
}

function abrirEdicion(formulario) {
  formEditar.dataset.id = idDe(formulario);
  document.getElementById('editar-codigo').value = formulario.codigo ?? '';
  document.getElementById('editar-nombre').value = formulario.nombre ?? '';
  document.getElementById('editar-version').value = formulario.version ?? 1;
  document.getElementById('editar-estado').value =
    formulario.estado ?? 'BORRADOR';

  editarPreguntas.innerHTML = '';
  for (const pregunta of formulario.preguntas ?? []) {
    agregarPregunta(editarPreguntas, pregunta);
  }

  if (editarPreguntas.children.length === 0) {
    agregarPregunta(editarPreguntas);
  }

  mostrar(mensajeEditar, '');
  bootstrap.Modal.getOrCreateInstance(modalEditar).show();
}

function abrirEliminar(formulario) {
  formularioEliminar = idDe(formulario);
  textoEliminar.textContent = `${formulario.codigo} · ${formulario.nombre}`;
  bootstrap.Modal.getOrCreateInstance(modalEliminar).show();
}

async function crearFormulario(evento) {
  evento.preventDefault();

  if (!creadoPor) {
    mostrar(mensajeCrear, 'Inicia sesión para crear formularios.', 'warning');
    return;
  }

  const codigo = document.getElementById('crear-codigo').value.trim();
  const nombre = document.getElementById('crear-nombre').value.trim();

  try {
    const preguntas = leerPreguntas(crearPreguntas);
    const payload = {
      codigo,
      nombre,
      estado: 'BORRADOR',
      preguntas,
      es_plantilla: document.getElementById('crear-es-plantilla').checked,
    };

    await api.post('/formularios', payload);
    bootstrap.Modal.getOrCreateInstance(
      document.getElementById('modal-crear'),
    ).hide();
    formCrear.reset();
    crearPreguntas.innerHTML = '';
    agregarPregunta(crearPreguntas, {
      enunciado: 'Identificación del centro educativo',
      tipo: 'DESCRIPCION',
      obligatoria: true,
    });
    await cargar();
    mostrar(mensajeFormularios, 'Formulario creado.', 'success');
  } catch (error) {
    mostrar(mensajeCrear, error.message, 'danger');
  }
}

async function duplicarFormulario(evento) {
  evento.preventDefault();

  if (!creadoPor) {
    mostrar(mensajeDuplicar, 'Inicia sesión para duplicar formularios.', 'warning');
    return;
  }

  const plantillaId = selectPlantilla.value;
  const codigo = document.getElementById('duplicar-codigo').value.trim();
  const nombre = document.getElementById('duplicar-nombre').value.trim();

  try {
    await api.post(`/formularios/${plantillaId}/duplicar`, {
      codigo,
      nombre,
      es_plantilla: document.getElementById('duplicar-es-plantilla').checked,
    });
    bootstrap.Modal.getOrCreateInstance(
      document.getElementById('modal-plantilla'),
    ).hide();
    formDuplicar.reset();
    await cargar();
    mostrar(mensajeFormularios, 'Formulario duplicado.', 'success');
  } catch (error) {
    mostrar(mensajeDuplicar, error.message, 'danger');
  }
}

async function editarFormulario(evento) {
  evento.preventDefault();

  const id = formEditar.dataset.id;
  const codigo = document.getElementById('editar-codigo').value.trim();
  const nombre = document.getElementById('editar-nombre').value.trim();
  const estado = document.getElementById('editar-estado').value;

  try {
    const preguntas = leerPreguntas(editarPreguntas);
    await api.patch(`/formularios/${id}`, {
      codigo,
      nombre,
      estado,
      preguntas,
    });
    bootstrap.Modal.getOrCreateInstance(modalEditar).hide();
    await cargar();
    mostrar(mensajeFormularios, 'Formulario actualizado.', 'success');
  } catch (error) {
    mostrar(mensajeEditar, error.message, 'danger');
  }
}

async function confirmarEliminar() {
  if (!formularioEliminar) {
    return;
  }

  btnEliminar.disabled = true;

  try {
    await api.delete(`/formularios/${formularioEliminar}`);
    bootstrap.Modal.getOrCreateInstance(modalEliminar).hide();
    await cargar();
    mostrar(mensajeFormularios, 'Formulario archivado.', 'success');
  } catch (error) {
    mostrar(mensajeFormularios, error.message, 'danger');
  } finally {
    btnEliminar.disabled = false;
  }
}

function configurarEventos() {
  btnAgregarPreguntaCrear.addEventListener('click', () => {
    agregarPregunta(crearPreguntas);
  });
  btnAgregarPreguntaEditar.addEventListener('click', () => {
    agregarPregunta(editarPreguntas);
  });

  for (const contenedor of [crearPreguntas, editarPreguntas]) {
    contenedor.addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-eliminar-pregunta]');

      if (boton) {
        boton.closest('.pregunta-item')?.remove();
      }
    });

    contenedor.addEventListener('change', (evento) => {
      if (evento.target.classList.contains('pregunta-tipo')) {
        alternarOpciones(evento.target.closest('.pregunta-item'));
      }
    });
  }

  formCrear.addEventListener('submit', crearFormulario);
  formDuplicar.addEventListener('submit', duplicarFormulario);
  formEditar.addEventListener('submit', editarFormulario);
  btnEliminar.addEventListener('click', confirmarEliminar);
  selectPlantilla.addEventListener('change', sugerirCopia);

  tbody.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button[data-accion]');

    if (!boton) {
      return;
    }

    const formulario = formularios.find(
      (item) => String(idDe(item)) === boton.dataset.id,
    );

    if (!formulario) {
      return;
    }

    if (boton.dataset.accion === 'editar') {
      abrirEdicion(formulario);
    }

    if (boton.dataset.accion === 'eliminar') {
      abrirEliminar(formulario);
    }
  });
}

async function iniciar() {
  await cargarTiposPregunta();
  configurarEventos();
  agregarPregunta(crearPreguntas, {
    enunciado: 'Identificación del centro educativo',
    tipo: 'DESCRIPCION',
    obligatoria: true,
  });

  if (!creadoPor) {
    btnAbrirCrear.disabled = true;
    btnAbrirPlantilla.disabled = true;
    mostrar(
      mensajeFormularios,
      'Inicia sesión para crear o duplicar formularios.',
      'warning',
    );
  }

  try {
    await cargar();
  } catch (error) {
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center text-muted py-3">
            ${escapar(error.message)}
          </td>
        </tr>
      `;
    }

    mostrar(mensajeFormularios, error.message, 'danger');
  }
}

if (usuario) {
  iniciar();
}
