const API_CENSOS = apiUrl('/encargado/censos');
const API_RESPUESTAS = apiUrl('/encargado/respuestas');
const API_VERSIONES = apiUrl('/encargado/respuestas');
const API_CENTRO = apiUrl('/centros');

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const parametros = new URLSearchParams(window.location.search);
const censoId = parametros.get('censo');

const titulo = document.getElementById('versiones-titulo');
const tbody = document.getElementById('tabla-versiones');
const detalle = document.getElementById('detalle-version');

let respuestaId = null;

function escapar(valor) {
  return String(valor ?? '').replace(
    /[&<>"']/g,
    (caracter) => REEMPLAZOS_HTML[caracter],
  );
}

async function obtenerJson(url) {
  const respuesta = await apiFetch(url);

  if (!respuesta.ok) {
    throw new Error('No se pudieron cargar las versiones');
  }

  return respuesta.json();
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

function mensaje(texto) {
  tbody.innerHTML = `
    <tr>
      <td colspan="6" class="text-center text-muted py-3">${texto}</td>
    </tr>
  `;
}

function renderVersiones(versiones) {
  if (versiones.length === 0) {
    mensaje('No hay versiones registradas.');
    return;
  }

  tbody.innerHTML = versiones
    .map((version) => {
      const estado = String(version.estado ?? '').toUpperCase();
      const badge = badgeEstado(estado);

      return `
        <tr>
          <th scope="row">v${version.numero}</th>
          <td>${formatearFecha(version.fecha)}</td>
          <td>
            <span class="badge estado-badge ${badge.clase}">
              <i class="bi ${badge.icono}" aria-hidden="true"></i>
              ${escapar(estado)}
            </span>
          </td>
          <td>${escapar(version.autor || '—')}</td>
          <td>${escapar(version.observacion || '—')}</td>
          <td>
            <button
              type="button"
              class="btn btn-outline-secondary btn-sm"
              data-numero="${version.numero}"
            >
              Ver versión
            </button>
          </td>
        </tr>
      `;
    })
    .join('');
}

function formatearValor(valor) {
  if (Array.isArray(valor)) {
    return valor.length ? valor.join(', ') : '—';
  }

  const texto = String(valor ?? '').trim();
  return texto || '—';
}

async function verVersion(numero) {
  if (!respuestaId) {
    return;
  }

  try {
    const version = await obtenerJson(
      `${API_VERSIONES}/${respuestaId}/versiones/${numero}`,
    );
    const preguntas = Array.isArray(version.preguntas)
      ? version.preguntas
      : [];
    const respuestas = new Map(
      (version.respuestas ?? []).map((item) => [
        String(item.pregunta_id),
        item.valor,
      ]),
    );
    const filas = preguntas
      .map(
        (pregunta) => `
          <tr>
            <th scope="row">${escapar(pregunta.enunciado)}</th>
            <td>${escapar(
              formatearValor(respuestas.get(String(pregunta.id))),
            )}</td>
          </tr>
        `,
      )
      .join('');

    detalle.innerHTML = `
      <h3 class="tarjeta-titulo">Versión v${escapar(version.numero)}</h3>
      <p class="panel-apoyo">
        ${escapar(version.estado)} · ${escapar(formatearFecha(version.fecha))}
        · ${escapar(version.autor || 'Sin autor')}
        · ${escapar(version.observacion || 'Sin comentario')}
      </p>
      <div class="table-responsive">
        <table class="table table-sm align-middle mb-0">
          <thead>
            <tr>
              <th scope="col">Pregunta</th>
              <th scope="col">Respuesta</th>
            </tr>
          </thead>
          <tbody>
            ${
              filas ||
              '<tr><td colspan="2" class="text-center text-muted py-3">La versión no tiene respuestas registradas.</td></tr>'
            }
          </tbody>
        </table>
      </div>
    `;
    detalle.classList.remove('d-none');
  } catch (error) {
    detalle.textContent = error.message;
    detalle.classList.remove('d-none');
  }
}

async function cargar() {
  if (!censoId) {
    mensaje('Selecciona un censo desde el expediente.');
    return;
  }

  try {
    const censo = await obtenerJson(
      `${API_CENSOS}/${encodeURIComponent(censoId)}`,
    );
    const respuestas = await obtenerJson(API_RESPUESTAS);
    const centro = await obtenerCentroSesion();

    if (!centro) {
      mensaje('No se pudo identificar tu centro.');
      return;
    }

    const respuesta = respuestas.find(
      (item) =>
        item.codigoCenso === censo.codigo &&
        esCentroDeRespuesta(item, centro),
    );

    if (!respuesta) {
      mensaje('No hay un formulario asociado a este censo.');
      return;
    }

    respuestaId = respuesta.id ?? respuesta._id;
    titulo.textContent = `${censo.nombre} · ${
      respuesta.codigoPresupuestario ?? respuestaId
    }`;

    const versiones = await obtenerJson(
      `${API_VERSIONES}/${respuestaId}/versiones`,
    );

    if (!Array.isArray(versiones)) {
      throw new Error('Respuesta inválida del servidor');
    }

    renderVersiones(versiones);
  } catch (error) {
    titulo.textContent = 'Historial de versiones no disponible';
    mensaje(escapar(error.message));
  }
}

tbody.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button[data-numero]');

  if (boton) {
    verVersion(Number(boton.dataset.numero));
  }
});

cargar();
