const API_URL = apiUrl('/censos');
const API_OFERTAS = apiUrl('/ofertas-educativas');
const API_FORMULARIOS = apiUrl('/formularios?activo=true');

let censosCargados = [];
let censoEditando = null;
let catalogosListos = false;

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapar(valor) {
  return String(valor ?? '').replace(
    /[&<>"']/g,
    (caracter) => REEMPLAZOS_HTML[caracter],
  );
}

function mostrar(texto, tipo = 'info') {
  const mensaje = document.getElementById('mensaje-censos');
  if (!mensaje) return;

  mensaje.textContent = texto;
  mensaje.className = `alert alert-${tipo} mt-3`;
  mensaje.classList.toggle('d-none', !texto);
}

function sesionActual() {
  const datos = sessionStorage.getItem('sicen_usuario');

  if (!datos) {
    return null;
  }

  try {
    return JSON.parse(datos);
  } catch {
    return null;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const sesion = sesionActual();

  if (
    !sesion ||
    !sessionStorage.getItem('sicen_token') ||
    sesion.rol !== 'ADMINISTRADOR_GENERAL'
  ) {
    window.location.replace('../login.html');
    return;
  }

  cargarCensos();
  cargarCatalogos();
  configurarEventos();
});

async function cargarCensos() {
  try {
    const respuesta = await apiFetch(API_URL);
    const censos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(censos?.message ?? 'No se pudieron cargar los censos');
    }

    if (!Array.isArray(censos)) {
      throw new Error('Respuesta inválida del servidor');
    }

    const tbody = document.querySelector('table tbody');
    const selectEstado = document.getElementById('censo-estado');

    censosCargados = censos;
    tbody.innerHTML = '';
    selectEstado.innerHTML = '';

    if (censos.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center text-muted py-3">
            No hay censos registrados.
          </td>
        </tr>
      `;
      return;
    }

    censos.forEach((censo) => {
      const id = censo._id ?? censo.id;
      const estado = String(censo.estado ?? '').toUpperCase();
      const oferta = Array.isArray(censo.ofertas)
        ? censo.ofertas.join(', ')
        : (censo.oferta ?? '');
      const apertura = String(
        censo.fecha_apertura ?? censo.apertura ?? '',
      ).slice(0, 10);
      const cierre = String(
        censo.fecha_cierre ?? censo.cierre ?? '',
      ).slice(0, 10);

      let claseBadge = 'estado-aceptado';
      let icono = 'bi-unlock';
      if (estado === 'PAUSADO') {
        claseBadge = 'estado-pendiente';
        icono = 'bi-pause-circle';
      } else if (estado === 'CERRADO') {
        claseBadge = 'estado-finalizado';
        icono = 'bi-lock';
      }

      tbody.innerHTML += `
        <tr>
          <th scope="row">${escapar(censo.codigo)}</th>
          <td>${escapar(censo.nombre)}</td>
          <td>${escapar(oferta)}</td>
          <td>${escapar(apertura)}</td>
          <td>${escapar(cierre)}</td>
          <td>
            <span class="badge estado-badge ${claseBadge}">
              <i class="bi ${icono}" aria-hidden="true"></i> ${escapar(estado)}
            </span>
          </td>
          <td>
            <button
              type="button"
              class="btn btn-sm btn-outline-primary"
              data-editar="${escapar(id)}"
            >
              Editar
            </button>
          </td>
        </tr>
      `;

      selectEstado.innerHTML += `
        <option value="${escapar(id)}">${escapar(censo.codigo)} · ${escapar(censo.nombre)} (${escapar(estado)})</option>
      `;
    });
  } catch (error) {
    censosCargados = [];
    const tbody = document.querySelector('table tbody');

    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center text-muted py-3">
            ${escapar(error.message)}
          </td>
        </tr>
      `;
    }

    const selectEstado = document.getElementById('censo-estado');
    if (selectEstado) {
      selectEstado.innerHTML =
        '<option disabled selected>No se pudieron cargar los censos</option>';
    }

    mostrar(error.message, 'danger');
  }
}

