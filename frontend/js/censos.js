const API_URL = 'http://localhost:3000/censos';


document.addEventListener('DOMContentLoaded', () => {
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
      
      let claseBadge = 'estado-aceptado';
      let icono = 'bi-unlock';
      if (censo.estado === 'Pausado') {
        claseBadge = 'estado-pendiente';
        icono = 'bi-pause-circle';
      } else if (censo.estado === 'Cerrado') {
        claseBadge = 'estado-finalizado';
        icono = 'bi-lock';
      }

      tbody.innerHTML += `
        <tr>
          <th scope="row">${censo.codigo}</th>
          <td>${censo.nombre}</td>
          <td>${censo.oferta}</td>
          <td>${censo.apertura}</td>
          <td>${censo.cierre}</td>
          <td>
            <span class="badge estado-badge ${claseBadge}">
              <i class="bi ${icono}" aria-hidden="true"></i> ${censo.estado}
            </span>
          </td>
        </tr>
      `;

      selectEstado.innerHTML += `
        <option value="${censo.id}">${censo.codigo} · ${censo.nombre} (${censo.estado})</option>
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

  document.querySelector('#modal-abrir-censo .btn-primary').addEventListener('click', () => actualizarEstado('Abierto', 'modal-abrir-censo'));
  document.querySelector('#modal-pausar-censo .btn-primary').addEventListener('click', () => actualizarEstado('Pausado', 'modal-pausar-censo'));
  document.querySelector('#modal-cerrar-censo .btn-danger').addEventListener('click', () => actualizarEstado('Cerrado', 'modal-cerrar-censo'));
}


async function actualizarEstado(nuevoEstado, idModal) {
  const idCenso = document.getElementById('censo-estado').value;

  const respuesta = await fetch(`${API_URL}/${idCenso}/estado`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estado: nuevoEstado }),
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