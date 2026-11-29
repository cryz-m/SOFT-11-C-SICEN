import { api } from './api.js';

const CLAVE_SESION = 'sicen_usuario';

export async function iniciarSesion(correo, password) {
  const usuario = await api.post('/auth/login', { correo, password });
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
  return usuario;
}

export function usuarioActual() {
  const datos = sessionStorage.getItem(CLAVE_SESION);

  if (!datos) {
    return null;
  }

  try {
    return JSON.parse(datos);
  } catch {
    sessionStorage.removeItem(CLAVE_SESION);
    return null;
  }
}

export function exigirSesion(roles = [], loginUrl = '../login.html') {
  const usuario = usuarioActual();

  if (!usuario || (roles.length > 0 && !roles.includes(usuario.rol))) {
    window.location.replace(loginUrl);
    return null;
  }

  return usuario;
}

export async function cerrarSesion(loginUrl = '../login.html') {
  const usuario = usuarioActual();

  try {
    if (usuario?._id) {
      await api.post(
        `/auth/logout?usuario_id=${encodeURIComponent(usuario._id)}`,
      );
    }
  } finally {
    sessionStorage.removeItem(CLAVE_SESION);
    window.location.replace(loginUrl);
  }
}
