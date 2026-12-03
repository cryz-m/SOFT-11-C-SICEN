import { api } from './api.js';

const CLAVE_SESION = 'sicen_usuario';
const CLAVE_TOKEN = 'sicen_token';

export async function iniciarSesion(correo, password) {
  const { token, usuario } = await api.post('/auth/login', {
    correo,
    password,
  });

  sessionStorage.setItem(CLAVE_TOKEN, token);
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

  const token = sessionStorage.getItem(CLAVE_TOKEN);

  if (
    !usuario ||
    !token ||
    (roles.length > 0 && !roles.includes(usuario.rol))
  ) {
    window.location.replace(loginUrl);
    return null;
  }

  return usuario;
}

export async function cerrarSesion(loginUrl = '../login.html') {
  try {
    await api.post('/auth/logout');
  } finally {
    sessionStorage.removeItem(CLAVE_TOKEN);
    sessionStorage.removeItem(CLAVE_SESION);
    window.location.replace(loginUrl);
  }
}
