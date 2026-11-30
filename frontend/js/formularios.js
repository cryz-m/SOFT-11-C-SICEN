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
let formularioEliminar = null;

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
  const enunciado = document.getElementById('crear-pregunta').value.trim();

  const payload = {
    codigo,
    nombre,
    version: 1,
    estado: 'BORRADOR',
    preguntas: [
      {
        id: 'p1',
        tipo: 'DESCRIPCION',
        enunciado,
        opciones: [],
        obligatoria: true,
        orden: 1,
      },
    ],
    es_plantilla: document.getElementById('crear-es-plantilla').checked,
    creado_por: creadoPor,
  };

  try {
    await api.post('/formularios', payload);
    bootstrap.Modal.getOrCreateInstance(
      document.getElementById('modal-crear'),
    ).hide();
    formCrear.reset();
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
      creado_por: creadoPor,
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
  const version = Number(document.getElementById('editar-version').value);
  const estado = document.getElementById('editar-estado').value;

  try {
    await api.patch(`/formularios/${id}`, {
      codigo,
      nombre,
      version,
      estado,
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
  configurarEventos();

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
    mostrar(mensajeFormularios, error.message, 'danger');
  }
}

if (usuario) {
  iniciar();
}
