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
exports.FormularioSchema = exports.Formulario = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const estados_1 = require("../../../common/estados");
const pregunta_schemas_1 = require("./pregunta.schemas");
let Formulario = class Formulario {
    codigo;
    nombre;
    version;
    estado;
    preguntas;
    es_plantilla;
    plantilla_origen_id;
    creado_por;
    activo;
};
exports.Formulario = Formulario;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true, trim: true, uppercase: true }),
    __metadata("design:type", String)
], Formulario.prototype, "codigo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true, minlength: 3, maxlength: 150 }),
    __metadata("design:type", String)
], Formulario.prototype, "nombre", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 1, default: 1 }),
    __metadata("design:type", Number)
], Formulario.prototype, "version", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        type: String,
        enum: estados_1.ESTADO_FORMULARIO,
        default: 'BORRADOR',
    }),
    __metadata("design:type", String)
], Formulario.prototype, "estado", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [pregunta_schemas_1.PreguntaSchema], default: [] }),
    __metadata("design:type", Array)
], Formulario.prototype, "preguntas", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: false }),
    __metadata("design:type", Boolean)
], Formulario.prototype, "es_plantilla", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Formulario', required: false }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Formulario.prototype, "plantilla_origen_id", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Usuario', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Formulario.prototype, "creado_por", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: true }),
    __metadata("design:type", Boolean)
], Formulario.prototype, "activo", void 0);
exports.Formulario = Formulario = __decorate([
    (0, mongoose_1.Schema)({
        timestamps: {
            createdAt: 'creado_en',
            updatedAt: 'actualizado_en',
        },
    })
], Formulario);
exports.FormularioSchema = mongoose_1.SchemaFactory.createForClass(Formulario);
exports.FormularioSchema.index({ codigo: 1 }, { unique: true });
exports.FormularioSchema.index({ es_plantilla: 1, activo: 1 });
//# sourceMappingURL=formularios.schema.js.map