const API_CENSO = '/api/v1/encargado/censos';

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const parametros = new URLSearchParams(window.location.search);
const censoId = parametros.get('id');

const titulo = document.getElementById('censo-titulo');
const oferta = document.getElementById('censo-oferta');
const fechas = document.getElementById('censo-fechas');
const estadoElemento = document.getElementById('censo-estado');
const tbody = document.getElementById('tabla-formularios-censo');

function escapar(valor) {
  return String(valor ?? '').replace(
    /[&<>"']/g,
    (caracter) => REEMPLAZOS_HTML[caracter],
  );
}

async function obtenerJson(url) {
  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error('No se pudo cargar el censo');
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
  if (estado === 'ABIERTO') {
    return { clase: 'estado-aceptado', icono: 'bi-unlock' };
  }

  if (estado === 'PAUSADO') {
    return { clase: 'estado-pendiente', icono: 'bi-pause-circle' };
  }

  if (estado === 'CERRADO') {
    return { clase: 'estado-finalizado', icono: 'bi-lock' };
  }

  return { clase: 'estado-borrador', icono: 'bi-pencil' };
}

function mensaje(texto) {
  tbody.innerHTML = `
    <tr>
      <td colspan="5" class="text-center text-muted py-3">${texto}</td>
    </tr>
  `;
}

function renderFormulario(censo) {
  const formulario = String(censo.formulario ?? '').trim();

  if (!formulario) {
    mensaje('Este censo no tiene formularios asociados.');
    return;
  }

  const partes = formulario.split('·');
  const codigo = partes[0]?.trim() || '—';
  const nombre = partes.slice(1).join('·').trim() || formulario;
  const estado = String(censo.estado ?? '').toUpperCase();
  const badge = badgeEstado(estado);
  const id = censo.id ?? censo._id;

  tbody.innerHTML = `
    <tr>
      <th scope="row">${escapar(codigo)}</th>
      <td>${escapar(nombre)}</td>
      <td>1</td>
      <td>
        <span class="badge estado-badge ${badge.clase}">
          <i class="bi ${badge.icono}" aria-hidden="true"></i>
          ${escapar(estado)}
        </span>
      </td>
      <td>
        <a
          class="btn btn-outline-secondary btn-sm"
          href="formulario-censal.html?censo=${encodeURIComponent(id)}"
        >
          Ver
        </a>
        <a
          class="btn btn-outline-secondary btn-sm"
          href="historial-versiones.html?censo=${encodeURIComponent(id)}"
        >
          Versiones
        </a>
      </td>
    </tr>
  `;
}

async function cargar() {
  if (!censoId) {
    titulo.textContent = 'Detalle del censo';
    oferta.textContent = '—';
    fechas.textContent = 'Selecciona un censo desde el expediente.';
    estadoElemento.className = 'badge estado-badge estado-borrador';
    estadoElemento.textContent = 'Sin censo';
    mensaje('Selecciona un censo desde el expediente.');
    return;
  }

  try {
    const censo = await obtenerJson(
      `${API_CENSO}/${encodeURIComponent(censoId)}`,
    );

    titulo.textContent = `${censo.nombre ?? 'Censo'} · ${censo.codigo ?? ''}`;
    oferta.textContent = censo.oferta ?? '—';
    fechas.textContent = `Apertura: ${formatearFecha(
      censo.apertura,
    )} · Cierre: ${formatearFecha(censo.cierre)}`;

    const estado = String(censo.estado ?? '').toUpperCase();
    const badge = badgeEstado(estado);
    estadoElemento.className = `badge estado-badge ${badge.clase}`;
    estadoElemento.innerHTML = `<i class="bi ${badge.icono}" aria-hidden="true"></i> ${escapar(estado)}`;

    renderFormulario(censo);
  } catch (error) {
    mensaje(escapar(error.message));
  }
}

cargar();
