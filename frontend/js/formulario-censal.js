const API_CENSOS = '/api/v1/encargado/censos';
const API_RESPUESTAS = '/api/v1/colaborador/formularios-remitidos';
const API_ENCARGADO = '/api/v1/encargado/respuestas';

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const parametros = new URLSearchParams(window.location.search);
let respuestaId = parametros.get('respuesta');
const censoId = parametros.get('censo');

const titulo = document.getElementById('formulario-titulo');
const subtitulo = document.getElementById('formulario-subtitulo');
const estadoElemento = document.getElementById('formulario-estado');
const observaciones = document.getElementById('observaciones-formulario');
const mensaje = document.getElementById('mensaje-formulario');
const btnGuardar = document.getElementById('btn-guardar');
const btnAbrirReenvio = document.getElementById('btn-abrir-reenvio');
const btnConfirmarReenvio = document.getElementById('btn-confirmar-reenvio');
const modalReenvio = document.getElementById('modal-reenvio');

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

function badgeEstado(estado) {
  if (estado === 'ACEPTADO') {
    return { clase: 'estado-aceptado', icono: 'bi-check-circle' };
  }

  if (estado === 'FINALIZADO') {
    return { clase: 'estado-finalizado', icono: 'bi-lock' };
  }

  if (estado === 'SUBSANAR') {
    return { clase: 'estado-subsanar', icono: 'bi-exclamation-triangle' };
  }

  if (estado === 'EN_REVISION') {
    return { clase: 'estado-revision', icono: 'bi-hourglass-split' };
  }

  return { clase: 'estado-borrador', icono: 'bi-pencil' };
}

function mostrar(texto, tipo = 'success') {
  mensaje.textContent = texto;
  mensaje.className = `alert alert-${tipo} mt-3`;
  mensaje.classList.toggle('d-none', !texto);
}

async function solicitar(url, opciones = {}) {
  const respuesta = await fetch(url, opciones);
  const texto = await respuesta.text();
  let datos;

  try {
    datos = JSON.parse(texto);
  } catch {
    datos = texto;
  }

  if (!respuesta.ok) {
    throw new Error(datos.message ?? 'No se pudo completar la operación');
  }

  return datos;
}

async function obtenerJson(url) {
  return solicitar(url);
}

async function resolverRespuesta() {
  if (respuestaId) {
    return respuestaId;
  }

  if (!censoId) {
    return null;
  }

  const censo = await obtenerJson(
    `${API_CENSOS}/${encodeURIComponent(censoId)}`,
  );
  const respuestas = await obtenerJson(API_RESPUESTAS);
  const respuesta = respuestas.find(
    (item) => item.codigoCenso === censo.codigo,
  );

  return respuesta?.id ?? respuesta?._id ?? null;
}

function poblarFormulario(datos = {}) {
  const biblioteca = String(datos.biblioteca ?? '').toLowerCase();

  if (biblioteca === 'si' || datos.biblioteca === true) {
    document.getElementById('p1-si').checked = true;
  } else if (biblioteca === 'no' || datos.biblioteca === false) {
    document.getElementById('p1-no').checked = true;
  }

  const mapaModalidades = {
    'p2-manana': 'Mañana',
    'p2-tarde': 'Tarde',
    'p2-nocturna': 'Nocturna',
  };

  if (Array.isArray(datos.modalidades)) {
    for (const id of Object.keys(mapaModalidades)) {
      document.getElementById(id).checked = false;
    }

    for (const [id, nombre] of Object.entries(mapaModalidades)) {
      const activa = datos.modalidades.some((valor) =>
        String(valor).toLowerCase().includes(nombre.toLowerCase()),
      );

      if (activa) {
        document.getElementById(id).checked = true;
      }
    }
  }

  const docentes = datos.docentes ?? datos.docentesPorNivel;
  if (docentes !== undefined) {
    document.getElementById('p3-docentes').value = docentes;
  }

  const observacionesCentro = datos.observaciones ?? datos.observacionCentro;
  if (observacionesCentro !== undefined) {
    document.getElementById('p4-observaciones').value = observacionesCentro;
  }
}