async function cargarCatalogos() {
  try {
    const [respuestaOfertas, respuestaFormularios] = await Promise.all([
      apiFetch(API_OFERTAS),
      apiFetch(API_FORMULARIOS),
    ]);
    const ofertas = await respuestaOfertas.json();
    const formularios = await respuestaFormularios.json();

    if (!respuestaOfertas.ok) {
      throw new Error(ofertas?.message ?? 'No se pudieron cargar las ofertas');
    }

    if (!respuestaFormularios.ok) {
      throw new Error(
        formularios?.message ?? 'No se pudieron cargar los formularios',
      );
    }

    llenarOpciones(
      document.getElementById('censo-oferta'),
      (Array.isArray(ofertas) ? ofertas : []).map((oferta) => ({
        valor: oferta,
        texto: oferta,
      })),
      'No hay ofertas registradas',
    );

    llenarOpciones(
      document.getElementById('censo-formulario'),
      (Array.isArray(formularios) ? formularios : []).map((formulario) => ({
        valor: formulario._id ?? formulario.id,
        texto: `${formulario.codigo} · ${formulario.nombre}`,
      })),
      'No hay formularios disponibles',
    );

    catalogosListos = true;
    actualizarResumenCenso();
  } catch (error) {
    llenarOpciones(
      document.getElementById('censo-oferta'),
      [],
      'No se pudieron cargar las ofertas',
    );
    llenarOpciones(
      document.getElementById('censo-formulario'),
      [],
      'No se pudieron cargar los formularios',
    );
    mostrar(error.message, 'danger');
  }
}

function llenarOpciones(select, opciones, vacio) {
  select.innerHTML = '';

  if (opciones.length === 0) {
    const opcion = document.createElement('option');
    opcion.textContent = vacio;
    opcion.disabled = true;
    select.append(opcion);
    return;
  }

  for (const item of opciones) {
    const opcion = document.createElement('option');
    opcion.value = String(item.valor);
    opcion.textContent = item.texto;
    select.append(opcion);
  }
}

function seleccionados(id) {
  return Array.from(document.getElementById(id).selectedOptions)
    .map((opcion) => opcion.value)
    .filter(Boolean);
}

function formatearFechaCorta(valor) {
  const partes = String(valor ?? '').slice(0, 10).split('-');
  return partes.length === 3
    ? `${partes[2]}/${partes[1]}/${partes[0]}`
    : '—';
}

function actualizarResumenCenso() {
  const nombre = document.getElementById('censo-nombre').value.trim();
  const ofertas = seleccionados('censo-oferta');
  const formularios = Array.from(
    document.getElementById('censo-formulario').selectedOptions,
  )
    .map((opcion) => opcion.textContent.trim())
    .filter(Boolean);

  document.getElementById('resumen-nombre').textContent = nombre || '—';
  document.getElementById('resumen-ofertas').textContent =
    ofertas.join(', ') || '—';
  document.getElementById('resumen-formularios').textContent =
    formularios.join(', ') || '—';
  document.getElementById('resumen-apertura').textContent =
    formatearFechaCorta(document.getElementById('censo-apertura').value);
  document.getElementById('resumen-cierre').textContent =
    formatearFechaCorta(document.getElementById('censo-cierre').value);
}

function seleccionarValores(id, valores) {
  const select = document.getElementById(id);
  const buscados = new Set((valores ?? []).map(String));

  for (const opcion of select.options) {
    opcion.selected = buscados.has(String(opcion.value));
  }
}

function limpiarFormularioCenso() {
  document.getElementById('censo-nombre').value = '';
  document.getElementById('censo-apertura').value = '';
  document.getElementById('censo-cierre').value = '';
  document.getElementById('censo-oferta').selectedIndex = -1;
  document.getElementById('censo-formulario').selectedIndex = -1;
}

function prepararNuevoCenso() {
  censoEditando = null;
  limpiarFormularioCenso();
  document.getElementById('titulo-guardar-censo').textContent =
    'Guardar configuración del censo';
  document.getElementById('btn-guardar-censo').textContent =
    'Guardar configuración';
  actualizarResumenCenso();
}

async function editarCenso(id) {
  const censo = censosCargados.find(
    (item) => String(item._id ?? item.id) === String(id),
  );

  if (!censo) {
    return;
  }

  if (!catalogosListos) {
    await cargarCatalogos();
  }

  censoEditando = String(id);
  document.getElementById('censo-nombre').value = censo.nombre ?? '';
  seleccionarValores('censo-oferta', censo.ofertas ?? []);
  seleccionarValores(
    'censo-formulario',
    (censo.formulario_ids ?? []).map(String),
  );
  document.getElementById('censo-apertura').value = String(
    censo.fecha_apertura ?? '',
  ).slice(0, 10);
  document.getElementById('censo-cierre').value = String(
    censo.fecha_cierre ?? '',
  ).slice(0, 10);
  document.getElementById('titulo-guardar-censo').textContent =
    'Editar censo';
  document.getElementById('btn-guardar-censo').textContent =
    'Actualizar censo';
  actualizarResumenCenso();

  bootstrap.Modal.getOrCreateInstance(
    document.getElementById('modal-guardar-censo'),
  ).show();
}

