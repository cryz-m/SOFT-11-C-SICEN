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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CentrosController = void 0;
const common_1 = require("@nestjs/common");
const centros_service_1 = require("./centros.service");
const centro_dto_1 = require("./dto/centro.dto");
let CentrosController = class CentrosController {
    centros_service;
    constructor(centros_service) {
        this.centros_service = centros_service;
    }
    findAll(region, oferta, estado) {
        return this.centros_service.findAll({ region, oferta, estado });
    }
    create(dto) {
        return this.centros_service.create(dto);
    }
    colaboradores(id) {
        return this.centros_service.colaboradores(id);
    }
    findOne(id) {
        return this.centros_service.findOne(id);
    }
    update(id, dto) {
        return this.centros_service.update(id, dto);
    }
};
exports.CentrosController = CentrosController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('region')),
    __param(1, (0, common_1.Query)('oferta')),
    __param(2, (0, common_1.Query)('estado')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], CentrosController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [centro_dto_1.CreateCentroDto]),
    __metadata("design:returntype", void 0)
], CentrosController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(':id/colaboradores'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CentrosController.prototype, "colaboradores", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CentrosController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, centro_dto_1.UpdateCentroDto]),
    __metadata("design:returntype", void 0)
], CentrosController.prototype, "update", null);
exports.CentrosController = CentrosController = __decorate([
    (0, common_1.Controller)('centros'),
    __metadata("design:paramtypes", [centros_service_1.CentrosService])
], CentrosController);
//# sourceMappingURL=centros.controller.js.map