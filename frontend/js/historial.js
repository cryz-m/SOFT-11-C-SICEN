const API_HISTORIAL = '/api/v1/historial/propio';

document.addEventListener('DOMContentLoaded', () => {
  const sesion = usuarioDeSesion();

  if (!sesion || sesion.rol !== 'ADMINISTRADOR_GENERAL') {
    window.location.replace('../login.html');
    return;
  }

  cargarHistorial();
  configurarFiltros();
});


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

async function cargarHistorial(usuarioFiltro = '') {
  const tbody = document.querySelector('table tbody');
  if (!tbody) return;

  const usuario = usuarioFiltro || usuarioDeSesion()?.correo || '';

  if (!usuario) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-muted py-3">
          Inicia sesión para ver tu historial.
        </td>
      </tr>
    `;
    return;
  }

  try {
    const url = `${API_HISTORIAL}?usuario=${encodeURIComponent(usuario)}`;
    const respuesta = await fetch(url);
    const registros = await respuesta.json();

    if (!Array.isArray(registros)) {
      throw new Error(registros.message ?? 'No se pudo cargar el historial');
    }

    tbody.innerHTML = '';

    if (registros.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center text-muted py-3">
            No hay registros de historial para mostrar.
          </td>
        </tr>
      `;
      return;
    }

    registros.forEach((item) => {
      const fecha = String(item.fecha ?? item.creado_en ?? '').slice(0, 19);
      const usuario = item.usuario ?? item.actor_nombre ?? '';
      const rol = item.rol ?? item.actor_rol ?? '';
      const accion = item.accion ?? item.tipo ?? '';
      const detalle =
        typeof item.detalle === 'string'
          ? item.detalle
          : JSON.stringify(item.detalle ?? '');

      tbody.innerHTML += `
        <tr>
          <td>${fecha}</td>
          <td>${usuario}</td>
          <td>${rol}</td>
          <td><span class="badge text-bg-secondary">${accion}</span></td>
          <td>${detalle}</td>
        </tr>
      `;
    });
  } catch (error) {
    console.error('Error al cargar el historial:', error);
  }
}

function configurarFiltros() {
  const filtroTexto = document.querySelector('input[type="search"], input[type="text"]');
  if (filtroTexto) {
    filtroTexto.addEventListener('input', (e) => {
      const texto = e.target.value.toLowerCase();
      const filas = document.querySelectorAll('table tbody tr');

      filas.forEach((fila) => {
        const contenido = fila.textContent.toLowerCase();
        fila.style.display = contenido.includes(texto) ? '' : 'none';
      });
    });
  }
}
