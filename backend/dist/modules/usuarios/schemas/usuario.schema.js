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
exports.UsuarioSchema = exports.Usuario = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const estados_1 = require("../../../common/estados");
let Usuario = class Usuario {
    nombre;
    correo;
    password_hash;
    rol;
    estado;
    centro_id;
    centro_ids;
    ultimo_acceso_en;
};
exports.Usuario = Usuario;
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true, minlength: 2, maxlength: 100 }),
    __metadata("design:type", String)
], Usuario.prototype, "nombre", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true, lowercase: true }),
    __metadata("design:type", String)
], Usuario.prototype, "correo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, select: false }),
    __metadata("design:type", String)
], Usuario.prototype, "password_hash", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        type: String,
        enum: estados_1.ROL_USUARIO,
    }),
    __metadata("design:type", String)
], Usuario.prototype, "rol", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        type: String,
        enum: estados_1.ESTADO_USUARIO,
        default: 'ACTIVO',
    }),
    __metadata("design:type", String)
], Usuario.prototype, "estado", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Types.ObjectId,
        ref: 'Centro',
        required: function () {
            return this.rol === 'ENCARGADO';
        },
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Usuario.prototype, "centro_id", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [mongoose_2.Types.ObjectId],
        ref: 'Centro',
        default: [],
    }),
    __metadata("design:type", Array)
], Usuario.prototype, "centro_ids", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Usuario.prototype, "ultimo_acceso_en", void 0);
exports.Usuario = Usuario = __decorate([
    (0, mongoose_1.Schema)({
        timestamps: {
            createdAt: 'creado_en',
            updatedAt: 'actualizado_en',
        },
    })
], Usuario);
exports.UsuarioSchema = mongoose_1.SchemaFactory.createForClass(Usuario);
exports.UsuarioSchema.index({ correo: 1 }, { unique: true });
exports.UsuarioSchema.index({ centro_id: 1 }, {
    unique: true,
    partialFilterExpression: {
        centro_id: { $type: 'objectId' },
    },
});
//# sourceMappingURL=usuario.schema.js.map