const API_CENSO = apiUrl('/encargado/censos');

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
  const respuesta = await apiFetch(url);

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

function badgeCenso(estado) {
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

function badgeFormulario(estado) {
  if (estado === 'PUBLICADO') {
    return { clase: 'estado-aceptado', icono: 'bi-check-circle' };
  }
  if (estado === 'ARCHIVADO') {
    return { clase: 'estado-finalizado', icono: 'bi-lock' };
  }
  return { clase: 'estado-borrador', icono: 'bi-pencil' };
}

function mensaje(texto) {
  tbody.innerHTML = `
    <tr>
      <td colspan="5" class="text-center text-muted py-3">
        ${escapar(texto)}
      </td>
    </tr>
  `;
}

function renderFormularios(censo) {
  const formularios = Array.isArray(censo.formularios)
    ? censo.formularios
    : [];
  const id = censo._id ?? censo.id;

  if (formularios.length === 0) {
    mensaje('Este censo no tiene formularios asociados.');
    return;
  }

  tbody.innerHTML = formularios
    .map((formulario) => {
      const estado = String(formulario.estado ?? '').toUpperCase();
      const badge = badgeFormulario(estado);

      return `
        <tr>
          <th scope="row">${escapar(formulario.codigo)}</th>
          <td>${escapar(formulario.nombre)}</td>
          <td>${escapar(formulario.version ?? 1)}</td>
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
    })
    .join('');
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
    const ofertas = Array.isArray(censo.ofertas)
      ? censo.ofertas.join(', ')
      : (censo.oferta ?? '—');

    titulo.textContent = `${censo.nombre ?? 'Censo'} · ${censo.codigo ?? ''}`;
    oferta.textContent = ofertas;
    fechas.textContent = `Apertura: ${formatearFecha(
      censo.fecha_apertura ?? censo.apertura,
    )} · Cierre: ${formatearFecha(
      censo.fecha_cierre ?? censo.cierre,
    )}`;

    const estado = String(censo.estado ?? '').toUpperCase();
    const badge = badgeCenso(estado);
    estadoElemento.className = `badge estado-badge ${badge.clase}`;
    estadoElemento.innerHTML = `<i class="bi ${badge.icono}" aria-hidden="true"></i> ${escapar(estado)}`;

    renderFormularios(censo);
  } catch (error) {
    titulo.textContent = 'Detalle del censo';
    oferta.textContent = '—';
    fechas.textContent = error.message;
    estadoElemento.className = 'badge estado-badge estado-borrador';
    estadoElemento.textContent = 'Sin censo';
    mensaje(error.message);
  }
}

cargar();
