"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ENTIDAD_EVENTO = exports.ESTADO_OBSERVACION = exports.TIPO_DATO = exports.TIPO_PREGUNTA = exports.ESTADO_RESPUESTA = exports.ESTADO_FORMULARIO = exports.ESTADO_CENSO = exports.ESTADO_USUARIO = exports.ROL_USUARIO = void 0;
exports.ROL_USUARIO = [
    'ADMINISTRADOR_GENERAL',
    'COLABORADOR_SEGUIMIENTO',
    'ENCARGADO',
];
exports.ESTADO_USUARIO = ['ACTIVO', 'INACTIVO'];
exports.ESTADO_CENSO = ['ABIERTO', 'PAUSADO', 'CERRADO'];
exports.ESTADO_FORMULARIO = [
    'BORRADOR',
    'EN_REVISION',
    'SUBSANAR',
    'ACEPTADO',
    'FINALIZADO',
];
exports.ESTADO_RESPUESTA = exports.ESTADO_FORMULARIO;
exports.TIPO_PREGUNTA = ['UNICA', 'MULTIPLE', 'DESCRIPCION'];
exports.TIPO_DATO = ['TEXTO', 'NUMERO'];
exports.ESTADO_OBSERVACION = ['PENDIENTE', 'CORREGIDA'];
exports.ENTIDAD_EVENTO = [
    'USUARIO',
    'CENTRO',
    'CENSO',
    'FORMULARIO',
    'RESPUESTA',
    'SESION',
];
//# sourceMappingURL=estados.js.map