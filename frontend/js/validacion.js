(function (global) {
  'use strict';

  var REGLAS = {
    correo: { requerido: true, tipo: 'email' },
    contrasena: { requerido: true },
    'usuario-nombre': { requerido: true, minLength: 2, maxLength: 100 },
    'usuario-correo': { requerido: true, tipo: 'email' },
    'usuario-password': { requerido: true, minLength: 8 },
    'usuario-rol': { requerido: true, tipo: 'select' },
    'editar-usuario-nombre': { requerido: true, minLength: 2, maxLength: 100 },
    'editar-usuario-correo': { requerido: true, tipo: 'email' },
    'editar-usuario-password': { minLength: 8 },
    'editar-usuario-rol': { requerido: true, tipo: 'select' },
    'crear-codigo': { requerido: true, minLength: 1, maxLength: 50 },
    'crear-nombre': { requerido: true, minLength: 3, maxLength: 150 },
    'crear-pregunta': { requerido: true, minLength: 3, maxLength: 500 },
    'duplicar-plantilla': { requerido: true, tipo: 'select' },
    'duplicar-codigo': { requerido: true, minLength: 1, maxLength: 50 },
    'duplicar-nombre': { requerido: true, minLength: 3, maxLength: 150 },
    'editar-codigo': { requerido: true, minLength: 1, maxLength: 50 },
    'editar-nombre': { requerido: true, minLength: 3, maxLength: 150 },
    'editar-version': { requerido: true, tipo: 'entero', min: 1 },
    'editar-estado': { requerido: true, tipo: 'select' },
    'censo-nombre': { requerido: true, minLength: 3, maxLength: 150 },
    'censo-oferta': { requerido: true, tipo: 'select' },
    'censo-formulario': { requerido: true, tipo: 'select' },
    'censo-apertura': { requerido: true, tipo: 'fecha' },
    'censo-cierre': { requerido: true, tipo: 'fecha', mayorQue: 'censo-apertura' },
    'censo-estado': { requerido: true, tipo: 'select' },
    'p3-docentes': { requerido: true, tipo: 'entero', min: 0 },
    'p4-observaciones': { maxLength: 500 },
    'corte-fecha': { requerido: true, tipo: 'fecha' },
    desde: { tipo: 'fecha' },
    hasta: { tipo: 'fecha', mayorQue: 'desde' },
  };

  var GRUPOS = [
    {
      selector: 'input[name="p1"]',
      min: 1,
      mensaje: 'Seleccione Sí o No.',
    },
    {
      selector: '#p2-manana, #p2-tarde, #p2-nocturna',
      min: 1,
      mensaje: 'Seleccione al menos una modalidad.',
    },
  ];

  function agregarError(campo, mensaje) {
    campo.classList.add('is-invalid');
    campo.setAttribute('aria-invalid', 'true');

    var error = document.createElement('p');
    error.className = 'form-text text-danger';
    error.setAttribute('data-error-validacion', 'true');
    error.textContent = mensaje;
    campo.insertAdjacentElement('afterend', error);
  }

  function agregarErrorGrupo(contenedor, mensaje) {
    var error = document.createElement('p');
    error.className = 'form-text text-danger';
    error.setAttribute('data-error-validacion', 'true');
    error.textContent = mensaje;
    contenedor.append(error);
  }

  function validarCampo(campo, regla, form) {
    var valor = String(campo.value == null ? '' : campo.value).trim();
    var requerido =
      regla.requerido === undefined ? campo.required : regla.requerido;

    if (requerido && !valor) {
      agregarError(campo, regla.mensaje || 'Campo obligatorio.');
      return false;
    }

    if (!valor && !requerido) {
      return true;
    }

    var tipo =
      regla.tipo ||
      (campo.type === 'email'
        ? 'email'
        : campo.type === 'number'
          ? 'decimal'
          : campo.type === 'date'
            ? 'fecha'
            : 'texto');

    if (tipo === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
      agregarError(campo, 'Ingrese un correo válido.');
      return false;
    }

    if (tipo === 'entero' && !/^-?\d+$/.test(valor)) {
      agregarError(campo, 'Ingrese un número entero.');
      return false;
    }

    if (tipo === 'decimal' && !/^-?\d+(\.\d+)?$/.test(valor)) {
      agregarError(campo, 'Ingrese un número válido.');
      return false;
    }

    if (tipo === 'fecha' && !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
      agregarError(campo, 'Ingrese una fecha válida.');
      return false;
    }

    if (
      campo.tagName === 'SELECT' &&
      requerido &&
      /^seleccione/i.test(valor)
    ) {
      agregarError(campo, regla.mensaje || 'Seleccione una opción.');
      return false;
    }

    var minLength =
      regla.minLength === undefined
        ? campo.minLength > 0
          ? campo.minLength
          : null
        : regla.minLength;

    if (minLength && valor.length < minLength) {
      agregarError(campo, 'Mínimo ' + minLength + ' caracteres.');
      return false;
    }

    var maxLength =
      regla.maxLength === undefined
        ? campo.maxLength > 0
          ? campo.maxLength
          : null
        : regla.maxLength;

    if (maxLength && valor.length > maxLength) {
      agregarError(campo, 'Máximo ' + maxLength + ' caracteres.');
      return false;
    }

    var min =
      regla.min === undefined
        ? campo.min !== ''
          ? Number(campo.min)
          : null
        : regla.min;

    if (min !== null && Number(valor) < min) {
      agregarError(campo, 'El valor mínimo es ' + min + '.');
      return false;
    }

    var max =
      regla.max === undefined
        ? campo.max !== ''
          ? Number(campo.max)
          : null
        : regla.max;

    if (max !== null && Number(valor) > max) {
      agregarError(campo, 'El valor máximo es ' + max + '.');
      return false;
    }

    if (regla.mayorQue) {
      var otro = form.querySelector('#' + regla.mayorQue);

      if (otro && otro.value && valor < otro.value) {
        agregarError(campo, 'Debe ser mayor o igual que el campo anterior.');
        return false;
      }
    }

    if (regla.validar) {
      var resultado = regla.validar(valor, campo, form);

      if (resultado !== true) {
        agregarError(
          campo,
          typeof resultado === 'string' ? resultado : 'Valor inválido.',
        );
        return false;
      }
    }

    return true;
  }

  function validarGrupos(form) {
    var valido = true;

    GRUPOS.forEach(function (grupo) {
      var campos = form.querySelectorAll(grupo.selector);

      if (campos.length === 0) {
        return;
      }

      var seleccionados = 0;

      campos.forEach(function (campo) {
        if (campo.checked) {
          seleccionados += 1;
        }
      });

      if (seleccionados < grupo.min) {
        var contenedor =
          campos[0].closest('fieldset') || campos[0].parentElement;
        agregarErrorGrupo(contenedor, grupo.mensaje);
        valido = false;
      }
    });

    return valido;
  }

  function validar(form) {
    form.noValidate = true;
    form
      .querySelectorAll('[data-error-validacion]')
      .forEach(function (error) {
        error.remove();
      });
    form.querySelectorAll('.is-invalid').forEach(function (campo) {
      campo.classList.remove('is-invalid');
      campo.removeAttribute('aria-invalid');
    });

    var valido = true;
    var primerCampo = null;

    form.querySelectorAll('input, select, textarea').forEach(function (campo) {
      if (
        campo.type === 'hidden' ||
        campo.type === 'submit' ||
        campo.type === 'button' ||
        campo.type === 'radio' ||
        campo.type === 'checkbox' ||
        campo.disabled
      ) {
        return;
      }

      var regla = REGLAS[campo.id] || REGLAS[campo.name] || {};

      if (!validarCampo(campo, regla, form)) {
        valido = false;
        if (!primerCampo) {
          primerCampo = campo;
        }
      }
    });

    if (!validarGrupos(form)) {
      valido = false;
    }

    if (!valido && primerCampo) {
      primerCampo.focus({ preventScroll: true });
      primerCampo.scrollIntoView({ block: 'center' });
    }

    return valido;
  }
  // prevenir todos los default
  document.addEventListener(
    'submit',
    function (evento) {
      var form = evento.target;

      if (!form || form.tagName !== 'FORM') {
        return;
      }

      if (!validar(form)) {
        evento.preventDefault();
        evento.stopImmediatePropagation();
      }
    },
    true,
  );

  document.addEventListener(
    'click',
    function (evento) {
      var objetivo = evento.target;
      var boton =
        objetivo && objetivo.closest
          ? objetivo.closest('form button, form input[type="submit"]')
          : null;

      if (!boton || boton.type === 'submit') {
        return;
      }

      if (
        boton.hasAttribute('data-bs-dismiss') ||
        boton.hasAttribute('data-no-validar')
      ) {
        return;
      }

      if (boton.getAttribute('data-bs-toggle') === 'tab') {
        return;
      }

      var form = boton.closest('form');

      if (!form) {
        return;
      }

      if (!validar(form)) {
        evento.preventDefault();
        evento.stopImmediatePropagation();
      }
    },
    true,
  );

  global.Validacion = { validar: validar };
})(window);
