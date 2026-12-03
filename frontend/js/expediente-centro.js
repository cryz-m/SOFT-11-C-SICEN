const API_CENSOS = apiUrl('/encargado/censos');
const API_CENTRO = apiUrl('/centros');

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const tbody = document.getElementById('tabla-censos-encargado');
const nombreCentro = document.getElementById('centro-nombre');
const codigoCentro = document.getElementById('centro-codigo');
const ofertaCentro = document.getElementById('centro-oferta');
const regionCentro = document.getElementById('centro-region');
const encargadoCentro = document.getElementById('centro-encargado');

function escapar(valor) {
  return String(valor ?? '').replace(
    /[&<>"']/g,
    (caracter) => REEMPLAZOS_HTML[caracter],
  );
}

function usuarioDeSesion() {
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

async function obtenerJson(url) {
  const respuesta = await apiFetch(url);

  if (!respuesta.ok) {
    throw new Error('No se pudieron cargar los censos');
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

function renderCensos(censos) {
  if (censos.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted py-3">
          No hay censos habilitados para la oferta del centro.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = censos
    .map((censo) => {
      const id = censo.id ?? censo._id;
      const estado = String(censo.estado ?? '').toUpperCase();
      const badge = badgeEstado(estado);
      const formularios = Array.isArray(censo.formulario_ids)
        ? censo.formulario_ids.length
        : censo.formulario
          ? 1
          : 0;

      return `
        <tr>
          <th scope="row">${escapar(censo.codigo)}</th>
          <td>${escapar(censo.nombre)}</td>
          <td>${formatearFecha(censo.fecha_cierre ?? censo.cierre)}</td>
          <td>
            <span class="badge estado-badge ${badge.clase}">
              <i class="bi ${badge.icono}" aria-hidden="true"></i>
              ${escapar(estado)}
            </span>
          </td>
          <td>${formularios}</td>
          <td>
            <a
              class="btn btn-outline-primary btn-sm"
              href="detalle-censo.html?id=${encodeURIComponent(id)}"
              aria-label="Abrir ${escapar(censo.codigo)}"
            >
              Abrir
            </a>
          </td>
        </tr>
      `;
    })
    .join('');
}

async function cargar() {
  const usuario = usuarioDeSesion();

  if (!usuario) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted py-3">
          Inicia sesión para ver el expediente.
        </td>
      </tr>
    `;
    return;
  }

  encargadoCentro.textContent = usuario.nombre ?? '—';

  try {
    const tareas = [obtenerJson(API_CENSOS)];

    if (usuario.centro_id) {
      tareas.push(
        obtenerJson(
          `${API_CENTRO}/${encodeURIComponent(usuario.centro_id)}`,
        ).catch(() => null),
      );
    }

    const [censos, centro] = await Promise.all(tareas);

    if (centro) {
      nombreCentro.textContent = centro.nombre ?? '—';
      codigoCentro.textContent = centro.codigo ?? '—';
      ofertaCentro.textContent = Array.isArray(centro.ofertas)
        ? centro.ofertas.join(', ')
        : '—';
      regionCentro.textContent = centro.circuito ?? '—';
    } else {
      nombreCentro.textContent = 'No se pudo cargar el centro';
      codigoCentro.textContent = '—';
      ofertaCentro.textContent = '—';
      regionCentro.textContent = '—';
    }

    if (!Array.isArray(censos)) {
      throw new Error('Respuesta inválida del servidor');
    }

    renderCensos(censos);
  } catch (error) {
    nombreCentro.textContent = 'No se pudo cargar el centro';
    codigoCentro.textContent = '—';
    ofertaCentro.textContent = '—';
    regionCentro.textContent = '—';
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted py-3">
          ${escapar(error.message)}
        </td>
      </tr>
    `;
  }
}

cargar();
