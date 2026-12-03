const API_HISTORIAL = apiUrl('/historial/propio');

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const tbody = document.getElementById('tabla-historial-propio');
const btnFiltrar = document.getElementById('btn-filtrar-propio');
const desde = document.getElementById('desde');
const hasta = document.getElementById('hasta');
const selectAccion = document.getElementById('accion');

let registros = [];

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
    throw new Error('No se pudo cargar el historial');
  }

  return respuesta.json();
}

function llenarAcciones() {
  const acciones = [
    ...new Set(registros.map((item) => item.accion).filter(Boolean)),
  ].sort();

  selectAccion.innerHTML = '';

  const todas = document.createElement('option');
  todas.value = '';
  todas.textContent = 'Todas las acciones';
  selectAccion.append(todas);

  for (const accion of acciones) {
    const opcion = document.createElement('option');
    opcion.value = accion;
    opcion.textContent = accion;
    selectAccion.append(opcion);
  }
}

function ajustarFechas() {
  if (registros.length === 0) {
    return;
  }

  const fechas = registros
    .map((item) => String(item.fecha ?? '').slice(0, 10))
    .filter(Boolean)
    .sort();

  desde.value = fechas[0];
  hasta.value = fechas[fechas.length - 1];
}

function formatearFechaHora(valor) {
  const fecha = new Date(valor);

  if (Number.isNaN(fecha.getTime())) {
    return '—';
  }

  return fecha.toLocaleString('es-CR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function render() {
  const accion = selectAccion.value.trim().toLowerCase();
  const visibles = registros.filter((item) => {
    const fecha = String(item.fecha ?? '').slice(0, 10);
    const coincideDesde = !desde.value || fecha >= desde.value;
    const coincideHasta = !hasta.value || fecha <= hasta.value;
    const coincideAccion =
      !accion ||
      accion.includes('todas') ||
      String(item.accion ?? '').toLowerCase().includes(accion);

    return coincideDesde && coincideHasta && coincideAccion;
  });

  if (visibles.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="3" class="text-center text-muted py-3">
          No hay actividades para mostrar.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = visibles
    .map((item) => {
      const detalle =
        typeof item.detalle === 'string'
          ? item.detalle
          : JSON.stringify(item.detalle ?? '');

      return `
        <tr>
          <th scope="row">${escapar(formatearFechaHora(item.fecha))}</th>
          <td>${escapar(item.accion)}</td>
          <td>${escapar(detalle)}</td>
        </tr>
      `;
    })
    .join('');
}

async function cargar() {
  const usuario = usuarioDeSesion();

  if (!usuario?.correo) {
    tbody.innerHTML = `
      <tr>
        <td colspan="3" class="text-center text-muted py-3">
          Inicia sesión para ver tu historial.
        </td>
      </tr>
    `;
    return;
  }

  try {
    const historial = await obtenerJson(API_HISTORIAL);

    if (!Array.isArray(historial)) {
      throw new Error('Respuesta inválida del servidor');
    }

    registros = historial;
    llenarAcciones();
    ajustarFechas();
    render();
  } catch (error) {
    tbody.innerHTML = `
      <tr>
        <td colspan="3" class="text-center text-muted py-3">
          ${escapar(error.message)}
        </td>
      </tr>
    `;
  }
}

btnFiltrar.addEventListener('click', render);
cargar();
