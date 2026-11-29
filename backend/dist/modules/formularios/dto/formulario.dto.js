"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DuplicarFormularioDto = exports.UpdateFormularioDto = exports.CreateFormularioDto = exports.PreguntaDto = exports.ValidacionesDto = void 0;
class ValidacionesDto {
    min;
    max;
    minSeleccion;
    maxSeleccion;
    patron;
    tipo_dato;
}
exports.ValidacionesDto = ValidacionesDto;
class PreguntaDto {
    id;
    codigo;
    tipo;
    enunciado;
    opciones;
    obligatoria;
    orden;
    validaciones;
}
exports.PreguntaDto = PreguntaDto;
class CreateFormularioDto {
    codigo;
    nombre;
    version;
    estado;
    preguntas;
    es_plantilla;
    creado_por;
}
exports.CreateFormularioDto = CreateFormularioDto;
class UpdateFormularioDto {
    codigo;
    nombre;
    version;
    estado;
    preguntas;
    es_plantilla;
}
exports.UpdateFormularioDto = UpdateFormularioDto;
class DuplicarFormularioDto {
    codigo;
    nombre;
    creado_por;
    es_plantilla;
}
exports.DuplicarFormularioDto = DuplicarFormularioDto;
//# sourceMappingURL=formulario.dto.js.map