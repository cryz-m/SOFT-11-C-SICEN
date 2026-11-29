const API_HISTORIAL = '/api/v1/historial';

document.addEventListener('DOMContentLoaded', () => {
  cargarHistorial();
  configurarFiltros();
});


async function cargarHistorial(usuarioFiltro = '') {
  try {
    // Si hay un filtro de usuario, lo envía como query param (?usuario=...)
    const url = usuarioFiltro
      ? `${API_HISTORIAL}?usuario=${encodeURIComponent(usuarioFiltro)}`
      : API_HISTORIAL;

    const respuesta = await fetch(url);
    const registros = await respuesta.json();

    const tbody = document.querySelector('table tbody');
    if (!tbody) return;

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


async function registrarEnHistorial(usuario, rol, accion, detalle) {
  try {
    await fetch(API_HISTORIAL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario, rol, accion, detalle }),
    });
  } catch (error) {
    console.error('Error al guardar en el historial:', error);
  }
}