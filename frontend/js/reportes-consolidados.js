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
const boton = document.getElementById('btn-aplicar-filtros');
const mensaje = document.getElementById('mensaje-reportes');
const fecha = document.getElementById('fecha-ultimo-corte');

function escapar(valor) {
  return String(valor ?? '').replace(
    /[&<>"']/g,
    (caracter) => REEMPLAZOS_HTML[caracter],
  );
}

function formatearNumero(valor) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? formateadorNumero.format(numero) : '0';
}

function formatearPorcentaje(valor) {
  const numero = Number(valor);
  return `${formateadorPorcentaje.format(
    Number.isFinite(numero) ? numero : 0,
  )} %`;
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
  document.getElementById('total-avance').textContent = formatearPorcentaje(
    total.porcentajeAvance,
  );
}

function renderRegiones(regiones = []) {
  if (regiones.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="text-center text-muted py-3">
          No hay datos para el filtro seleccionado.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = regiones
    .map(
      (region) => `
        <tr>
          <th scope="row">${escapar(region.region)}</th>
          <td>${formatearNumero(region.centros)}</td>
          <td>${formatearNumero(region.formulariosEsperados)}</td>
          <td>${formatearNumero(region.completados)}</td>
          <td>${formatearPorcentaje(region.porcentajeAvance)}</td>
        </tr>
      `,
    )
    .join('');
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
    renderIndicadores(consolidado.indicadores);
    renderRegiones(consolidado.regiones);
    renderTotal(consolidado.total);
    mostrar('');
  } catch (error) {
    mostrar(error.message);
  }
}

const sesion = exigirSesion(['ADMINISTRADOR_GENERAL'], '../login.html');

if (sesion) {
  boton.addEventListener('click', cargar);
  cargar();
}
