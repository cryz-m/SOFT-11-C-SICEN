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
exports.PreguntaSchema = exports.Pregunta = exports.ValidacionesSchema = exports.Validaciones = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const estados_1 = require("../../../common/estados");
let Validaciones = class Validaciones {
    min;
    max;
    minSeleccion;
    maxSeleccion;
    patron;
    tipo_dato;
};
exports.Validaciones = Validaciones;
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], Validaciones.prototype, "min", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], Validaciones.prototype, "max", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], Validaciones.prototype, "minSeleccion", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], Validaciones.prototype, "maxSeleccion", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Validaciones.prototype, "patron", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: estados_1.TIPO_DATO, default: 'TEXTO' }),
    __metadata("design:type", String)
], Validaciones.prototype, "tipo_dato", void 0);
exports.Validaciones = Validaciones = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], Validaciones);
exports.ValidacionesSchema = mongoose_1.SchemaFactory.createForClass(Validaciones);
let Pregunta = class Pregunta {
    id;
    codigo;
    tipo;
    enunciado;
    opciones;
    obligatoria;
    orden;
    validaciones;
};
exports.Pregunta = Pregunta;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Pregunta.prototype, "id", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: false }),
    __metadata("design:type", String)
], Pregunta.prototype, "codigo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, type: String, enum: estados_1.TIPO_PREGUNTA }),
    __metadata("design:type", String)
], Pregunta.prototype, "tipo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true, minlength: 3, maxlength: 500 }),
    __metadata("design:type", String)
], Pregunta.prototype, "enunciado", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], Pregunta.prototype, "opciones", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: true }),
    __metadata("design:type", Boolean)
], Pregunta.prototype, "obligatoria", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 1 }),
    __metadata("design:type", Number)
], Pregunta.prototype, "orden", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: exports.ValidacionesSchema }),
    __metadata("design:type", Validaciones)
], Pregunta.prototype, "validaciones", void 0);
exports.Pregunta = Pregunta = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], Pregunta);
exports.PreguntaSchema = mongoose_1.SchemaFactory.createForClass(Pregunta);
//# sourceMappingURL=pregunta.schemas.js.map