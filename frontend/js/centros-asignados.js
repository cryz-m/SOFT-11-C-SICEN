const API_CENTROS = apiUrl('/colaborador/centros');
const API_SEGUIMIENTO = apiUrl('/reportes/seguimiento');

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const tbody = document.getElementById('tabla-centros');
const btnFiltrar = document.getElementById('btn-filtrar');
const selectEstado = document.getElementById('estado');
const inputBusqueda = document.getElementById('busqueda');
const circuitoAsignado = document.getElementById('circuito-asignado');

let filas = [];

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
    throw new Error('No se pudieron cargar los centros');
  }

  return respuesta.json();
}

function estadoDe(seguimiento, total) {
  if (!seguimiento || total === 0) {
    return { texto: 'Sin formularios', clase: 'estado-borrador', icono: 'bi-pencil' };
  }

  if (Number(seguimiento.enSubsanar) > 0) {
    return {
      texto: 'Subsanar',
      clase: 'estado-subsanar',
      icono: 'bi-exclamation-triangle',
    };
  }

  if (Number(seguimiento.pendientes) > 0) {
    return {
      texto: 'En revisión',
      clase: 'estado-revision',
      icono: 'bi-hourglass-split',
    };
  }

  return {
    texto: 'Aceptado',
    clase: 'estado-aceptado',
    icono: 'bi-check-circle',
  };
}

function render() {
  const textoBusqueda = inputBusqueda.value.trim().toLowerCase();
  const textoEstado = selectEstado.value.trim().toLowerCase();
  const visibles = filas.filter((fila) => {
    const coincideTexto =
      !textoBusqueda || fila.busqueda.includes(textoBusqueda);
    const coincideEstado =
      !textoEstado ||
      textoEstado.includes('todos') ||
      fila.estado.texto.toLowerCase().includes(textoEstado);

    return coincideTexto && coincideEstado;
  });

  if (visibles.length === 0) {
    const mensaje =
      filas.length === 0
        ? 'No tienes centros asignados.'
        : 'No hay centros con los filtros seleccionados.';

    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-muted py-3">${mensaje}</td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = visibles
    .map(
      (fila) => `
        <tr>
          <th scope="row">${escapar(fila.codigo)}</th>
          <td>
            ${escapar(fila.nombre)}
            ${
              fila.inactivo
                ? '<span class="badge text-bg-secondary ms-2">Inactivo</span>'
                : ''
            }
          </td>
          <td>${fila.total ?? '—'}</td>
          <td>${fila.pendientes ?? '—'}</td>
          <td>
            <span class="badge estado-badge ${fila.estado.clase}">
              <i class="bi ${fila.estado.icono}" aria-hidden="true"></i>
              ${fila.estado.texto}
            </span>
          </td>
        </tr>
      `,
    )
    .join('');
}

async function cargar() {
  const usuario = usuarioDeSesion();

  if (circuitoAsignado) {
    const circuitos = Array.isArray(usuario?.circuito_ids)
      ? usuario.circuito_ids
      : [];
    circuitoAsignado.textContent = circuitos.length
      ? circuitos.join(', ')
      : 'Sin circuitos asignados';
  }

  if (!usuario?._id) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-muted py-3">
          Inicia sesión para ver tus centros.
        </td>
      </tr>
    `;
    return;
  }

  try {
    const [centros, seguimiento] = await Promise.all([
      obtenerJson(
        API_CENTROS,
      ),
      obtenerJson(API_SEGUIMIENTO),
    ]);

    if (!Array.isArray(centros) || !Array.isArray(seguimiento)) {
      throw new Error('Respuesta inválida del servidor');
    }

    const mapa = new Map();

    for (const item of seguimiento) {
      const codigo = String(item.codigoCentro);
      const acumulado = mapa.get(codigo) ?? {
        completados: 0,
        pendientes: 0,
        enSubsanar: 0,
        enProceso: 0,
      };

      acumulado.completados += Number(item.completados ?? 0);
      acumulado.pendientes += Number(item.pendientes ?? 0);
      acumulado.enSubsanar += Number(item.enSubsanar ?? 0);
      acumulado.enProceso += Number(item.enProceso ?? 0);
      mapa.set(codigo, acumulado);
    }

    filas = centros.map((centro) => {
      const avance = mapa.get(String(centro.codigo));
      const total = avance
        ? Number(avance.completados ?? 0) +
          Number(avance.pendientes ?? 0) +
          Number(avance.enSubsanar ?? 0) +
          Number(avance.enProceso ?? 0)
        : null;

      return {
        codigo: centro.codigo ?? '',
        nombre: centro.nombre ?? '',
        total,
        pendientes: avance ? Number(avance.pendientes ?? 0) : null,
        estado: estadoDe(avance, total ?? 0),
        inactivo: String(centro.estado ?? '').toUpperCase() !== 'ACTIVO',
        busqueda: `${centro.codigo ?? ''} ${centro.nombre ?? ''}`.toLowerCase(),
      };
    });

    render();
  } catch (error) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-muted py-3">
          ${escapar(error.message)}
        </td>
      </tr>
    `;
  }
}

btnFiltrar.addEventListener('click', render);
selectEstado.addEventListener('change', render);
inputBusqueda.addEventListener('input', render);
cargar();
