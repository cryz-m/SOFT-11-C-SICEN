import { iniciarSesion } from './auth.js';

const RUTAS_POR_ROL = {
  ADMINISTRADOR_GENERAL: 'administrador-general/reportes-consolidados.html',
  COLABORADOR_SEGUIMIENTO:
    'colaborador-seguimiento/centros-asignados.html',
  ENCARGADO: 'encargado/expediente-centro.html',
};

const formulario = document.getElementById('form-login');
const error = document.getElementById('error-login');
const boton = formulario.querySelector('button[type="submit"]');

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  error.classList.add('d-none');
  boton.disabled = true;

  const datos = new FormData(formulario);

  try {
    const usuario = await iniciarSesion(
      String(datos.get('correo') ?? '').trim(),
      String(datos.get('contrasena') ?? ''),
    );

    window.location.href = RUTAS_POR_ROL[usuario.rol] ?? 'router.html';
  } catch (fallo) {
    error.textContent = fallo.message || 'No se pudo iniciar sesión';
    error.classList.remove('d-none');
    boton.disabled = false;
  }
});
