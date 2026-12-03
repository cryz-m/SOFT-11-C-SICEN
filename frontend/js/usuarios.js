import { api } from './api.js';
import { exigirSesion } from './auth.js';

const ETIQUETAS_ROL = {
  ADMINISTRADOR_GENERAL: 'Administrador General',
  COLABORADOR_SEGUIMIENTO: 'Colaborador de Seguimiento',
  ENCARGADO: 'Encargado',
};

const REEMPLAZOS_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

let usuarios = [];
let centros = [];
let circuitos = [];
let usuarioEstado = null;

const tbody = document.getElementById('tabla-usuarios');
const mensajeUsuarios = document.getElementById('mensaje-usuarios');
const formRegistrar = document.getElementById('form-registrar-usuario');
const mensajeRegistro = document.getElementById('mensaje-registro');
const selectRol = document.getElementById('usuario-rol');
const selectCentros = document.getElementById('usuario-centros');
const formEditar = document.getElementById('form-editar-usuario');
const mensajeEdicion = document.getElementById('mensaje-edicion');
const selectRolEditar = document.getElementById('editar-usuario-rol');
const selectCentrosEditar = document.getElementById(
  'editar-usuario-centros',
);
const modalEditar = document.getElementById('modal-editar');
const modalEstado = document.getElementById('modal-estado');
const tituloEstado = document.getElementById('titulo-estado');
const textoEstado = document.getElementById('texto-estado');
const btnEstado = document.getElementById('btn-confirmar-estado');

