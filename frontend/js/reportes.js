const API_REPORTES = '/api/v1/reportes/seguimiento';
const API_CORTES = '/api/v1/reportes/cortes';

const formateadorNumero = new Intl.NumberFormat('es-CR');

let centrosCorteCargados = false;

document.addEventListener('DOMContentLoaded', () => {
  cargarReportes();
  cargarCortes();
  configurarFiltros();
  configurarCorte();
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


function formatearFecha(valor) {
  const partes = String(valor ?? '').slice(0, 10).split('-');

  return partes.length === 3
    ? `${partes[2]}/${partes[1]}/${partes[0]}`
    : '—';
}

function formatearNumero(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? formateadorNumero.format(numero) : '0';
}

function llenarCentrosCorte(cortes) {
  if (centrosCorteCargados || cortes.length === 0) {
    return;
  }

  const select = document.getElementById('corte-centro');
  select.innerHTML = '';

  const todos = document.createElement('option');
  todos.value = '';
  todos.textContent = 'Todos los centros asignados';
  select.append(todos);

  for (const corte of cortes) {
    const opcion = document.createElement('option');
    opcion.value = corte.codigoCentro;
    opcion.textContent = corte.nombreCentro;
    select.append(opcion);
  }

  centrosCorteCargados = true;
}

async function cargarCortes(fecha = '', centro = '') {
  const tbody = document.getElementById('tabla-cortes');
  const total = document.getElementById('total-corte');
  const resumen = document.getElementById('corte-resumen');

  if (!tbody || !total || !resumen) {
    return;
  }

  try {
    const params = new URLSearchParams();
    if (fecha) params.append('fecha', fecha);
    if (centro) params.append('centro', centro);

    const url = params.toString()
      ? `${API_CORTES}?${params.toString()}`
      : API_CORTES;
    const respuesta = await fetch(url);
    const datos = await respuesta.json();

    if (!datos || !Array.isArray(datos.cortes)) {
      throw new Error(datos?.message ?? 'No se pudo generar el corte');
    }

    document.getElementById('corte-fecha').value = datos.fecha ?? '';
    llenarCentrosCorte(datos.cortes);

    const selectCentro = document.getElementById('corte-centro');
    const alcance =
      selectCentro.selectedOptions[0]?.textContent ||
      datos.alcance ||
      '—';
    resumen.textContent = `Fecha de referencia ${formatearFecha(
      datos.fecha,
    )} · alcance: ${alcance}`;

    if (datos.cortes.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="2" class="text-center text-muted py-3">
            ${datos.mensaje ?? 'No hay datos para los filtros aplicados.'}
          </td>
        </tr>
      `;
    } else {
      tbody.innerHTML = datos.cortes
        .map(
          (corte) => `
            <tr>
              <th scope="row">${corte.nombreCentro}</th>
              <td>${formatearNumero(corte.matricula)}</td>
            </tr>
          `,
        )
        .join('');
    }

    total.textContent = formatearNumero(datos.totalMatricula ?? 0);
  } catch (error) {
    resumen.textContent = error.message;
    tbody.innerHTML = `
      <tr>
        <td colspan="2" class="text-center text-muted py-3">
          ${error.message}
        </td>
      </tr>
    `;
    total.textContent = '0';
  }
}

function configurarCorte() {
  document
    .getElementById('btn-generar-corte')
    .addEventListener('click', () => {
      cargarCortes(
        document.getElementById('corte-fecha').value,
        document.getElementById('corte-centro').value,
      );
    });
}

function configurarFiltros() {
  const selects = document.querySelectorAll('#panel-filtros select');

  selects.forEach((select) => {
    select.addEventListener('change', () => {
      const texto = select.value.toLowerCase();
      const filas = document.querySelectorAll(
        '#panel-seguimiento table tbody tr',
      );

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