const API_URL = '/api/v1/censos';

function sesionActual() {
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

document.addEventListener('DOMContentLoaded', () => {
  const sesion = sesionActual();

  if (!sesion || sesion.rol !== 'ADMINISTRADOR_GENERAL') {
    window.location.replace('../login.html');
    return;
  }

  cargarCensos();
  configurarEventos();
});


async function cargarCensos() {
  try {
    const respuesta = await fetch(API_URL);
    const censos = await respuesta.json();

    const tbody = document.querySelector('table tbody');
    const selectEstado = document.getElementById('censo-estado');

    tbody.innerHTML = '';
    selectEstado.innerHTML = '';

    censos.forEach((censo) => {
      const id = censo._id ?? censo.id;
      const estado = String(censo.estado ?? '').toUpperCase();
      const oferta = Array.isArray(censo.ofertas)
        ? censo.ofertas.join(', ')
        : (censo.oferta ?? '');
      const apertura = String(
        censo.fecha_apertura ?? censo.apertura ?? '',
      ).slice(0, 10);
      const cierre = String(
        censo.fecha_cierre ?? censo.cierre ?? '',
      ).slice(0, 10);

      let claseBadge = 'estado-aceptado';
      let icono = 'bi-unlock';
      if (estado === 'PAUSADO') {
        claseBadge = 'estado-pendiente';
        icono = 'bi-pause-circle';
      } else if (estado === 'CERRADO') {
        claseBadge = 'estado-finalizado';
        icono = 'bi-lock';
      }

      tbody.innerHTML += `
        <tr>
          <th scope="row">${censo.codigo}</th>
          <td>${censo.nombre}</td>
          <td>${oferta}</td>
          <td>${apertura}</td>
          <td>${cierre}</td>
          <td>
            <span class="badge estado-badge ${claseBadge}">
              <i class="bi ${icono}" aria-hidden="true"></i> ${estado}
            </span>
          </td>
        </tr>
      `;

      selectEstado.innerHTML += `
        <option value="${id}">${censo.codigo} · ${censo.nombre} (${estado})</option>
      `;
    });
  } catch (error) {
    console.error('Error al cargar los censos:', error);
  }
}

function configurarEventos() {
  
  const btnConfirmarGuardar = document.querySelector('#modal-guardar-censo .btn-primary');
  btnConfirmarGuardar.addEventListener('click', async () => {
    const nuevoCenso = {
      nombre: document.getElementById('censo-nombre').value,
      oferta: document.getElementById('censo-oferta').value,
      formulario: document.getElementById('censo-formulario').value,
      apertura: document.getElementById('censo-apertura').value,
      cierre: document.getElementById('censo-cierre').value,
    };

    const respuesta = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevoCenso),
    });

    if (respuesta.ok) {
      cerrarModal('modal-guardar-censo');
      cargarCensos(); 
    }
  })

  document.querySelector('#modal-abrir-censo .btn-primary').addEventListener('click', () => actualizarEstado('ABIERTO', 'modal-abrir-censo'));
  document.querySelector('#modal-pausar-censo .btn-primary').addEventListener('click', () => actualizarEstado('PAUSADO', 'modal-pausar-censo'));
  document.querySelector('#modal-cerrar-censo .btn-danger').addEventListener('click', () => actualizarEstado('CERRADO', 'modal-cerrar-censo'));
}


async function actualizarEstado(nuevoEstado, idModal) {
  const idCenso = document.getElementById('censo-estado').value;
  const accion = {
    ABIERTO: 'abrir',
    PAUSADO: 'pausar',
    CERRADO: 'cerrar',
  }[nuevoEstado];

  if (!accion) {
    return;
  }

  const respuesta = await fetch(`${API_URL}/${idCenso}/${accion}`, {
    method: 'POST',
  });

  if (respuesta.ok) {
    cerrarModal(idModal);
    cargarCensos();
  }
}

function cerrarModal(idModal) {
  const elementoModal = document.getElementById(idModal);
  const instancia = bootstrap.Modal.getInstance(elementoModal);
  if (instancia) instancia.hide();
}