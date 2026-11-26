"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CrearEventoDto = exports.TipoEntidad = void 0;
const class_validator_1 = require("class-validator");
var TipoEntidad;
(function (TipoEntidad) {
    TipoEntidad["USUARIO"] = "USUARIO";
    TipoEntidad["CENTRO"] = "CENTRO";
    TipoEntidad["CENSO"] = "CENSO";
    TipoEntidad["FORMULARIO"] = "FORMULARIO";
    TipoEntidad["RESPUESTA"] = "RESPUESTA";
    TipoEntidad["SESION"] = "SESION";
})(TipoEntidad || (exports.TipoEntidad = TipoEntidad = {}));
class CrearEventoDto {
    actor_id;
    actor_nombre;
    accion;
    entidad;
    entidad_id;
    centro_id;
    censo_id;
    detalle;
}
exports.CrearEventoDto = CrearEventoDto;
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CrearEventoDto.prototype, "actor_id", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(2, 100),
    __metadata("design:type", String)
], CrearEventoDto.prototype, "actor_nombre", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(2, 100),
    __metadata("design:type", String)
], CrearEventoDto.prototype, "accion", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(TipoEntidad),
    __metadata("design:type", String)
], CrearEventoDto.prototype, "entidad", void 0);
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CrearEventoDto.prototype, "entidad_id", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CrearEventoDto.prototype, "centro_id", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CrearEventoDto.prototype, "censo_id", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], CrearEventoDto.prototype, "detalle", void 0);
//# sourceMappingURL=hsitorial.schemas.js.map