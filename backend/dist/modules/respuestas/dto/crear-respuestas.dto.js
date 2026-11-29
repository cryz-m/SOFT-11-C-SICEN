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
exports.AceptarRespuestaDto = exports.EnviarRespuestaDto = exports.GuardarRespuestaDto = exports.RespuestaEmbebidaDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class RespuestaEmbebidaDto {
    pregunta_id;
    tipo;
    valor;
    actualizado_en;
}
exports.RespuestaEmbebidaDto = RespuestaEmbebidaDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], RespuestaEmbebidaDto.prototype, "pregunta_id", void 0);
__decorate([
    (0, class_validator_1.IsIn)(['UNICA', 'MULTIPLE', 'DESCRIPCION']),
    __metadata("design:type", String)
], RespuestaEmbebidaDto.prototype, "tipo", void 0);
__decorate([
    (0, class_validator_1.Allow)(),
    __metadata("design:type", Object)
], RespuestaEmbebidaDto.prototype, "valor", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], RespuestaEmbebidaDto.prototype, "actualizado_en", void 0);
class GuardarRespuestaDto {
    respuestas;
    origen;
}
exports.GuardarRespuestaDto = GuardarRespuestaDto;
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => RespuestaEmbebidaDto),
    __metadata("design:type", Array)
], GuardarRespuestaDto.prototype, "respuestas", void 0);
__decorate([
    (0, class_validator_1.IsIn)(['AUTO', 'MANUAL']),
    __metadata("design:type", String)
], GuardarRespuestaDto.prototype, "origen", void 0);
class EnviarRespuestaDto {
}
exports.EnviarRespuestaDto = EnviarRespuestaDto;
class AceptarRespuestaDto {
}
exports.AceptarRespuestaDto = AceptarRespuestaDto;
//# sourceMappingURL=crear-respuestas.dto.js.map