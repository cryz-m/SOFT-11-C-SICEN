(function () {
  const datos = sessionStorage.getItem('sicen_usuario');
  const token = sessionStorage.getItem('sicen_token');
  let usuario = null;

  if (datos) {
    try {
      usuario = JSON.parse(datos);
    } catch {
      usuario = null;
    }
  }

  const ruta = window.location.pathname;
  let requerido = null;

  if (ruta.includes('/administrador-general/')) {
    requerido = 'ADMINISTRADOR_GENERAL';
  } else if (ruta.includes('/colaborador-seguimiento/')) {
    requerido = 'COLABORADOR_SEGUIMIENTO';
  } else if (ruta.includes('/encargado/')) {
    requerido = 'ENCARGADO';
  }

  if (!requerido) {
    return;
  }

  if (!usuario || !token || usuario.rol !== requerido) {
    window.location.replace('../login.html');
  }
})();
