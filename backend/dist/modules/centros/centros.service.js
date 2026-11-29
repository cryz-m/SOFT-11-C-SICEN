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
exports.CentrosService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const estados_1 = require("../../common/estados");
const usuario_schema_1 = require("../usuarios/schemas/usuario.schema");
const centro_schema_1 = require("./schemas/centro.schema");
let CentrosService = class CentrosService {
    centro_model;
    usuario_model;
    constructor(centro_model, usuario_model) {
        this.centro_model = centro_model;
        this.usuario_model = usuario_model;
    }
    async findAll(filtros) {
        const query = {};
        if (filtros.region) {
            query.region = filtros.region;
        }
        if (filtros.oferta) {
            query.ofertas = filtros.oferta;
        }
        if (filtros.estado) {
            query.estado = filtros.estado;
        }
        return this.centro_model.find(query).sort({ nombre: 1 }).lean();
    }
    async findOne(id) {
        this.validarId(id);
        const centro = await this.centro_model.findById(id).lean();
        if (!centro) {
            throw new common_1.NotFoundException('Centro no encontrado');
        }
        return centro;
    }
    async create(dto) {
        if (!dto.codigo || !dto.nombre || !dto.region) {
            throw new common_1.BadRequestException('codigo, nombre y region son obligatorios');
        }
        const codigo = dto.codigo.toUpperCase().trim();
        const existe = await this.centro_model.exists({ codigo });
        if (existe) {
            throw new common_1.ConflictException('El código del centro ya existe');
        }
        if (dto.estado && !estados_1.ESTADO_USUARIO.includes(dto.estado)) {
            throw new common_1.BadRequestException('Estado inválido');
        }
        return this.centro_model.create({
            codigo,
            nombre: dto.nombre.trim(),
            region: dto.region.trim(),
            ofertas: this.normalizarOfertas(dto.ofertas),
            estado: dto.estado ?? 'ACTIVO',
        });
    }
    async update(id, dto) {
        this.validarId(id);
        const centro = await this.centro_model.findById(id);
        if (!centro) {
            throw new common_1.NotFoundException('Centro no encontrado');
        }
        if (dto.codigo !== undefined) {
            const codigo = dto.codigo.toUpperCase().trim();
            const existe = await this.centro_model.exists({
                codigo,
                _id: { $ne: centro._id },
            });
            if (existe) {
                throw new common_1.ConflictException('El código del centro ya existe');
            }
            centro.codigo = codigo;
        }
        if (dto.nombre !== undefined) {
            centro.nombre = dto.nombre.trim();
        }
        if (dto.region !== undefined) {
            centro.region = dto.region.trim();
        }
        if (dto.ofertas !== undefined) {
            centro.ofertas = this.normalizarOfertas(dto.ofertas);
        }
        if (dto.estado !== undefined) {
            if (!estados_1.ESTADO_USUARIO.includes(dto.estado)) {
                throw new common_1.BadRequestException('Estado inválido');
            }
            centro.estado = dto.estado;
        }
        await centro.save();
        return centro;
    }
    async colaboradores(id) {
        await this.findOne(id);
        return this.usuario_model
            .find({
            $or: [
                { centro_id: new mongoose_2.Types.ObjectId(id) },
                { centro_ids: new mongoose_2.Types.ObjectId(id) },
            ],
        })
            .select('-password_hash')
            .sort({ nombre: 1 })
            .lean();
    }
    async getCentro(id) {
        return this.findOne(id);
    }
    normalizarOfertas(ofertas) {
        if (!ofertas) {
            return [];
        }
        return [...new Set(ofertas.map((oferta) => oferta.trim()).filter(Boolean))];
    }
    validarId(id) {
        if (!id || !mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Centro inválido');
        }
    }
};
exports.CentrosService = CentrosService;
exports.CentrosService = CentrosService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(centro_schema_1.Centro.name)),
    __param(1, (0, mongoose_1.InjectModel)(usuario_schema_1.Usuario.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], CentrosService);
//# sourceMappingURL=centros.service.js.map