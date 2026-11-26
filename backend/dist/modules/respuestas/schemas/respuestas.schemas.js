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
exports.RespuestaSchema = exports.Respuesta = exports.VersionEmbebidaSchema = exports.VersionEmbebida = exports.ObservacionEmbebidaSchema = exports.ObservacionEmbebida = exports.RespuestaEmbebidaSchema = exports.RespuestaEmbebida = exports.EstadoRespuesta = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var EstadoRespuesta;
(function (EstadoRespuesta) {
    EstadoRespuesta["BORRADOR"] = "BORRADOR";
    EstadoRespuesta["EN_REVISION"] = "EN_REVISION";
    EstadoRespuesta["SUBSANAR"] = "SUBSANAR";
    EstadoRespuesta["ACEPTADO"] = "ACEPTADO";
    EstadoRespuesta["FINALIZADO"] = "FINALIZADO";
})(EstadoRespuesta || (exports.EstadoRespuesta = EstadoRespuesta = {}));
let RespuestaEmbebida = class RespuestaEmbebida {
    pregunta_id;
    tipo;
    valor;
    actualizado_en;
};
exports.RespuestaEmbebida = RespuestaEmbebida;
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], RespuestaEmbebida.prototype, "pregunta_id", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        enum: ['UNICA', 'MULTIPLE', 'DESCRIPCION'],
        required: true,
    }),
    __metadata("design:type", String)
], RespuestaEmbebida.prototype, "tipo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.Mixed }),
    __metadata("design:type", Object)
], RespuestaEmbebida.prototype, "valor", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date, required: true, default: Date.now }),
    __metadata("design:type", Date)
], RespuestaEmbebida.prototype, "actualizado_en", void 0);
exports.RespuestaEmbebida = RespuestaEmbebida = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], RespuestaEmbebida);
exports.RespuestaEmbebidaSchema = mongoose_1.SchemaFactory.createForClass(RespuestaEmbebida);
let ObservacionEmbebida = class ObservacionEmbebida {
    pregunta_id;
    mensaje;
    autor_id;
    autor_nombre;
    fecha;
    estado;
};
exports.ObservacionEmbebida = ObservacionEmbebida;
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], ObservacionEmbebida.prototype, "pregunta_id", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true, maxlength: 500 }),
    __metadata("design:type", String)
], ObservacionEmbebida.prototype, "mensaje", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Types.ObjectId,
        ref: 'Usuario',
        required: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ObservacionEmbebida.prototype, "autor_id", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], ObservacionEmbebida.prototype, "autor_nombre", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date, required: true, default: Date.now }),
    __metadata("design:type", Date)
], ObservacionEmbebida.prototype, "fecha", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        enum: ['PENDIENTE', 'CORREGIDA'],
        required: true,
    }),
    __metadata("design:type", String)
], ObservacionEmbebida.prototype, "estado", void 0);
exports.ObservacionEmbebida = ObservacionEmbebida = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], ObservacionEmbebida);
exports.ObservacionEmbebidaSchema = mongoose_1.SchemaFactory.createForClass(ObservacionEmbebida);
let VersionEmbebida = class VersionEmbebida {
    numero;
    estado;
    respuestas;
    observaciones;
    autor_id;
    autor_nombre;
    fecha;
    comentario;
};
exports.VersionEmbebida = VersionEmbebida;
__decorate([
    (0, mongoose_1.Prop)({ type: Number, required: true, min: 1 }),
    __metadata("design:type", Number)
], VersionEmbebida.prototype, "numero", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], VersionEmbebida.prototype, "estado", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [exports.RespuestaEmbebidaSchema],
        required: true,
        default: [],
    }),
    __metadata("design:type", Array)
], VersionEmbebida.prototype, "respuestas", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [exports.ObservacionEmbebidaSchema],
        default: [],
    }),
    __metadata("design:type", Array)
], VersionEmbebida.prototype, "observaciones", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Types.ObjectId,
        ref: 'Usuario',
        required: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], VersionEmbebida.prototype, "autor_id", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: true }),
    __metadata("design:type", String)
], VersionEmbebida.prototype, "autor_nombre", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date, required: true, default: Date.now }),
    __metadata("design:type", Date)
], VersionEmbebida.prototype, "fecha", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, required: false }),
    __metadata("design:type", String)
], VersionEmbebida.prototype, "comentario", void 0);
exports.VersionEmbebida = VersionEmbebida = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], VersionEmbebida);
exports.VersionEmbebidaSchema = mongoose_1.SchemaFactory.createForClass(VersionEmbebida);
let Respuesta = class Respuesta {
    codigo;
    censo_id;
    centro_id;
    formulario_id;
    centro_snapshot;
    formulario_snapshot;
    estado;
    version_actual;
    respuestas;
    observaciones;
    versiones;
    enviado_en;
    revisado_en;
};
exports.Respuesta = Respuesta;
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        required: true,
        unique: true,
    }),
    __metadata("design:type", String)
], Respuesta.prototype, "codigo", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Types.ObjectId,
        ref: 'Censo',
        required: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Respuesta.prototype, "censo_id", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Types.ObjectId,
        ref: 'Centro',
        required: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Respuesta.prototype, "centro_id", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Types.ObjectId,
        ref: 'Formulario',
        required: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Respuesta.prototype, "formulario_id", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.Mixed,
        required: true,
    }),
    __metadata("design:type", Object)
], Respuesta.prototype, "centro_snapshot", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.Mixed,
        required: true,
    }),
    __metadata("design:type", Object)
], Respuesta.prototype, "formulario_snapshot", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        enum: EstadoRespuesta,
        required: true,
    }),
    __metadata("design:type", String)
], Respuesta.prototype, "estado", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: Number,
        required: true,
        min: 1,
        default: 1,
    }),
    __metadata("design:type", Number)
], Respuesta.prototype, "version_actual", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [exports.RespuestaEmbebidaSchema],
        required: true,
        default: [],
    }),
    __metadata("design:type", Array)
], Respuesta.prototype, "respuestas", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [exports.ObservacionEmbebidaSchema],
        default: [],
    }),
    __metadata("design:type", Array)
], Respuesta.prototype, "observaciones", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [exports.VersionEmbebidaSchema],
        default: [],
    }),
    __metadata("design:type", Array)
], Respuesta.prototype, "versiones", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], Respuesta.prototype, "enviado_en", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], Respuesta.prototype, "revisado_en", void 0);
exports.Respuesta = Respuesta = __decorate([
    (0, mongoose_1.Schema)({
        collection: 'respuestas',
        versionKey: false,
    })
], Respuesta);
exports.RespuestaSchema = mongoose_1.SchemaFactory.createForClass(Respuesta);
exports.RespuestaSchema.index({
    censo_id: 1,
    centro_id: 1,
    formulario_id: 1,
}, { unique: true });
exports.RespuestaSchema.index({
    centro_id: 1,
    estado: 1,
});
exports.RespuestaSchema.index({
    censo_id: 1,
    estado: 1,
});
//# sourceMappingURL=respuestas.schemas.js.map