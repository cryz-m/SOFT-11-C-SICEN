const API_REPORTES = 'http://localhost:3000/reportes';

document.addEventListener('DOMContentLoaded', () => {
  cargarReportes();
  configurarFiltrosYExportacion();
});
async function cargarReportes(censo = '', oferta = '') {
  try {
    const params = new URLSearchParams();
    if (censo) params.append('censo', censo);
    if (oferta) params.append('oferta', oferta);

    const url = params.toString() ? `${API_REPORTES}?${params.toString()}` : API_REPORTES;
    const respuesta = await fetch(url);
    const reportes = await respuesta.json();

    const tbody = document.querySelector('table tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (reportes.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center text-muted py-3">
            No se encontraron reportes con los filtros seleccionados.
          </td>
        </tr>
      `;
      return;
    }

    reportes.forEach((rep) => {
      const colorBarra = rep.porcentajeAvance === 100 ? 'bg-success' : 'bg-primary';

      tbody.innerHTML += `
        <tr>
          <th scope="row">${rep.codigoCenso}</th>
          <td>${rep.nombreCenso}</td>
          <td>${rep.centrosAsignados}</td>
          <td><span class="badge estado-badge estado-aceptado">${rep.completados}</span></td>
          <td><span class="badge estado-badge estado-pendiente">${rep.enSubsanar}</span></td>
          <td>${rep.pendientes}</td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <div class="progress flex-grow-1" style="height: 8px;" role="progressbar" aria-valuenow="${rep.porcentajeAvance}" aria-valuemin="0" aria-valuemax="100">
                <div class="progress-bar ${colorBarra}" style="width: ${rep.porcentajeAvance}%"></div>
              </div>
              <span class="small fw-semibold">${rep.porcentajeAvance}%</span>
            </div>
          </td>
        </tr>
      `;
    });
  } catch (error) {
    console.error('Error al cargar los reportes:', error);
  }
}


function configurarFiltrosYExportacion() {
  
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

  const btnExportar = Array.from(document.querySelectorAll('button')).find((btn) =>
    btn.textContent.toLowerCase().includes('exportar') || btn.textContent.toLowerCase().includes('descargar')
  );

  if (btnExportar) {
    btnExportar.addEventListener('click', exportarTablaACSV);
  }
}

function exportarTablaACSV() {
  const filas = document.querySelectorAll('table tr');
  const csv = [];

  filas.forEach((fila) => {
    if (fila.style.display === 'none') return;
    const columnas = Array.from(fila.querySelectorAll('th, td')).map((col) =>
      `"${col.textContent.trim().replace(/\s+/g, ' ')}"`
    );
    csv.push(columnas.join(','));
  })

  const blob = new Blob([csv.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(blob);
  enlace.download = 'reporte_consolidado_sicen.csv';
  enlace.click();
}