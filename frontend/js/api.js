const API_BASE = window.SICEN_CONFIG?.API_BASE ?? '/api/v1';

function parseBody(texto) {
  if (!texto) {
    return null;
  }

  try {
    return JSON.parse(texto);
  } catch {
    return texto;
  }
}

function mensajeDeError(datos, estado) {
  if (datos && typeof datos === 'object' && datos.message) {
    return Array.isArray(datos.message)
      ? datos.message.join('. ')
      : datos.message;
  }

  return `Error ${estado}`;
}

async function solicitar(ruta, opciones = {}) {
  const { metodo = 'GET', cuerpo, cabeceras = {} } = opciones;
  const configuracion = {
    method: metodo,
    headers: {
      Accept: 'application/json',
      ...cabeceras,
    },
  };

  if (cuerpo !== undefined) {
    configuracion.headers['Content-Type'] = 'application/json';
    configuracion.body = JSON.stringify(cuerpo);
  }

  const respuesta = await window.apiFetch(
    `${API_BASE}${ruta}`,
    configuracion,
  );
  const datos = parseBody(await respuesta.text());

  if (!respuesta.ok) {
    const error = new Error(mensajeDeError(datos, respuesta.status));
    error.estado = respuesta.status;
    error.datos = datos;
    throw error;
  }

  return datos;
}

export const api = {
  get: (ruta) => solicitar(ruta),
  post: (ruta, cuerpo) => solicitar(ruta, { metodo: 'POST', cuerpo }),
  patch: (ruta, cuerpo) => solicitar(ruta, { metodo: 'PATCH', cuerpo }),
  delete: (ruta) => solicitar(ruta, { metodo: 'DELETE' }),
};

export { API_BASE };
