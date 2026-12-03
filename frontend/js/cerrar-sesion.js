(function () {
  'use strict';

  function finalizar() {
    sessionStorage.removeItem('sicen_token');
    sessionStorage.removeItem('sicen_usuario');
    window.location.replace('../login.html');
  }

  function cerrar(evento) {
    evento.preventDefault();

    const token = sessionStorage.getItem('sicen_token');

    if (!token) {
      finalizar();
      return;
    }

    apiFetch(apiUrl('/auth/logout'), {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
      .catch(() => undefined)
      .finally(finalizar);
  }

  document.addEventListener('DOMContentLoaded', () => {
    document
      .querySelectorAll('[data-cerrar-sesion]')
      .forEach((enlace) => enlace.addEventListener('click', cerrar));
  });
})();
