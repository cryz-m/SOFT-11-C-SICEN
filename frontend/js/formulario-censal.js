const API_CENSOS = apiUrl('/encargado/censos');
const API_RESPUESTAS = apiUrl('/encargado/respuestas');
const API_ENCARGADO = apiUrl('/encargado/respuestas');
const API_CENTRO = apiUrl('/centros');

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
const formularioCensal = document.getElementById('form-censal');
const contenedorPreguntas = document.getElementById('preguntas-formulario');
const btnGuardar = document.getElementById('btn-guardar');
const btnEnviar = document.getElementById('btn-enviar');
const btnAbrirReenvio = document.getElementById('btn-abrir-reenvio');
const btnConfirmarReenvio = document.getElementById('btn-confirmar-reenvio');
const modalReenvio = document.getElementById('modal-reenvio');
const estadoGuardado = document.getElementById('estado-guardado');

let censoActual = null;
let preguntasActuales = [];
let temporizadorGuardado = null;
let ultimoGuardado = '';
let guardando = false;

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

function estadoTexto(texto, clase = '') {
  if (!estadoGuardado) {
    return;
  }

  estadoGuardado.textContent = texto;
  estadoGuardado.className = `panel-apoyo mt-2 mb-0 ${clase}`.trim();
}

function horaActual() {
  return new Date().toLocaleTimeString('es-CR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

async function solicitar(url, opciones = {}) {
  const respuesta = await apiFetch(url, opciones);
  const texto = await respuesta.text();
  let datos;

  try {
    datos = JSON.parse(texto);
  } catch {
    datos = texto;
  }

  if (!respuesta.ok) {
    throw new Error(datos?.message ?? 'No se pudo completar la operación');
  }

  return datos;
}

async function obtenerJson(url) {
  return solicitar(url);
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

async function obtenerCentroSesion() {
  const usuario = usuarioDeSesion();

  if (!usuario?.centro_id) {
    return null;
  }

  try {
    return await obtenerJson(
      `${API_CENTRO}/${encodeURIComponent(usuario.centro_id)}`,
    );
  } catch {
    return null;
  }
}

function normalizar(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

function esCentroDeRespuesta(respuesta, centro) {
  const idCentro = String(centro._id ?? centro.id ?? '');
  const idsRespuesta = [
    respuesta.centro_id,
    respuesta.centroId,
    respuesta.centro_snapshot?._id,
    respuesta.centro_snapshot?.id,
  ]
    .filter(Boolean)
    .map(String);

  if (idCentro && idsRespuesta.includes(idCentro)) {
    return true;
  }

  const nombre = normalizar(centro.nombre);
  const codigo = normalizar(centro.codigo);

  if (!nombre && !codigo) {
    return false;
  }

  const candidatos = [
    respuesta.centro_snapshot?.nombre,
    respuesta.centroEducativo,
    respuesta.nombreCentro,
  ]
    .map(normalizar)
    .filter(Boolean);

  const coincideNombre =
    Boolean(nombre) &&
    candidatos.some(
      (candidato) =>
        candidato === nombre ||
        candidato.includes(nombre) ||
        nombre.includes(candidato),
    );
  const coincideCodigo = Boolean(codigo) && candidatos.includes(codigo);

  return coincideNombre || coincideCodigo;
}

async function resolverRespuesta() {
  const respuestas = await obtenerJson(API_RESPUESTAS);

  if (respuestaId) {
    const respuesta = respuestas.find(
      (item) => String(item.id ?? item._id) === String(respuestaId),
    );

    if (respuesta?.codigoCenso) {
      const censos = await obtenerJson(API_CENSOS);
      censoActual =
        censos.find((censo) => censo.codigo === respuesta.codigoCenso) ?? null;
    }

    return respuestaId;
  }

  if (!censoId) {
    return null;
  }

  censoActual = await obtenerJson(
    `${API_CENSOS}/${encodeURIComponent(censoId)}`,
  );

  const centro = await obtenerCentroSesion();

  if (!centro) {
    throw new Error('No se pudo identificar tu centro.');
  }

  const respuesta = respuestas.find(
    (item) =>
      item.codigoCenso === censoActual.codigo &&
      esCentroDeRespuesta(item, centro),
  );

  return respuesta?.id ?? respuesta?._id ?? null;
}

function itemPregunta(id) {
  return [...contenedorPreguntas.children].find(
    (item) => item.dataset.preguntaId === String(id),
  );
}

function resaltarObservaciones(lista) {
  for (const observacion of lista) {
    if (
      !observacion?.pregunta_id ||
      observacion.pregunta_id === 'general'
    ) {
      continue;
    }

    const item = itemPregunta(observacion.pregunta_id);

    if (!item) {
      continue;
    }

    item.classList.add('border', 'border-warning', 'rounded', 'p-3');
    const aviso = document.createElement('p');
    aviso.className = 'form-text text-warning mb-2';
    aviso.textContent = `Observación: ${observacion.mensaje ?? ''}`;
    item.prepend(aviso);
  }
}

function renderPreguntas() {
  contenedorPreguntas.innerHTML = '';

  if (preguntasActuales.length === 0) {
    contenedorPreguntas.innerHTML = `
      <p class="text-muted">Este formulario no tiene preguntas configuradas.</p>
    `;
    return;
  }

  preguntasActuales.forEach((pregunta, indice) => {
    const item = document.createElement('fieldset');
    const id = String(pregunta.id);
    const obligatoria = pregunta.obligatoria !== false;
    item.className = 'mt-4';
    item.dataset.preguntaId = id;

    let contenido = '';

    if (pregunta.tipo === 'UNICA') {
      contenido = (pregunta.opciones ?? [])
        .map((opcion, posicion) => {
          const opcionId = `pregunta-${id}-${posicion}`;
          return `
            <div class="form-check mb-1">
              <input
                class="form-check-input"
                type="radio"
                name="pregunta-${escapar(id)}"
                id="${escapar(opcionId)}"
                value="${escapar(opcion)}"
              />
              <label class="form-check-label" for="${escapar(opcionId)}">
                ${escapar(opcion)}
              </label>
            </div>
          `;
        })
        .join('');
    } else if (pregunta.tipo === 'MULTIPLE') {
      contenido = (pregunta.opciones ?? [])
        .map((opcion, posicion) => {
          const opcionId = `pregunta-${id}-${posicion}`;
          return `
            <div class="form-check mb-1">
              <input
                class="form-check-input"
                type="checkbox"
                id="${escapar(opcionId)}"
                value="${escapar(opcion)}"
              />
              <label class="form-check-label" for="${escapar(opcionId)}">
                ${escapar(opcion)}
              </label>
            </div>
          `;
        })
        .join('');
    } else {
      contenido = `
        <textarea
          class="form-control"
          id="pregunta-${escapar(id)}"
          rows="3"
          ${obligatoria ? 'required' : ''}
        ></textarea>
      `;
    }

    item.innerHTML = `
      <legend class="panel-subtitulo">
        ${indice + 1}. ${escapar(pregunta.enunciado)}
        ${obligatoria ? '<span class="text-danger" aria-hidden="true">*</span>' : ''}
      </legend>
      ${contenido}
    `;

    contenedorPreguntas.append(item);
  });
}

function valorPregunta(pregunta) {
  const item = itemPregunta(pregunta.id);
  if (!item) return '';

  if (pregunta.tipo === 'UNICA') {
    return item.querySelector('input[type="radio"]:checked')?.value ?? '';
  }

  if (pregunta.tipo === 'MULTIPLE') {
    return [...item.querySelectorAll('input[type="checkbox"]:checked')].map(
      (campo) => campo.value,
    );
  }

  return item.querySelector('textarea')?.value ?? '';
}

function poblarFormulario(datos = {}) {
  for (const pregunta of preguntasActuales) {
    const item = itemPregunta(pregunta.id);
    if (!item) continue;

    const valor = datos[pregunta.id];

    if (pregunta.tipo === 'UNICA') {
      for (const campo of item.querySelectorAll('input[type="radio"]')) {
        campo.checked = String(campo.value) === String(valor ?? '');
      }
    } else if (pregunta.tipo === 'MULTIPLE') {
      const valores = Array.isArray(valor) ? valor.map(String) : [];
      for (const campo of item.querySelectorAll('input[type="checkbox"]')) {
        campo.checked = valores.includes(String(campo.value));
      }
    } else {
      const campo = item.querySelector('textarea');
      if (campo) campo.value = valor ?? '';
    }
  }
}

function leerFormulario() {
  const datos = {};

  for (const pregunta of preguntasActuales) {
    datos[pregunta.id] = valorPregunta(pregunta);
  }

  return datos;
}

function validarReglasPregunta(pregunta, valor) {
  const reglas = pregunta.validaciones;

  if (!reglas) {
    return '';
  }

  if (pregunta.tipo === 'MULTIPLE') {
    const cantidad = Array.isArray(valor) ? valor.length : 0;

    if (
      reglas.minSeleccion !== undefined &&
      cantidad < reglas.minSeleccion
    ) {
      return `Selecciona al menos ${reglas.minSeleccion} opciones.`;
    }

    if (
      reglas.maxSeleccion !== undefined &&
      cantidad > reglas.maxSeleccion
    ) {
      return `Selecciona como máximo ${reglas.maxSeleccion} opciones.`;
    }

    return '';
  }

  if (pregunta.tipo !== 'DESCRIPCION') {
    return '';
  }

  const texto = String(valor ?? '').trim();

  if (!texto) {
    return '';
  }

  if (reglas.patron) {
    try {
      if (!new RegExp(reglas.patron).test(texto)) {
        return 'No cumple el formato requerido.';
      }
    } catch {
      // Un patrón inválido no bloquea el llenado.
    }
  }

  const numero = Number(texto);

  if (!Number.isFinite(numero)) {
    return '';
  }

  if (reglas.min !== undefined && numero < reglas.min) {
    return `El valor mínimo es ${reglas.min}.`;
  }

  if (reglas.max !== undefined && numero > reglas.max) {
    return `El valor máximo es ${reglas.max}.`;
  }

  return '';
}

function validarPreguntas() {
  for (const pregunta of preguntasActuales) {
    if (pregunta.obligatoria === false) {
      continue;
    }

    const item = itemPregunta(pregunta.id);
    if (!item) continue;

    item.classList.remove('border', 'border-danger');
    const valor = valorPregunta(pregunta);
    const vacio = Array.isArray(valor)
      ? valor.length === 0
      : String(valor ?? '').trim() === '';

    if (vacio) {
      item.classList.add('border', 'border-danger');
      const campo = item.querySelector('input, textarea');
      campo?.focus({ preventScroll: true });
      item.scrollIntoView({ block: 'center' });
      mostrar(
        `Completa la pregunta ${preguntasActuales.indexOf(pregunta) + 1}.`,
        'warning',
      );
      return false;
    }

    const error = validarReglasPregunta(pregunta, valor);

    if (error) {
      item.classList.add('border', 'border-danger');
      const campo = item.querySelector('input, textarea');
      campo?.focus({ preventScroll: true });
      item.scrollIntoView({ block: 'center' });
      mostrar(
        `Pregunta ${preguntasActuales.indexOf(pregunta) + 1}: ${error}`,
        'warning',
      );
      return false;
    }
  }

  return true;
}

function validarFormulario() {
  if (preguntasActuales.length === 0) {
    mostrar('El formulario no tiene preguntas configuradas.', 'warning');
    return false;
  }

  if (
    formularioCensal &&
    window.Validacion &&
    !window.Validacion.validar(formularioCensal)
  ) {
    return false;
  }

  return validarPreguntas();
}

function renderRespuesta(respuesta) {
  const estado = String(respuesta.estado ?? '').toUpperCase();
  const badge = badgeEstado(estado);
  const formulario = String(respuesta.formulario ?? '');
  const nombre =
    formulario.split('·')[1]?.trim() || formulario || 'Formulario censal';
  const censoEstado = String(censoActual?.estado ?? 'ABIERTO').toUpperCase();
  const puedeEditar =
    ['BORRADOR', 'SUBSANAR'].includes(estado) && censoEstado !== 'CERRADO';
  const puedeEnviar = puedeEditar && censoEstado === 'ABIERTO';

  titulo.textContent = nombre;
  subtitulo.textContent = `${respuesta.codigoPresupuestario ?? respuesta.id} · versión ${
    respuesta.versionActual ?? 1
  } · enviado el ${formatearFecha(respuesta.fechaEnvio)}`;

  estadoElemento.className = `badge estado-badge ${badge.clase}`;
  estadoElemento.innerHTML = `<i class="bi ${badge.icono}" aria-hidden="true"></i> ${escapar(estado)}`;

  preguntasActuales = Array.isArray(respuesta.preguntas)
    ? respuesta.preguntas
    : [];
  renderPreguntas();
  poblarFormulario(respuesta.datos ?? {});
  ultimoGuardado = JSON.stringify(leerFormulario());

  const listaObservaciones = Array.isArray(respuesta.observaciones)
    ? respuesta.observaciones
    : [];
  observaciones.innerHTML = '';

  if (listaObservaciones.length === 0) {
    const item = document.createElement('li');
    item.textContent = 'Sin observaciones registradas.';
    observaciones.append(item);
  } else {
    for (const observacion of listaObservaciones) {
      const item = document.createElement('li');
      const pregunta = preguntasActuales.find(
        (actual) => String(actual.id) === String(observacion.pregunta_id),
      );
      const referencia =
        observacion.pregunta_id && observacion.pregunta_id !== 'general'
          ? ` (${pregunta?.enunciado ?? observacion.pregunta_id})`
          : '';
      item.textContent = `${observacion.mensaje ?? ''}${referencia}`;
      observaciones.append(item);
    }

    resaltarObservaciones(listaObservaciones);
  }

  for (const campo of document.querySelectorAll(
    '#contenido input, #contenido textarea',
  )) {
    campo.disabled = !puedeEditar;
  }

  btnGuardar.disabled = !puedeEditar;
  estadoTexto(
    puedeEditar ? 'Guardado automático activo' : 'Formulario en solo lectura',
    'text-muted',
  );
  btnEnviar.classList.toggle('d-none', estado !== 'BORRADOR');
  btnEnviar.disabled = !puedeEnviar;
  btnAbrirReenvio.classList.toggle('d-none', estado !== 'SUBSANAR');
  btnAbrirReenvio.disabled = !(estado === 'SUBSANAR' && censoEstado === 'ABIERTO');

  if (censoEstado === 'CERRADO') {
    mostrar('El censo está cerrado: el formulario es de solo lectura.', 'warning');
  } else if (censoEstado === 'PAUSADO') {
    mostrar('El censo está pausado: puedes guardar, pero no enviar.', 'warning');
  } else {
    mostrar('');
  }

  const enlaceVersiones = document.querySelector(
    'a[href="historial-versiones.html"]',
  );

  if (enlaceVersiones && censoId) {
    enlaceVersiones.href = `historial-versiones.html?censo=${encodeURIComponent(
      censoId,
    )}`;
  }
}

async function guardar(mostrarExito = true, automatico = false) {
  if (!respuestaId) {
    if (!automatico) {
      mostrar('No hay un formulario seleccionado.', 'warning');
    }
    return false;
  }

  if (btnGuardar.disabled || guardando) {
    return false;
  }

  if (automatico && JSON.stringify(leerFormulario()) === ultimoGuardado) {
    return true;
  }

  if (!automatico) {
    clearTimeout(temporizadorGuardado);
  }

  guardando = true;
  estadoTexto('Guardando…', 'text-muted');

  try {
    await solicitar(`${API_ENCARGADO}/${respuestaId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ datos: leerFormulario() }),
    });

    ultimoGuardado = JSON.stringify(leerFormulario());
    estadoTexto(`Guardado a las ${horaActual()}`, 'text-success');

    if (mostrarExito) {
      mostrar('Cambios guardados.', 'success');
    }

    return true;
  } catch (error) {
    estadoTexto('Error al guardar. Revisa la conexión.', 'text-danger');

    if (!automatico) {
      mostrar(error.message, 'danger');
    }

    return false;
  } finally {
    guardando = false;
  }
}

function programarGuardado() {
  if (btnGuardar.disabled) {
    return;
  }

  clearTimeout(temporizadorGuardado);
  estadoTexto('Cambios sin guardar…', 'text-muted');
  temporizadorGuardado = setTimeout(() => {
    if (guardando) {
      programarGuardado();
      return;
    }

    guardar(false, true);
  }, 900);
}

async function enviar() {
  if (!respuestaId) {
    mostrar('No hay un formulario seleccionado.', 'warning');
    return;
  }

  if (btnEnviar.disabled) {
    return;
  }

  if (!validarFormulario()) {
    return;
  }

  if (
    !window.confirm(
      '¿Enviar el formulario? Quedará en revisión y no podrás editarlo hasta que te lo devuelvan.',
    )
  ) {
    return;
  }

  btnEnviar.disabled = true;

  try {
    await solicitar(`${API_ENCARGADO}/${respuestaId}/enviar`, {
      method: 'POST',
    });
    await cargar();
    mostrar('Formulario enviado. Quedó en revisión.', 'success');
  } catch (error) {
    mostrar(error.message, 'danger');
    btnEnviar.disabled = false;
  }
}

async function reenviar() {
  if (!respuestaId) {
    mostrar('No hay un formulario seleccionado.', 'warning');
    return;
  }

  if (btnAbrirReenvio.disabled) {
    return;
  }

  if (!validarFormulario()) {
    return;
  }

  clearTimeout(temporizadorGuardado);
  const guardado = await guardar(false);

  if (!guardado) {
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
    const id = await resolverRespuesta();

    if (!id) {
      respuestaId = null;
      titulo.textContent = 'Formulario no disponible';
      subtitulo.textContent = 'No hay un formulario asociado a este censo.';
      estadoElemento.className = 'badge estado-badge estado-borrador';
      estadoElemento.textContent = 'Sin formulario';
      preguntasActuales = [];
      renderPreguntas();
      mostrar(
        'No hay un formulario asociado a tu centro para este censo.',
        'warning',
      );
      return;
    }

    respuestaId = id;
    const respuesta = await obtenerJson(
      `${API_ENCARGADO}/${encodeURIComponent(respuestaId)}`,
    );

    renderRespuesta(respuesta);
  } catch (error) {
    titulo.textContent = 'Formulario no disponible';
    subtitulo.textContent = error.message;
    estadoElemento.className = 'badge estado-badge estado-borrador';
    estadoElemento.textContent = 'Sin formulario';
    preguntasActuales = [];
    renderPreguntas();
    mostrar(error.message, 'danger');
  }
}

btnGuardar.addEventListener('click', () => guardar());
btnEnviar.addEventListener('click', enviar);
btnConfirmarReenvio.addEventListener('click', reenviar);
contenedorPreguntas.addEventListener('input', programarGuardado);
contenedorPreguntas.addEventListener('change', programarGuardado);

document.addEventListener('keydown', (evento) => {
  if (evento.ctrlKey && evento.key.toLowerCase() === 'g') {
    evento.preventDefault();
    guardar();
  }
});

cargar();