function leerFormulario() {
  const seleccion = document.querySelector('input[name="p1"]:checked');
  const biblioteca = seleccion
    ? seleccion.id === 'p1-si'
      ? 'si'
      : 'no'
    : '';

  const mapaModalidades = {
    'p2-manana': 'Mañana',
    'p2-tarde': 'Tarde',
    'p2-nocturna': 'Nocturna',
  };
  const modalidades = [];

  for (const [id, nombre] of Object.entries(mapaModalidades)) {
    if (document.getElementById(id).checked) {
      modalidades.push(nombre);
    }
  }

  return {
    biblioteca,
    modalidades,
    docentes: document.getElementById('p3-docentes').value,
    observaciones: document.getElementById('p4-observaciones').value,
  };
}

function renderRespuesta(respuesta) {
  const estado = String(respuesta.estado ?? '').toUpperCase();
  const badge = badgeEstado(estado);
  const formulario = String(respuesta.formulario ?? '');
  const nombre = formulario.split('·')[1]?.trim() || formulario || 'Formulario censal';

  titulo.textContent = nombre;
  subtitulo.textContent = `${respuesta.codigoPresupuestario ?? respuesta.id} · versión ${
    respuesta.versionActual ?? 1
  } · enviado el ${formatearFecha(respuesta.fechaEnvio)}`;

  estadoElemento.className = `badge estado-badge ${badge.clase}`;
  estadoElemento.innerHTML = `<i class="bi ${badge.icono}" aria-hidden="true"></i> ${escapar(estado)}`;

  observaciones.innerHTML = '';
  const item = document.createElement('li');
  item.textContent =
    respuesta.observacion || 'Sin observaciones registradas.';
  observaciones.append(item);

  poblarFormulario(respuesta.datos ?? {});

  const editable = ['BORRADOR', 'SUBSANAR'].includes(estado);

  for (const campo of document.querySelectorAll(
    '#contenido input, #contenido textarea',
  )) {
    campo.disabled = !editable;
  }

  btnGuardar.disabled = !editable;
  btnAbrirReenvio.disabled = estado !== 'SUBSANAR';

  const enlaceVersiones = document.querySelector(
    'a[href="historial-versiones.html"]',
  );

  if (enlaceVersiones && censoId) {
    enlaceVersiones.href = `historial-versiones.html?censo=${encodeURIComponent(
      censoId,
    )}`;
  }
}

async function guardar() {
  if (btnGuardar.disabled) {
    return;
  }

  if (!respuestaId) {
    mostrar('No hay un formulario seleccionado.', 'warning');
    return;
  }

  try {
    await solicitar(`${API_ENCARGADO}/${respuestaId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ datos: leerFormulario() }),
    });
    mostrar('Cambios guardados.', 'success');
  } catch (error) {
    mostrar(error.message, 'danger');
  }
}

async function reenviar() {
  if (!respuestaId) {
    mostrar('No hay un formulario seleccionado.', 'warning');
    return;
  }

  try {
    await solicitar(`${API_ENCARGADO}/${respuestaId}/reenviar`, {
      method: 'POST',
    });
    bootstrap.Modal.getOrCreateInstance(modalReenvio).hide();
    await cargar();
    mostrar('Formulario reenviado. Nueva versión registrada.', 'success');
  } catch (error) {
    mostrar(error.message, 'danger');
  }
}

async function cargar() {
  try {
    respuestaId = await resolverRespuesta();

    if (!respuestaId) {
      mostrar('Selecciona un formulario desde el expediente.', 'warning');
      return;
    }

    const respuesta = await obtenerJson(
      `${API_ENCARGADO}/${encodeURIComponent(respuestaId)}`,
    );

    renderRespuesta(respuesta);
  } catch (error) {
    mostrar(error.message, 'danger');
  }
}

btnGuardar.addEventListener('click', guardar);
btnConfirmarReenvio.addEventListener('click', reenviar);

document.addEventListener('keydown', (evento) => {
  if (evento.ctrlKey && evento.key.toLowerCase() === 'g') {
    evento.preventDefault();
    guardar();
  }
});

cargar();
