const API_REPORTES = apiUrl('/reportes/seguimiento');
const API_CORTES = apiUrl('/reportes/cortes');

const formateadorNumero = new Intl.NumberFormat('es-CR');

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

let reportesCargados = [];
let centrosCorteCargados = false;
let filtroCentro = '';

document.addEventListener('DOMContentLoaded', () => {
  cargarReportes();
  cargarCortes();
  configurarFiltros();
  configurarCorte();
});

function escapar(valor) {
  return String(valor ?? '').replace(
    /[&<>"']/g,
    (caracter) => REEMPLAZOS_HTML[caracter],
  );
}

function formatearFecha(valor) {
  const partes = String(valor ?? '').slice(0, 10).split('-');

  return partes.length === 3
    ? `${partes[2]}/${partes[1]}/${partes[0]}`
    : '—';
}

function formatearNumero(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? formateadorNumero.format(numero) : '—';
}

function filaVacia(texto, columnas) {
  return `
    <tr>
      <td colspan="${columnas}" class="text-center text-muted py-3">
        ${escapar(texto)}
      </td>
    </tr>
  `;
}

function renderReportes() {
  const tbody = document.querySelector('#panel-seguimiento table tbody');

  if (!tbody) {
    return;
  }

  const visibles = filtroCentro
    ? reportesCargados.filter(
        (reporte) =>
          String(reporte.nombreCentro ?? reporte.nombre_centro ?? '') ===
          filtroCentro,
      )
    : reportesCargados;

  const porCentro = new Map();

  for (const rep of visibles) {
    const nombre = rep.nombreCentro ?? rep.nombre_centro ?? '';

    if (!nombre) {
      continue;
    }

    const acumulado = porCentro.get(nombre) ?? {
      nombre,
      completados: 0,
      pendientes: 0,
      subsanar: 0,
      enProceso: 0,
    };

    acumulado.completados += Number(rep.completados ?? 0);
    acumulado.pendientes += Number(rep.pendientes ?? 0);
    acumulado.subsanar += Number(rep.enSubsanar ?? rep.en_subsanar ?? 0);
    acumulado.enProceso += Number(rep.enProceso ?? rep.en_proceso ?? 0);
    porCentro.set(nombre, acumulado);
  }

  if (porCentro.size === 0) {
    tbody.innerHTML = filaVacia(
      'No se encontraron reportes con los filtros seleccionados.',
      6,
    );
    return;
  }

  tbody.innerHTML = [...porCentro.values()]
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    .map((centro) => {
      const total =
        centro.completados +
        centro.pendientes +
        centro.subsanar +
        centro.enProceso;

      return `
        <tr>
          <th scope="row">${escapar(centro.nombre)}</th>
          <td>${formatearNumero(total)}</td>
          <td><span class="badge estado-badge estado-aceptado">${formatearNumero(centro.completados)}</span></td>
          <td>${formatearNumero(centro.pendientes)}</td>
          <td><span class="badge estado-badge estado-pendiente">${formatearNumero(centro.subsanar)}</span></td>
          <td>${formatearNumero(centro.enProceso)}</td>
        </tr>
      `;
    })
    .join('');
}

function poblarFiltroCentros() {
  const select = document.getElementById('filtro-centro');

  if (!select) {
    return;
  }

  if (reportesCargados.length === 0) {
    select.innerHTML = '<option disabled selected>No hay centros disponibles</option>';
    return;
  }

  const nombres = [
    ...new Set(
      reportesCargados
        .map((reporte) => reporte.nombreCentro ?? reporte.nombre_centro ?? '')
        .filter(Boolean),
    ),
  ].sort();

  select.innerHTML = '';

  const todos = document.createElement('option');
  todos.value = '';
  todos.textContent = 'Todos los centros asignados';
  select.append(todos);

  for (const nombre of nombres) {
    const opcion = document.createElement('option');
    opcion.value = nombre;
    opcion.textContent = nombre;
    select.append(opcion);
  }

  if (!nombres.includes(filtroCentro)) {
    filtroCentro = '';
  }

  select.value = filtroCentro;
}

async function cargarReportes(censo = '', centro = '') {
  try {
    const params = new URLSearchParams();
    if (censo) params.append('censo', censo);
    if (centro) params.append('centro', centro);

    const url = params.toString()
      ? `${API_REPORTES}?${params.toString()}`
      : API_REPORTES;
    const respuesta = await apiFetch(url);
    const reportes = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(reportes?.message ?? 'No se pudieron cargar los reportes');
    }

    if (!Array.isArray(reportes)) {
      throw new Error('Respuesta inválida del servidor');
    }

    reportesCargados = reportes;
    poblarFiltroCentros();
    renderReportes();
  } catch (error) {
    const tbody = document.querySelector('#panel-seguimiento table tbody');

    if (tbody) {
      tbody.innerHTML = filaVacia(error.message, 6);
    }

    reportesCargados = [];

    const select = document.getElementById('filtro-centro');
    if (select) {
      select.innerHTML =
        '<option disabled selected>No se pudieron cargar los centros</option>';
    }
  }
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
    const respuesta = await apiFetch(url);
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(datos?.message ?? 'No se pudo generar el corte');
    }

    if (!datos || !Array.isArray(datos.cortes)) {
      throw new Error('Respuesta inválida del servidor');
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
      tbody.innerHTML = filaVacia(
        datos.mensaje ?? 'No hay datos para los filtros aplicados.',
        2,
      );
    } else {
      tbody.innerHTML = datos.cortes
        .map(
          (corte) => `
            <tr>
              <th scope="row">${escapar(corte.nombreCentro)}</th>
              <td>${formatearNumero(corte.matricula)}</td>
            </tr>
          `,
        )
        .join('');
    }

    total.textContent = formatearNumero(datos.totalMatricula ?? 0);
  } catch (error) {
    resumen.textContent = error.message;
    tbody.innerHTML = filaVacia(error.message, 2);
    total.textContent = '—';
    const select = document.getElementById('corte-centro');
    if (select && !centrosCorteCargados) {
      select.innerHTML =
        '<option disabled selected>No se pudieron cargar los centros</option>';
    }
  }
}

function mostrarPestana(id) {
  const boton = document.getElementById(id);

  if (boton && window.bootstrap) {
    window.bootstrap.Tab.getOrCreateInstance(boton).show();
  }
}

function aplicarFiltros() {
  const centroSeleccionado =
    document.getElementById('filtro-centro')?.value ?? '';
  const tipo = document.getElementById('filtro-reporte')?.value ?? '';
  const centro = centroSeleccionado.toLowerCase().startsWith('todos')
    ? ''
    : centroSeleccionado;

  filtroCentro = centro;

  if (tipo === 'Corte de matrícula') {
    mostrarPestana('pestana-corte');
    cargarCortes('', centro);
    return;
  }

  mostrarPestana('pestana-seguimiento');
  renderReportes();
}

function configurarFiltros() {
  document
    .getElementById('filtro-centro')
    ?.addEventListener('change', aplicarFiltros);

  document
    .getElementById('btn-visualizar')
    ?.addEventListener('click', aplicarFiltros);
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
