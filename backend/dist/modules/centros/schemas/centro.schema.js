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
exports.CentroSchema = exports.Centro = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const estados_1 = require("../../../common/estados");
let Centro = class Centro {
    codigo;
    nombre;
    region;
    ofertas;
    encargado_id;
    estado;
};
exports.Centro = Centro;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true, trim: true, uppercase: true }),
    __metadata("design:type", String)
], Centro.prototype, "codigo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true, minlength: 3, maxlength: 150 }),
    __metadata("design:type", String)
], Centro.prototype, "nombre", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], Centro.prototype, "region", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], Centro.prototype, "ofertas", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Types.ObjectId,
        ref: 'Usuario',
        required: false,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Centro.prototype, "encargado_id", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        type: String,
        enum: estados_1.ESTADO_USUARIO,
        default: 'ACTIVO',
    }),
    __metadata("design:type", String)
], Centro.prototype, "estado", void 0);
exports.Centro = Centro = __decorate([
    (0, mongoose_1.Schema)({
        timestamps: {
            createdAt: 'creado_en',
            updatedAt: 'actualizado_en',
        },
    })
], Centro);
exports.CentroSchema = mongoose_1.SchemaFactory.createForClass(Centro);
exports.CentroSchema.index({ codigo: 1 }, { unique: true });
exports.CentroSchema.index({ encargado_id: 1 }, {
    unique: true,
    partialFilterExpression: {
        encargado_id: { $type: 'objectId' },
    },
});
//# sourceMappingURL=centro.schema.js.map