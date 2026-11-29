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
exports.CensoSchema = exports.Censos = exports.EstadoCenso = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var EstadoCenso;
(function (EstadoCenso) {
    EstadoCenso["ABIERTO"] = "ABIERTO";
    EstadoCenso["PAUSADO"] = "PAUSADO";
    EstadoCenso["CERRADO"] = "CERRADO";
})(EstadoCenso || (exports.EstadoCenso = EstadoCenso = {}));
let Censos = class Censos {
    codigo;
    nombre;
    ofertas;
    formulario_ids;
    fecha_apertura;
    fecha_cierre;
    estado;
    creado_por;
};
exports.Censos = Censos;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true }),
    __metadata("design:type", String)
], Censos.prototype, "codigo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, minlength: 3, maxlength: 150 }),
    __metadata("design:type", String)
], Censos.prototype, "nombre", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], required: true }),
    __metadata("design:type", Array)
], Censos.prototype, "ofertas", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ type: mongoose_2.Types.ObjectId }], required: true }),
    __metadata("design:type", Array)
], Censos.prototype, "formulario_ids", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Date)
], Censos.prototype, "fecha_apertura", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        validate: {
            validator: function (value) {
                return !this.fecha_apertura || value >= this.fecha_apertura;
            },
            message: 'La fecha de cierre debe ser mayor o igual a la fecha de apertura',
        },
    }),
    __metadata("design:type", Date)
], Censos.prototype, "fecha_cierre", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: Object.values(EstadoCenso) }),
    __metadata("design:type", String)
], Censos.prototype, "estado", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, required: true, ref: 'Usuario' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Censos.prototype, "creado_por", void 0);
exports.Censos = Censos = __decorate([
    (0, mongoose_1.Schema)()
], Censos);
exports.CensoSchema = mongoose_1.SchemaFactory.createForClass(Censos);
//# sourceMappingURL=censos.schemas.js.map