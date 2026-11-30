const API_CENSOS = '/api/v1/encargado/censos';
const API_RESPUESTAS = '/api/v1/colaborador/formularios-remitidos';
const API_VERSIONES = '/api/v1/encargado/respuestas';

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const parametros = new URLSearchParams(window.location.search);
const censoId = parametros.get('censo');

const titulo = document.getElementById('versiones-titulo');
const tbody = document.getElementById('tabla-versiones');
const detalle = document.getElementById('detalle-version');

let respuestaId = null;

function escapar(valor) {
  return String(valor ?? '').replace(
    /[&<>"']/g,
    (caracter) => REEMPLAZOS_HTML[caracter],
  );
}

async function obtenerJson(url) {
  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error('No se pudieron cargar las versiones');
  }

  return respuesta.json();
}

function formatearFecha(valor) {
  const partes = String(valor ?? '').slice(0, 10).split('-');

  return partes.length === 3
    ? `${partes[2]}/${partes[1]}/${partes[0]}`
    : '—';
}

function badgeEstado(estado) {
  if (estado === 'ACEPTADO') {
    return { clase: 'estado-aceptado', icono: 'bi-check-circle' };
  }

  if (estado === 'FINALIZADO') {
    return { clase: 'estado-finalizado', icono: 'bi-lock' };
  }

  if (estado === 'SUBSANAR') {
    return { clase: 'estado-subsanar', icono: 'bi-exclamation-triangle' };
  }

  if (estado === 'EN_REVISION') {
    return { clase: 'estado-revision', icono: 'bi-hourglass-split' };
  }

  return { clase: 'estado-borrador', icono: 'bi-pencil' };
}

function mensaje(texto) {
  tbody.innerHTML = `
    <tr>
      <td colspan="6" class="text-center text-muted py-3">${texto}</td>
    </tr>
  `;
}

function renderVersiones(versiones) {
  if (versiones.length === 0) {
    mensaje('No hay versiones registradas.');
    return;
  }

  tbody.innerHTML = versiones
    .map((version) => {
      const estado = String(version.estado ?? '').toUpperCase();
      const badge = badgeEstado(estado);

      return `
        <tr>
          <th scope="row">v${version.numero}</th>
          <td>${formatearFecha(version.fecha)}</td>
          <td>
            <span class="badge estado-badge ${badge.clase}">
              <i class="bi ${badge.icono}" aria-hidden="true"></i>
              ${escapar(estado)}
            </span>
          </td>
          <td>—</td>
          <td>${escapar(version.observacion || '—')}</td>
          <td>
            <button
              type="button"
              class="btn btn-outline-secondary btn-sm"
              data-numero="${version.numero}"
            >
              Ver versión
            </button>
          </td>
        </tr>
      `;
    })
    .join('');
}

async function verVersion(numero) {
  if (!respuestaId) {
    return;
  }

  try {
    const version = await obtenerJson(
      `${API_VERSIONES}/${respuestaId}/versiones/${numero}`,
    );

    detalle.textContent = `Versión v${version.numero}: ${version.estado} · ${formatearFecha(
      version.fecha,
    )} · ${version.observacion || 'Sin comentario'}`;
    detalle.classList.remove('d-none');
  } catch (error) {
    detalle.textContent = error.message;
    detalle.classList.remove('d-none');
  }
}

async function cargar() {
  if (!censoId) {
    mensaje('Selecciona un censo desde el expediente.');
    return;
  }

  try {
    const censo = await obtenerJson(
      `${API_CENSOS}/${encodeURIComponent(censoId)}`,
    );
    const respuestas = await obtenerJson(API_RESPUESTAS);
    const respuesta = respuestas.find(
      (item) => item.codigoCenso === censo.codigo,
    );

    if (!respuesta) {
      mensaje('No hay un formulario asociado a este censo.');
      return;
    }

    respuestaId = respuesta.id ?? respuesta._id;
    titulo.textContent = `${censo.nombre} · ${
      respuesta.codigoPresupuestario ?? respuestaId
    }`;

    const versiones = await obtenerJson(
      `${API_VERSIONES}/${respuestaId}/versiones`,
    );

    if (!Array.isArray(versiones)) {
      throw new Error('Respuesta inválida del servidor');
    }

    renderVersiones(versiones);
  } catch (error) {
    mensaje(escapar(error.message));
  }
}

tbody.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button[data-numero]');

  if (boton) {
    verVersion(Number(boton.dataset.numero));
  }
});

cargar();
