"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CentrosModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const usuario_schema_1 = require("../usuarios/schemas/usuario.schema");
const centro_schema_1 = require("./schemas/centro.schema");
const centros_controller_1 = require("./centros.controller");
const centros_service_1 = require("./centros.service");
let CentrosModule = class CentrosModule {
};
exports.CentrosModule = CentrosModule;
exports.CentrosModule = CentrosModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: centro_schema_1.Centro.name, schema: centro_schema_1.CentroSchema },
                { name: usuario_schema_1.Usuario.name, schema: usuario_schema_1.UsuarioSchema },
            ]),
        ],
        controllers: [centros_controller_1.CentrosController],
        providers: [centros_service_1.CentrosService],
        exports: [centros_service_1.CentrosService],
    })
], CentrosModule);
//# sourceMappingURL=centros.module.js.map