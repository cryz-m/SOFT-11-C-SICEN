import { api } from './api.js';
import { exigirSesion } from './auth.js';

const formateadorNumero = new Intl.NumberFormat('es-CR');
const formateadorPorcentaje = new Intl.NumberFormat('es-CR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const tbody = document.getElementById('tabla-regiones');
const selectRegion = document.getElementById('filtro-region');
const selectNivel = document.getElementById('filtro-nivel');
const thNivel = document.getElementById('th-nivel');
const boton = document.getElementById('btn-aplicar-filtros');
const mensaje = document.getElementById('mensaje-reportes');
const fecha = document.getElementById('fecha-ultimo-corte');

let consolidadoActual = null;

function escapar(valor) {
  return String(valor ?? '').replace(
    /[&<>"']/g,
    (caracter) => REEMPLAZOS_HTML[caracter],
  );
}

function formatearNumero(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? formateadorNumero.format(numero) : '—';
}

function formatearPorcentaje(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero)
    ? `${formateadorPorcentaje.format(numero)} %`
    : '—';
}

function formatearFecha(valor) {
  const partes = String(valor ?? '').slice(0, 10).split('-');

  if (partes.length !== 3) {
    return '—';
  }

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function mostrar(texto) {
  mensaje.textContent = texto;
  mensaje.className = 'alert alert-danger mt-3';
  mensaje.classList.toggle('d-none', !texto);
}

function limpiar(texto) {
  consolidadoActual = null;
  fecha.textContent = 'Fecha del último corte: —';
  for (const id of [
    'kpi-centros',
    'kpi-completados',
    'kpi-pendientes',
    'kpi-subsanar',
    'kpi-en-proceso',
    'total-centros',
    'total-esperados',
    'total-completados',
    'total-subsanar',
    'total-en-proceso',
    'total-pendientes',
    'total-avance',
  ]) {
    document.getElementById(id).textContent = '—';
  }

  tbody.innerHTML = `
    <tr>
      <td colspan="8" class="text-center text-muted py-3">
        ${escapar(texto || 'No se pudieron cargar los reportes.')}
      </td>
    </tr>
  `;
}

async function cargarFiltros() {
  try {
    const filtros = await api.get('/reportes/consolidado/filtros');
    const regiones = Array.isArray(filtros?.regiones)
      ? filtros.regiones
      : [];

    selectRegion.innerHTML = '';
    const todas = document.createElement('option');
    todas.value = '';
    todas.textContent = 'Todas las regiones';
    selectRegion.append(todas);

    for (const region of regiones) {
      const opcion = document.createElement('option');
      opcion.value = region;
      opcion.textContent = region;
      selectRegion.append(opcion);
    }

    if (regiones.length === 0) {
      todas.textContent = 'No hay regiones configuradas';
    }
  } catch (error) {
    selectRegion.innerHTML =
      '<option disabled selected>No se pudieron cargar las regiones</option>';
    mostrar(error.message);
  }
}

function renderIndicadores(indicadores = {}) {
  document.getElementById('kpi-centros').textContent = formatearNumero(
    indicadores.centrosRegistrados,
  );
  document.getElementById('kpi-completados').textContent = formatearNumero(
    indicadores.formulariosCompletados,
  );
  document.getElementById('kpi-pendientes').textContent = formatearNumero(
    indicadores.formulariosPendientes,
  );
  document.getElementById('kpi-subsanar').textContent = formatearNumero(
    indicadores.formulariosSubsanar,
  );
  document.getElementById('kpi-en-proceso').textContent = formatearNumero(
    indicadores.formulariosEnProceso,
  );
}

function renderTotal(total = {}) {
  document.getElementById('total-centros').textContent = formatearNumero(
    total.centros,
  );
  document.getElementById('total-esperados').textContent = formatearNumero(
    total.formulariosEsperados,
  );
  document.getElementById('total-completados').textContent = formatearNumero(
    total.completados,
  );
  document.getElementById('total-subsanar').textContent = formatearNumero(
    total.subsanar,
  );
  document.getElementById('total-en-proceso').textContent = formatearNumero(
    total.enProceso,
  );
  document.getElementById('total-pendientes').textContent = formatearNumero(
    total.pendientes,
  );
  document.getElementById('total-avance').textContent = formatearPorcentaje(
    total.porcentajeAvance,
  );
}

const ETIQUETAS_NIVEL = {
  regiones: 'Región',
  circuitos: 'Circuito',
  centros: 'Centro educativo',
};

function renderGrupos(grupos = []) {
  if (grupos.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center text-muted py-3">
          No hay datos para el filtro seleccionado.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = grupos
    .map(
      (grupo) => `
        <tr>
          <th scope="row">${escapar(grupo.nombre)}</th>
          <td>${formatearNumero(grupo.centros)}</td>
          <td>${formatearNumero(grupo.formulariosEsperados)}</td>
          <td>${formatearNumero(grupo.completados)}</td>
          <td>${formatearNumero(grupo.subsanar)}</td>
          <td>${formatearNumero(grupo.enProceso)}</td>
          <td>${formatearNumero(grupo.pendientes)}</td>
          <td>${formatearPorcentaje(grupo.porcentajeAvance)}</td>
        </tr>
      `,
    )
    .join('');
}

function renderConsolidado() {
  if (!consolidadoActual) {
    return;
  }

  const nivel = selectNivel?.value || 'regiones';
  thNivel.textContent = ETIQUETAS_NIVEL[nivel] ?? 'Grupo';
  renderGrupos(consolidadoActual[nivel] ?? []);
  renderTotal(consolidadoActual.total);
}

async function cargar() {
  const region = selectRegion.value;
  const consulta =
    region && region !== 'Todas las regiones'
      ? `?region=${encodeURIComponent(region)}`
      : '';

  try {
    const [consolidado, corte] = await Promise.all([
      api.get(`/reportes/consolidado${consulta}`),
      api.get('/reportes/consolidado/ultimo-corte'),
    ]);

    fecha.textContent = `Fecha del último corte: ${formatearFecha(
      corte.fechaUltimoCorte,
    )}`;
    consolidadoActual = consolidado;
    renderIndicadores(consolidado.indicadores);
    renderConsolidado();
    mostrar('');
  } catch (error) {
    limpiar(error.message);
    mostrar(error.message);
  }
}

async function iniciar() {
  await cargarFiltros();
  await cargar();
}

const sesion = exigirSesion(['ADMINISTRADOR_GENERAL'], '../login.html');

if (sesion) {
  boton.addEventListener('click', cargar);
  selectNivel?.addEventListener('change', renderConsolidado);
  iniciar();
}
