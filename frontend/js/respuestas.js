const API_RESPUESTAS = apiUrl('/colaborador/formularios-remitidos');

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const tbody = document.querySelector('table tbody');
const mensaje = document.getElementById('mensaje-remitidos');
const textoDevolver = document.getElementById('texto-devolver');
const observacion = document.getElementById('observacion');
const errorDevolver = document.getElementById('error-devolver');
const btnConfirmarDevolver = document.getElementById('btn-confirmar-devolver');
const detalleRemitido = document.getElementById('detalle-remitido');
const selectObservacionPregunta = document.getElementById(
  'observacion-pregunta',
);

let respuestaDevolver = null;
let detalleActual = null;

function escapar(valor) {
  return String(valor ?? '').replace(
    /[&<>"']/g,
    (caracter) => REEMPLAZOS_HTML[caracter],
  );
}

function mostrar(texto, tipo = 'info') {
  if (!mensaje) {
    return;
  }

  mensaje.textContent = texto;
  mensaje.className = `alert alert-${tipo} mt-3`;
  mensaje.classList.toggle('d-none', !texto);
}

function formatearFecha(valor) {
  const partes = String(valor ?? '').slice(0, 10).split('-');

  return partes.length === 3
    ? `${partes[2]}/${partes[1]}/${partes[0]}`
    : '—';
}

function claseEstado(estado) {
  if (estado === 'ACEPTADO') return 'estado-aceptado';
  if (estado === 'SUBSANAR') return 'estado-subsanar';
  if (estado === 'FINALIZADO') return 'estado-finalizado';
  if (estado === 'EN_REVISION') return 'estado-revision';
  return 'estado-borrador';
}

function acciones(id, estado) {
  const identificador = escapar(id);
  const detalle = `
    <button
      type="button"
      class="btn btn-sm btn-outline-secondary"
      data-accion="detalle"
      data-id="${identificador}"
    >
      Ver detalle
    </button>
  `;

  if (estado !== 'EN_REVISION') {
    return detalle;
  }

  return `
    <div class="d-flex flex-wrap gap-1">
      ${detalle}
      <button
        type="button"
        class="btn btn-sm btn-outline-success"
        data-accion="aceptar"
        data-id="${identificador}"
      >
        Aceptar
      </button>
      <button
        type="button"
        class="btn btn-sm btn-outline-warning"
        data-accion="devolver"
        data-id="${identificador}"
      >
        Subsanar
      </button>
    </div>
  `;
}

function render(lista) {
  if (!tbody) {
    return;
  }

  if (lista.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted py-3">
          No hay formularios remitidos registrados.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = lista
    .map((item) => {
      const id = item._id ?? item.id;
      const estado = String(item.estado ?? '').toUpperCase();
      const codigo = item.codigo ?? item.codigoPresupuestario ?? '';
      const formulario =
        item.formulario_snapshot?.nombre ?? item.formulario ?? '';
      const censo = item.codigoCenso ?? item.censo ?? '';
      const centro =
        item.centro_snapshot?.nombre ?? item.centroEducativo ?? '';
      const fecha = formatearFecha(item.enviado_en ?? item.fechaEnvio);

      return `
        <tr>
          <th scope="row">${escapar(codigo)}</th>
          <td>${escapar(formulario)}</td>
          <td>${escapar(censo)}</td>
          <td>${escapar(centro)}</td>
          <td>${escapar(fecha)}</td>
          <td>
            <span class="badge estado-badge ${claseEstado(estado)}">
              ${escapar(estado)}
            </span>
            <div class="mt-2">${acciones(id, estado)}</div>
          </td>
        </tr>
      `;
    })
    .join('');
}

async function obtenerJson(url) {
  const respuesta = await apiFetch(url);
  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(datos?.message ?? 'No se pudo cargar el formulario');
  }

  return datos;
}

function formatearValor(valor) {
  if (Array.isArray(valor)) {
    return valor.length ? valor.join(', ') : '—';
  }

  const texto = String(valor ?? '').trim();
  return texto || '—';
}

function renderDetalle(respuesta) {
  const preguntas = Array.isArray(respuesta.preguntas)
    ? respuesta.preguntas
    : [];
  const datos = respuesta.datos ?? {};
  const observaciones = Array.isArray(respuesta.observaciones)
    ? respuesta.observaciones
    : [];
  const observadas = new Map(
    observaciones
      .filter((item) => item.pregunta_id && item.pregunta_id !== 'general')
      .map((item) => [String(item.pregunta_id), item.mensaje]),
  );
  const generales = observaciones
    .filter((item) => !item.pregunta_id || item.pregunta_id === 'general')
    .map((item) => item.mensaje)
    .filter(Boolean);

  const filas = preguntas
    .map((pregunta) => {
      const observacion = observadas.get(String(pregunta.id));

      return `
        <tr>
          <th scope="row">${escapar(pregunta.enunciado)}</th>
          <td>${escapar(formatearValor(datos[pregunta.id]))}</td>
          <td>
            ${
              observacion
                ? `<span class="text-warning">${escapar(observacion)}</span>`
                : '<span class="text-muted">—</span>'
            }
          </td>
        </tr>
      `;
    })
    .join('');

  detalleRemitido.innerHTML = `
    <div class="row g-3 mb-3">
      <div class="col-md-3">
        <p class="panel-apoyo mb-1">Código</p>
        <p class="mb-0">${escapar(respuesta.codigo ?? '—')}</p>
      </div>
      <div class="col-md-3">
        <p class="panel-apoyo mb-1">Formulario</p>
        <p class="mb-0">${escapar(respuesta.formulario ?? '—')}</p>
      </div>
      <div class="col-md-3">
        <p class="panel-apoyo mb-1">Centro</p>
        <p class="mb-0">${escapar(respuesta.centroEducativo ?? '—')}</p>
      </div>
      <div class="col-md-3">
        <p class="panel-apoyo mb-1">Estado</p>
        <p class="mb-0">${escapar(respuesta.estado ?? '—')}</p>
      </div>
    </div>
    ${
      generales.length
        ? `<div class="alert alert-warning" role="status">${generales
            .map((texto) => escapar(texto))
            .join('<br>')}</div>`
        : ''
    }
    <div class="table-responsive">
      <table class="table table-sm align-middle">
        <thead>
          <tr>
            <th scope="col">Pregunta</th>
            <th scope="col">Respuesta</th>
            <th scope="col">Observación</th>
          </tr>
        </thead>
        <tbody>
          ${
            filas ||
            '<tr><td colspan="3" class="text-center text-muted py-3">El formulario no tiene preguntas configuradas.</td></tr>'
          }
        </tbody>
      </table>
    </div>
  `;
}

async function abrirDetalle(id) {
  try {
    const respuesta = await obtenerJson(
      `${API_RESPUESTAS}/${encodeURIComponent(id)}`,
    );
    detalleActual = respuesta;
    renderDetalle(respuesta);
    bootstrap.Modal.getOrCreateInstance(
      document.getElementById('modal-detalle-remitido'),
    ).show();
  } catch (error) {
    mostrar(error.message, 'danger');
  }
}

async function cargarRespuestas() {
  mostrar('');

  try {
    const respuesta = await apiFetch(API_RESPUESTAS);
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(datos?.message ?? 'No se pudieron cargar los formularios');
    }

    if (!Array.isArray(datos)) {
      throw new Error('Respuesta inválida del servidor');
    }

    render(datos);
  } catch (error) {
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center text-muted py-3">
            ${escapar(error.message)}
          </td>
        </tr>
      `;
    }

    mostrar(error.message, 'danger');
  }
}

async function revisarRespuesta(
  id,
  accion,
  textoObservacion = '',
  preguntaId = 'general',
) {
  const opciones = { method: 'POST' };

  if (accion === 'devolver') {
    opciones.headers = { 'Content-Type': 'application/json' };
    opciones.body = JSON.stringify({
      observacion: textoObservacion,
      pregunta_id: preguntaId,
    });
  }

  try {
    const respuesta = await apiFetch(
      `${API_RESPUESTAS}/${encodeURIComponent(id)}/${accion}`,
      opciones,
    );
    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
      throw new Error(datos?.message ?? 'No se pudo actualizar el formulario');
    }

    await cargarRespuestas();
    mostrar(
      accion === 'aceptar'
        ? 'Formulario aceptado.'
        : 'Formulario devuelto con observaciones.',
      'success',
    );

    return true;
  } catch (error) {
    mostrar(error.message, 'danger');
    return false;
  }
}

async function abrirDevolucion(id, codigo) {
  respuestaDevolver = id;
  textoDevolver.textContent = `Devolviendo ${codigo || 'el formulario seleccionado'}.`;

  if (observacion) {
    observacion.value = '';
  }

  if (errorDevolver) {
    errorDevolver.textContent = '';
    errorDevolver.classList.add('d-none');
  }

  if (selectObservacionPregunta) {
    selectObservacionPregunta.innerHTML =
      '<option value="general">Observación general</option>';

    try {
      const detalle =
        detalleActual?.id === id
          ? detalleActual
          : await obtenerJson(
              `${API_RESPUESTAS}/${encodeURIComponent(id)}`,
            );

      for (const pregunta of detalle.preguntas ?? []) {
        const opcion = document.createElement('option');
        opcion.value = String(pregunta.id);
        opcion.textContent = pregunta.enunciado;
        selectObservacionPregunta.append(opcion);
      }
    } catch {
      // Si falla el detalle, se mantiene la observación general.
    }
  }

  bootstrap.Modal.getOrCreateInstance(
    document.getElementById('modal-devolver'),
  ).show();
}

async function confirmarDevolucion() {
  if (!respuestaDevolver) {
    return;
  }

  const texto = observacion?.value.trim() ?? '';

  if (!texto) {
    if (errorDevolver) {
      errorDevolver.textContent = 'Escribe una observación para el Encargado.';
      errorDevolver.classList.remove('d-none');
    }

    observacion?.focus();
    return;
  }

  btnConfirmarDevolver.disabled = true;

  const actualizado = await revisarRespuesta(
    respuestaDevolver,
    'devolver',
    texto,
    selectObservacionPregunta?.value || 'general',
  );

  btnConfirmarDevolver.disabled = false;

  if (actualizado) {
    bootstrap.Modal.getOrCreateInstance(
      document.getElementById('modal-devolver'),
    ).hide();
    respuestaDevolver = null;
  }
}

tbody?.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button[data-accion]');

  if (!boton) {
    return;
  }

  const id = boton.dataset.id;
  const accion = boton.dataset.accion;
  const fila = boton.closest('tr');
  const codigo = fila?.querySelector('th')?.textContent ?? '';

  if (accion === 'aceptar') {
    if (
      window.confirm(
        `¿Aceptar el formulario ${codigo || 'seleccionado'}?`,
      )
    ) {
      revisarRespuesta(id, 'aceptar');
    }
  }

  if (accion === 'devolver') {
    abrirDevolucion(id, codigo);
  }

  if (accion === 'detalle') {
    abrirDetalle(id);
  }
});

btnConfirmarDevolver?.addEventListener('click', confirmarDevolucion);

document.addEventListener('DOMContentLoaded', () => {
  cargarRespuestas();
});