function escapar(valor) {
  return String(valor ?? '').replace(
    /[&<>"']/g,
    (caracter) => REEMPLAZOS_HTML[caracter],
  );
}

function mostrar(elemento, texto, tipo = 'info') {
  elemento.textContent = texto;
  elemento.className = `alert alert-${tipo} mt-3`;
  elemento.classList.toggle('d-none', !texto);
}

function idDe(usuario) {
  return usuario._id ?? usuario.id;
}

function idsAsignacion(usuario) {
  if (usuario.rol === 'ENCARGADO') {
    return usuario.centro_id ? [String(usuario.centro_id)] : [];
  }

  if (usuario.rol === 'COLABORADOR_SEGUIMIENTO') {
    return (usuario.circuito_ids ?? []).map(String);
  }

  return [];
}

function textoAsignacion(usuario) {
  if (usuario.rol === 'ADMINISTRADOR_GENERAL') {
    return 'Todos los circuitos';
  }

  if (usuario.rol === 'ENCARGADO') {
    const centro = centros.find(
      (item) =>
        String(item._id ?? item.id) === String(usuario.centro_id ?? ''),
    );

    return centro
      ? `${centro.codigo} · ${centro.nombre}`
      : 'Sin centro asignado';
  }

  const ids = idsAsignacion(usuario);
  return ids.length > 0 ? ids.join(', ') : 'Sin circuitos asignados';
}

function llenarAsignacion(select, rol, seleccionados = []) {
  select.innerHTML = '';
  select.disabled = rol === 'ADMINISTRADOR_GENERAL';

  if (rol === 'ADMINISTRADOR_GENERAL') {
    return;
  }

  if (rol === 'ENCARGADO') {
    if (centros.length === 0) {
      const opcion = document.createElement('option');
      opcion.textContent = 'No hay centros registrados';
      opcion.disabled = true;
      select.append(opcion);
      return;
    }

    for (const centro of centros) {
      const opcion = document.createElement('option');
      opcion.value = String(centro._id ?? centro.id);
      opcion.textContent = `${centro.codigo} · ${centro.nombre}`;
      select.append(opcion);
    }
  } else if (rol === 'COLABORADOR_SEGUIMIENTO') {
    if (circuitos.length === 0) {
      const opcion = document.createElement('option');
      opcion.textContent = 'No hay circuitos registrados';
      opcion.disabled = true;
      select.append(opcion);
      return;
    }

    for (const circuito of circuitos) {
      const opcion = document.createElement('option');
      opcion.value = circuito;
      opcion.textContent = circuito;
      select.append(opcion);
    }
  }

  for (const opcion of select.options) {
    opcion.selected = seleccionados.includes(opcion.value);
  }
}

function render() {
  if (usuarios.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted py-3">
          No hay usuarios registrados.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = usuarios
    .map((usuario) => {
      const id = idDe(usuario);
      const estado = String(usuario.estado ?? '').toUpperCase();
      const activo = estado === 'ACTIVO';
      const rol = ETIQUETAS_ROL[usuario.rol] ?? usuario.rol ?? '';
      const claseEstado = activo ? 'estado-aceptado' : 'estado-finalizado';

      return `
        <tr>
          <th scope="row">${escapar(usuario.nombre)}</th>
          <td>${escapar(usuario.correo)}</td>
          <td>${escapar(rol)}</td>
          <td>${escapar(textoAsignacion(usuario))}</td>
          <td>
            <span class="badge estado-badge ${claseEstado}">
              ${escapar(estado)}
            </span>
          </td>
          <td>
            <button
              type="button"
              class="btn btn-outline-primary btn-sm me-1"
              data-accion="editar"
              data-id="${escapar(id)}"
            >
              Editar
            </button>
            <button
              type="button"
              class="btn btn-outline-${activo ? 'danger' : 'success'} btn-sm"
              data-accion="estado"
              data-id="${escapar(id)}"
              data-estado="${activo ? 'INACTIVO' : 'ACTIVO'}"
            >
              ${activo ? 'Desactivar' : 'Activar'}
            </button>
          </td>
        </tr>
      `;
    })
    .join('');
}

async function cargar() {
  const [listaUsuarios, listaCentros] = await Promise.all([
    api.get('/usuarios'),
    api.get('/centros'),
  ]);

  usuarios = Array.isArray(listaUsuarios) ? listaUsuarios : [];
  centros = Array.isArray(listaCentros) ? listaCentros : [];
  circuitos = [
    ...new Set(
      centros
        .map((centro) => String(centro.circuito ?? '').trim())
        .filter(Boolean),
    ),
  ].sort();

  llenarAsignacion(selectCentros, selectRol.value);
  llenarAsignacion(selectCentrosEditar, selectRolEditar.value);
  render();
}

function actualizarAsignacionPorRol(selectRolActual, selectAsignacionActual) {
  llenarAsignacion(selectAsignacionActual, selectRolActual.value);
}

function abrirEdicion(usuario) {
  formEditar.dataset.id = idDe(usuario);
  document.getElementById('editar-usuario-nombre').value =
    usuario.nombre ?? '';
  document.getElementById('editar-usuario-correo').value =
    usuario.correo ?? '';
  document.getElementById('editar-usuario-password').value = '';
  selectRolEditar.value = usuario.rol;
  llenarAsignacion(
    selectCentrosEditar,
    usuario.rol,
    idsAsignacion(usuario),
  );
  mostrar(mensajeEdicion, '');
  bootstrap.Modal.getOrCreateInstance(modalEditar).show();
}

function abrirEstado(usuario, estado) {
  usuarioEstado = { id: idDe(usuario), estado };
  const activar = estado === 'ACTIVO';

  tituloEstado.textContent = activar ? 'Activar usuario' : 'Desactivar usuario';
  textoEstado.textContent = activar
    ? 'El usuario podrá volver a iniciar sesión con sus credenciales.'
    : 'El usuario no podrá iniciar sesión. Sus datos se conservan.';
  btnEstado.textContent = activar ? 'Activar usuario' : 'Desactivar usuario';
  btnEstado.className = `btn ${activar ? 'btn-primary' : 'btn-danger'}`;

  bootstrap.Modal.getOrCreateInstance(modalEstado).show();
}

async function confirmarEstado() {
  if (!usuarioEstado) {
    return;
  }

  btnEstado.disabled = true;

  try {
    await api.patch(`/usuarios/${usuarioEstado.id}/estado`, {
      estado: usuarioEstado.estado,
    });
    bootstrap.Modal.getOrCreateInstance(modalEstado).hide();
    await cargar();
    mostrar(mensajeUsuarios, 'Estado actualizado.', 'success');
  } catch (error) {
    mostrar(mensajeUsuarios, error.message, 'danger');
  } finally {
    btnEstado.disabled = false;
  }
}

function centrosSeleccionados(select) {
  return Array.from(select.selectedOptions).map((opcion) => opcion.value);
}

function validarAsignacion(rol, seleccionados) {
  if (rol === 'ENCARGADO' && seleccionados.length !== 1) {
    return 'El Encargado requiere exactamente un centro.';
  }

  return '';
}

function payloadAsignacion(rol, seleccionados) {
  if (rol === 'ENCARGADO') {
    return { centro_id: seleccionados[0] };
  }

  if (rol === 'COLABORADOR_SEGUIMIENTO') {
    return { circuito_ids: seleccionados };
  }

  return {};
}

async function registrarUsuario(evento) {
  evento.preventDefault();

  const nombre = document.getElementById('usuario-nombre').value.trim();
  const correo = document.getElementById('usuario-correo').value.trim();
  const password = document.getElementById('usuario-password').value;
  const rol = selectRol.value;
  const seleccionados = centrosSeleccionados(selectCentros);
  const errorCentros = validarAsignacion(rol, seleccionados);

  if (errorCentros) {
    mostrar(mensajeRegistro, errorCentros, 'danger');
    return;
  }

  const payload = {
    nombre,
    correo,
    password,
    rol,
    ...payloadAsignacion(rol, seleccionados),
  };

  try {
    await api.post('/usuarios', payload);
    formRegistrar.reset();
    actualizarAsignacionPorRol(selectRol, selectCentros);
    await cargar();
    mostrar(mensajeRegistro, 'Usuario registrado.', 'success');
  } catch (error) {
    mostrar(mensajeRegistro, error.message, 'danger');
  }
}

async function editarUsuario(evento) {
  evento.preventDefault();

  const id = formEditar.dataset.id;
  const nombre = document.getElementById('editar-usuario-nombre').value.trim();
  const correo = document.getElementById('editar-usuario-correo').value.trim();
  const password = document.getElementById('editar-usuario-password').value;
  const rol = selectRolEditar.value;
  const seleccionados = centrosSeleccionados(selectCentrosEditar);
  const errorCentros = validarAsignacion(rol, seleccionados);

  if (errorCentros) {
    mostrar(mensajeEdicion, errorCentros, 'danger');
    return;
  }

  const payload = {
    nombre,
    correo,
    rol,
    ...payloadAsignacion(rol, seleccionados),
  };

  if (password) {
    payload.password = password;
  }

  try {
    await api.patch(`/usuarios/${id}`, payload);
    bootstrap.Modal.getOrCreateInstance(modalEditar).hide();
    await cargar();
    mostrar(mensajeUsuarios, 'Usuario actualizado.', 'success');
  } catch (error) {
    mostrar(mensajeEdicion, error.message, 'danger');
  }
}

function configurarEventos() {
  formRegistrar.addEventListener('submit', registrarUsuario);
  formEditar.addEventListener('submit', editarUsuario);
  btnEstado.addEventListener('click', confirmarEstado);

  selectRol.addEventListener('change', () =>
    actualizarAsignacionPorRol(selectRol, selectCentros),
  );
  selectRolEditar.addEventListener('change', () =>
    actualizarAsignacionPorRol(selectRolEditar, selectCentrosEditar),
  );

  tbody.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button[data-accion]');

    if (!boton) {
      return;
    }

    const usuario = usuarios.find(
      (item) => String(idDe(item)) === boton.dataset.id,
    );

    if (!usuario) {
      return;
    }

    if (boton.dataset.accion === 'editar') {
      abrirEdicion(usuario);
    }

    if (boton.dataset.accion === 'estado') {
      abrirEstado(usuario, boton.dataset.estado);
    }
  });
}

async function iniciar() {
  configurarEventos();

  try {
    await cargar();
  } catch (error) {
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center text-muted py-3">
            ${escapar(error.message)}
          </td>
        </tr>
      `;
    }

    mostrar(mensajeUsuarios, error.message, 'danger');
  }
}

const sesion = exigirSesion(['ADMINISTRADOR_GENERAL'], '../login.html');

if (sesion) {
  iniciar();
}
