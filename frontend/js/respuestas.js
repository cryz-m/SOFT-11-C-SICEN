const API_RESPUESTAS = 'http://localhost:3000/respuestas';

document.addEventListener('DOMContentLoaded', () => {
  cargarRespuestas();
  configurarFormularioEnvio();
});

async function cargarRespuestas() {
  try {
    const respuesta = await fetch(API_RESPUESTAS);
    const lista = await respuesta.json();

    const tbody = document.querySelector('table tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (lista.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center text-muted py-3">
            No hay formularios remitidos registrados.
          </td>
        </tr>
      `;
      return;
    }

    lista.forEach((item) => {
      let claseBadge = 'estado-pendiente';
      if (item.estado === 'Aceptado') claseBadge = 'estado-aceptado';
      if (item.estado === 'Subsanar') claseBadge = 'estado-subsanar';
      if (item.estado === 'Finalizado') claseBadge = 'estado-finalizado';

      tbody.innerHTML += `
        <tr>
          <th scope="row">${item.codigoPresupuestario}</th>
          <td>${item.centroEducativo}</td>
          <td>${item.formulario}</td>
          <td>${item.fechaEnvio}</td>
          <td>
            <span class="badge estado-badge ${claseBadge}">${item.estado}</span>
          </td>
          <td>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-sm btn-outline-success" onclick="revisarRespuesta('${item.id}', 'Aceptado')">
                Aceptar
              </button>
              <button type="button" class="btn btn-sm btn-outline-warning" onclick="solicitarSubsanacion('${item.id}')">
                Subsanar
              </button>
            </div>
          </td>
        </tr>
      `;
    });
  } catch (error) {
    console.error('Error al cargar las respuestas:', error);
  }
}


async function revisarRespuesta(id, nuevoEstado, observacion = '') {
  try {
    const respuesta = await fetch(`${API_RESPUESTAS}/${id}/revision`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: nuevoEstado, observacion }),
    });

    if (respuesta.ok) {
      cargarRespuestas();
    }
  } catch (error) {
    console.error('Error al actualizar revisión:', error);
  }
}

function solicitarSubsanacion(id) {
  const observacion = prompt('Escribe la observación de corrección para el Encargado:');
  if (observacion !== null && observacion.trim() !== '') {
    revisarRespuesta(id, 'Subsanar', observacion.trim());
  }
}


function configurarFormularioEnvio() {
  const form = document.querySelector('form[data-tipo="envio-censo"]');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const datosFormulario = Object.fromEntries(formData.entries());

    const payload = {
      codigoCenso: datosFormulario.codigoCenso || 'CEN-2026-01',
      centroEducativo: datosFormulario.centroEducativo || 'Centro Educativo MEP',
      codigoPresupuestario: datosFormulario.codigoPresupuestario || '0000',
      formulario: datosFormulario.formulario || 'MOD-01 · Matrícula',
      datos: datosFormulario,
    };

    const respuesta = await fetch(API_RESPUESTAS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (respuesta.ok) {
      alert('Formulario remitido correctamente.');
      form.reset();
    }
  });
}