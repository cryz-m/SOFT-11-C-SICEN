const API_HISTORIAL = apiUrl('/historial/gestiones');
const API_CENTROS = apiUrl('/colaborador/centros');

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const tbody = document.getElementById('tabla-historial-gestiones');
const btnFiltrar = document.getElementById('btn-filtrar-gestiones');
const desde = document.getElementById('desde');
const hasta = document.getElementById('hasta');
const selectUsuario = document.getElementById('usuario');
const selectAccion = document.getElementById('tipo-accion');

let registros = [];
let centros = new Map();

function escapar(valor) {
  return String(valor ?? '').replace(
    /[&<>"']/g,
    (caracter) => REEMPLAZOS_HTML[caracter],
  );
}

async function obtenerJson(url) {
  const respuesta = await apiFetch(url);
  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new Error(datos?.message ?? 'No se pudo cargar el historial');
  }

  return datos;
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

function llenarUsuarios() {
  const usuarios = [...new Set(registros.map((item) => item.usuario).filter(Boolean))].sort();

  selectUsuario.innerHTML = '';

  const todos = document.createElement('option');
  todos.value = '';
  todos.textContent = 'Todos los usuarios';
  selectUsuario.append(todos);

  for (const usuario of usuarios) {
    const opcion = document.createElement('option');
    opcion.value = usuario;
    opcion.textContent = usuario;
    selectUsuario.append(opcion);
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
  const usuario = selectUsuario.value;
  const accion = selectAccion.value.trim().toLowerCase();
  const visibles = registros.filter((item) => {
    const fecha = String(item.fecha ?? '').slice(0, 10);
    const coincideDesde = !desde.value || fecha >= desde.value;
    const coincideHasta = !hasta.value || fecha <= hasta.value;
    const coincideUsuario = !usuario || item.usuario === usuario;
    const coincideAccion =
      !accion ||
      accion.includes('todas') ||
      String(item.accion ?? '').toLowerCase().includes(accion);

    return coincideDesde && coincideHasta && coincideUsuario && coincideAccion;
  });

  if (visibles.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="text-center text-muted py-3">
          No hay registros de historial para mostrar.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = visibles
    .map(
      (item) => `
        <tr>
          <th scope="row">${escapar(formatearFechaHora(item.fecha))}</th>
          <td>${escapar(item.usuario)}</td>
          <td><span class="badge text-bg-secondary">${escapar(item.accion)}</span></td>
          <td>${escapar(centros.get(String(item.centro)) ?? item.centro ?? '—')}</td>
        </tr>
      `,
    )
    .join('');
}

async function cargar() {
  try {
    const [historial, listaCentros] = await Promise.all([
      obtenerJson(API_HISTORIAL),
      obtenerJson(API_CENTROS).catch(() => []),
    ]);

    if (!Array.isArray(historial)) {
      throw new Error('Respuesta inválida del servidor');
    }

    registros = historial;
    centros = new Map(
      (Array.isArray(listaCentros) ? listaCentros : []).map((centro) => [
        String(centro.codigo),
        centro.nombre,
      ]),
    );

    llenarUsuarios();
    llenarAcciones();
    ajustarFechas();
    render();
  } catch (error) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="text-center text-muted py-3">
          ${escapar(error.message)}
        </td>
      </tr>
    `;
  }
}

btnFiltrar.addEventListener('click', render);
cargar();
