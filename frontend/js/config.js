(function (global) {
  'use strict';

  const config = global.SICEN_CONFIG || {};
  const host = global.location.hostname;
  const port = global.location.port;
  const esLocal = host === 'localhost' || host === '127.0.0.1';
  const esArchivo = global.location.protocol === 'file:';

  const basePorDefecto =
    esArchivo || (esLocal && port !== '3000')
      ? 'http://localhost:3000/api/v1'
      : '/api/v1';

  const base = String(config.API_BASE || basePorDefecto).replace(/\/+$/, '');

  global.SICEN_CONFIG = Object.assign({}, config, { API_BASE: base });
  global.apiUrl = function (ruta) {
    const limpia = String(ruta || '');
    return base + (limpia.startsWith('/') ? limpia : '/' + limpia);
  };
  global.apiFetch = async function (url, opciones = {}) {
    const token = sessionStorage.getItem('sicen_token');
    const cabeceras = Object.assign({}, opciones.headers || {});

    if (token && !cabeceras.Authorization) {
      cabeceras.Authorization = `Bearer ${token}`;
    }

    const respuesta = await fetch(
      url,
      Object.assign({}, opciones, { headers: cabeceras }),
    );

    if (
      respuesta.status === 401 &&
      token &&
      !global.location.pathname.endsWith('/login.html')
    ) {
      sessionStorage.removeItem('sicen_token');
      sessionStorage.removeItem('sicen_usuario');
      global.location.replace('/login.html');
    }

    return respuesta;
  };
})(window);