async function guardarCenso() {
  const nombre = document.getElementById('censo-nombre').value.trim();
  const ofertas = seleccionados('censo-oferta');
  const formulario_ids = seleccionados('censo-formulario');
  const fecha_apertura = document.getElementById('censo-apertura').value;
  const fecha_cierre = document.getElementById('censo-cierre').value;

  if (
    !nombre ||
    ofertas.length === 0 ||
    formulario_ids.length === 0 ||
    !fecha_apertura ||
    !fecha_cierre
  ) {
    mostrar(
      'Complete el nombre, las ofertas, los formularios y las fechas.',
      'warning',
    );
    return;
  }

  try {
    const editando = Boolean(censoEditando);
    const respuesta = await apiFetch(
      editando ? `${API_URL}/${censoEditando}` : API_URL,
      {
        method: editando ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre,
          ofertas,
          formulario_ids,
          fecha_apertura,
          fecha_cierre,
        }),
      },
    );
    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
      throw new Error(
        datos?.message ??
          (editando
            ? 'No se pudo actualizar el censo'
            : 'No se pudo crear el censo'),
      );
    }

    cerrarModal('modal-guardar-censo');
    censoEditando = null;
    limpiarFormularioCenso();
    await cargarCensos();
    mostrar(
      editando ? 'Censo actualizado.' : 'Censo creado.',
      'success',
    );
  } catch (error) {
    mostrar(error.message, 'danger');
  }
}

function configurarEventos() {
  const btnConfirmarGuardar = document.querySelector(
    '#modal-guardar-censo .btn-primary',
  );
  btnConfirmarGuardar.addEventListener('click', guardarCenso);

  document
    .getElementById('btn-nuevo-censo')
    .addEventListener('click', prepararNuevoCenso);

  document
    .querySelector('table tbody')
    .addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-editar]');

      if (boton) {
        editarCenso(boton.dataset.editar);
      }
    });

  for (const id of [
    'censo-nombre',
    'censo-oferta',
    'censo-formulario',
    'censo-apertura',
    'censo-cierre',
  ]) {
    document
      .getElementById(id)
      .addEventListener('input', actualizarResumenCenso);
    document
      .getElementById(id)
      .addEventListener('change', actualizarResumenCenso);
  }

  document
    .getElementById('modal-guardar-censo')
    .addEventListener('show.bs.modal', actualizarResumenCenso);

  document
    .querySelector('#modal-abrir-censo .btn-primary')
    .addEventListener('click', () =>
      actualizarEstado('ABIERTO', 'modal-abrir-censo'),
    );
  document
    .querySelector('#modal-pausar-censo .btn-primary')
    .addEventListener('click', () =>
      actualizarEstado('PAUSADO', 'modal-pausar-censo'),
    );
  document
    .querySelector('#modal-cerrar-censo .btn-danger')
    .addEventListener('click', () =>
      actualizarEstado('CERRADO', 'modal-cerrar-censo'),
    );
}

async function actualizarEstado(nuevoEstado, idModal) {
  const idCenso = document.getElementById('censo-estado').value;
  const accion = {
    ABIERTO: 'abrir',
    PAUSADO: 'pausar',
    CERRADO: 'cerrar',
  }[nuevoEstado];

  if (!accion || !idCenso) {
    return;
  }

  try {
    const respuesta = await apiFetch(`${API_URL}/${idCenso}/${accion}`, {
      method: 'POST',
    });
    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
      throw new Error(datos?.message ?? 'No se pudo cambiar el estado');
    }

    cerrarModal(idModal);
    await cargarCensos();
    mostrar('Estado del censo actualizado.', 'success');
  } catch (error) {
    mostrar(error.message, 'danger');
  }
}

function cerrarModal(idModal) {
  const elementoModal = document.getElementById(idModal);
  const instancia = bootstrap.Modal.getInstance(elementoModal);
  if (instancia) instancia.hide();
}
