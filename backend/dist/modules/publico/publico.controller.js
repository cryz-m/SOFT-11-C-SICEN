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
exports.PublicoController = void 0;
const common_1 = require("@nestjs/common");
let PublicoController = class PublicoController {
    informacion() {
        return {
            sistema: 'SICEN',
            nombre: 'Sistema de Gestión de Censos Escolares',
            descripcion: 'Plataforma para el levantamiento, registro, seguimiento y validación de información estadística de los centros educativos.',
            perfiles: [
                {
                    rol: 'ADMINISTRADOR_GENERAL',
                    nombre: 'Administrador General',
                    responsabilidad: 'Configura el sistema y gestiona usuarios y censos.',
                },
                {
                    rol: 'COLABORADOR_SEGUIMIENTO',
                    nombre: 'Colaborador de Seguimiento',
                    responsabilidad: 'Revisa, valida y analiza los formularios remitidos.',
                },
                {
                    rol: 'ENCARGADO',
                    nombre: 'Encargado',
                    responsabilidad: 'Completa y envía los formularios de su centro.',
                },
            ],
        };
    }
};
exports.PublicoController = PublicoController;
__decorate([
    (0, common_1.Get)('informacion'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PublicoController.prototype, "informacion", null);
exports.PublicoController = PublicoController = __decorate([
    (0, common_1.Controller)('publico')
], PublicoController);
//# sourceMappingURL=publico.controller.js.map