const API_REPORTES = '/api/v1/reportes/seguimiento';

document.addEventListener('DOMContentLoaded', () => {
  cargarReportes();
  configurarFiltros();
});

async function cargarReportes(censo = '', centro = '') {
  try {
    const params = new URLSearchParams();
    if (censo) params.append('censo', censo);
    if (centro) params.append('centro', centro);

    const url = params.toString()
      ? `${API_REPORTES}?${params.toString()}`
      : API_REPORTES;
    const respuesta = await fetch(url);
    const reportes = await respuesta.json();

    if (!Array.isArray(reportes)) {
      throw new Error(reportes.message ?? 'No se pudieron cargar los reportes');
    }

    const tbody = document.querySelector('table tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (reportes.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center text-muted py-3">
            No se encontraron reportes con los filtros seleccionados.
          </td>
        </tr>
      `;
      return;
    }

    reportes.forEach((rep) => {
      const nombre = rep.nombreCentro ?? rep.nombre_centro ?? '';
      const completados = Number(rep.completados ?? 0);
      const pendientes = Number(rep.pendientes ?? 0);
      const subsanar = Number(rep.enSubsanar ?? rep.en_subsanar ?? 0);
      const enProceso = Number(rep.enProceso ?? rep.en_proceso ?? 0);
      const total = completados + pendientes + subsanar + enProceso;

      tbody.innerHTML += `
        <tr>
          <th scope="row">${nombre}</th>
          <td>${total}</td>
          <td><span class="badge estado-badge estado-aceptado">${completados}</span></td>
          <td>${pendientes}</td>
          <td><span class="badge estado-badge estado-pendiente">${subsanar}</span></td>
          <td>${enProceso}</td>
        </tr>
      `;
    });
  } catch (error) {
    console.error('Error al cargar los reportes:', error);
  }
}


function configurarFiltros() {
  const selects = document.querySelectorAll('select');

  selects.forEach((select) => {
    select.addEventListener('change', () => {
      const texto = select.value.toLowerCase();
      const filas = document.querySelectorAll('table tbody tr');

      filas.forEach((fila) => {
        if (texto.includes('todos') || texto === '') {
          fila.style.display = '';
        } else {
          fila.style.display = fila.textContent.toLowerCase().includes(texto) ? '' : 'none';
        }
      });
    });
  });
}