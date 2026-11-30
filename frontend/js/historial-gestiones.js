const API_HISTORIAL = '/api/v1/historial/gestiones';
const API_CENTROS = '/api/v1/colaborador/centros';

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
  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error('No se pudo cargar el historial');
  }

  return respuesta.json();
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
          <th scope="row">${escapar(item.fecha)}</th>
          <td>${escapar(item.usuario)}</td>
          <td><span class="badge text-bg-secondary">${escapar(item.accion)}</span></td>
          <td>${escapar(centros.get(String(item.centro)) ?? item.centro ?? '—')}</td>
        </tr>
      `,
    )
    .join('');
}

async function cargar() {
  const usuario = usuarioDeSesion();

  try {
    const [historial, listaCentros] = await Promise.all([
      obtenerJson(API_HISTORIAL),
      usuario?._id
        ? obtenerJson(
            `${API_CENTROS}?usuario_id=${encodeURIComponent(usuario._id)}`,
          ).catch(() => [])
        : Promise.resolve([]),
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
