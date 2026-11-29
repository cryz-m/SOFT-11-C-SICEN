"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsuariosService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt = __importStar(require("bcrypt"));
const estados_1 = require("../../common/estados");
const centro_schema_1 = require("../centros/schemas/centro.schema");
const usuario_schema_1 = require("./schemas/usuario.schema");
let UsuariosService = class UsuariosService {
    usuario_model;
    centro_model;
    constructor(usuario_model, centro_model) {
        this.usuario_model = usuario_model;
        this.centro_model = centro_model;
    }
    async findAll(filtros = {}) {
        const query = {};
        if (filtros.rol) {
            query.rol = filtros.rol;
        }
        if (filtros.estado) {
            query.estado = filtros.estado;
        }
        return this.usuario_model
            .find(query)
            .select('-password_hash')
            .sort({ creado_en: -1 })
            .lean();
    }
    async findOne(id) {
        this.validarId(id, 'usuario');
        const usuario = await this.usuario_model
            .findById(id)
            .select('-password_hash')
            .lean();
        if (!usuario) {
            throw new common_1.NotFoundException('Usuario no encontrado');
        }
        return usuario;
    }
    async create(dto) {
        this.validarCreacion(dto);
        const correo = dto.correo.toLowerCase().trim();
        const existe = await this.usuario_model.exists({ correo });
        if (existe) {
            throw new common_1.ConflictException('El correo ya está registrado');
        }
        if (dto.rol === 'ADMINISTRADOR_GENERAL' &&
            !correo.endsWith('@mep.go.cr')) {
            throw new common_1.BadRequestException('El Administrador General requiere correo @mep.go.cr');
        }
        if (dto.rol === 'ENCARGADO') {
            const centro = await this.obtenerCentro(dto.centro_id);
            if (centro.encargado_id) {
                throw new common_1.ConflictException('El centro ya tiene un encargado');
            }
        }
        const centro_ids = await this.validarCentros(dto.centro_ids);
        const password_hash = await bcrypt.hash(dto.password, 10);
        const usuario = await this.usuario_model.create({
            nombre: dto.nombre.trim(),
            correo,
            password_hash,
            rol: dto.rol,
            estado: 'ACTIVO',
            centro_id: dto.centro_id ? new mongoose_2.Types.ObjectId(dto.centro_id) : undefined,
            centro_ids,
        });
        if (dto.rol === 'ENCARGADO' && dto.centro_id) {
            await this.centro_model.findByIdAndUpdate(dto.centro_id, {
                encargado_id: usuario._id,
            });
        }
        return this.sanitizar(usuario);
    }
    async update(id, dto) {
        this.validarId(id, 'usuario');
        const usuario = await this.usuario_model.findById(id);
        if (!usuario) {
            throw new common_1.NotFoundException('Usuario no encontrado');
        }
        if (dto.nombre !== undefined) {
            usuario.nombre = dto.nombre.trim();
        }
        if (dto.correo !== undefined) {
            const correo = dto.correo.toLowerCase().trim();
            const existe = await this.usuario_model.exists({
                correo,
                _id: { $ne: usuario._id },
            });
            if (existe) {
                throw new common_1.ConflictException('El correo ya está registrado');
            }
            usuario.correo = correo;
        }
        if (dto.password) {
            usuario.password_hash = await bcrypt.hash(dto.password, 10);
        }
        if (dto.rol !== undefined) {
            if (!estados_1.ROL_USUARIO.includes(dto.rol)) {
                throw new common_1.BadRequestException('Rol inválido');
            }
            usuario.rol = dto.rol;
        }
        if (dto.estado !== undefined) {
            if (!estados_1.ESTADO_USUARIO.includes(dto.estado)) {
                throw new common_1.BadRequestException('Estado inválido');
            }
            usuario.estado = dto.estado;
        }
        await usuario.save();
        if (dto.centro_id !== undefined || dto.centro_ids !== undefined) {
            return this.asignar(id, {
                centro_id: dto.centro_id,
                centro_ids: dto.centro_ids,
            });
        }
        if (usuario.rol === 'ENCARGADO' && !usuario.centro_id) {
            throw new common_1.BadRequestException('El encargado requiere un centro');
        }
        return this.sanitizar(usuario);
    }
    async cambiarEstado(id, estado) {
        if (!estados_1.ESTADO_USUARIO.includes(estado)) {
            throw new common_1.BadRequestException('Estado inválido');
        }
        this.validarId(id, 'usuario');
        const usuario = await this.usuario_model
            .findByIdAndUpdate(id, { estado }, { new: true })
            .select('-password_hash')
            .lean();
        if (!usuario) {
            throw new common_1.NotFoundException('Usuario no encontrado');
        }
        return usuario;
    }
    async asignar(id, dto) {
        this.validarId(id, 'usuario');
        const usuario = await this.usuario_model.findById(id);
        if (!usuario) {
            throw new common_1.NotFoundException('Usuario no encontrado');
        }
        if (usuario.rol === 'ADMINISTRADOR_GENERAL') {
            throw new common_1.BadRequestException('El Administrador General no tiene centro asignado');
        }
        if (usuario.rol === 'ENCARGADO') {
            if (!dto.centro_id) {
                throw new common_1.BadRequestException('El encargado requiere un centro_id');
            }
            const centro = await this.obtenerCentro(dto.centro_id);
            if (centro.encargado_id &&
                centro.encargado_id.toString() !== usuario._id.toString()) {
                throw new common_1.ConflictException('El centro ya tiene un encargado');
            }
            if (usuario.centro_id &&
                usuario.centro_id.toString() !== dto.centro_id) {
                await this.centro_model.findByIdAndUpdate(usuario.centro_id, {
                    $unset: { encargado_id: 1 },
                });
            }
            usuario.centro_id = new mongoose_2.Types.ObjectId(dto.centro_id);
            usuario.centro_ids = [];
            await this.centro_model.findByIdAndUpdate(dto.centro_id, {
                encargado_id: usuario._id,
            });
        }
        if (usuario.rol === 'COLABORADOR_SEGUIMIENTO') {
            usuario.centro_ids = await this.validarCentros(dto.centro_ids);
            usuario.centro_id = undefined;
        }
        await usuario.save();
        return this.sanitizar(usuario);
    }
    async getUsuario(id) {
        this.validarId(id, 'usuario');
        const usuario = await this.usuario_model.findById(id);
        if (!usuario) {
            throw new common_1.NotFoundException('Usuario no encontrado');
        }
        return usuario;
    }
    async getCentrosPermitidos(usuario_id) {
        this.validarId(usuario_id, 'usuario');
        const usuario = await this.usuario_model.findById(usuario_id).lean();
        if (!usuario) {
            throw new common_1.NotFoundException('Usuario no encontrado');
        }
        if (usuario.rol === 'ADMINISTRADOR_GENERAL') {
            return null;
        }
        if (usuario.rol === 'ENCARGADO') {
            return usuario.centro_id ? [usuario.centro_id] : [];
        }
        return usuario.centro_ids ?? [];
    }
    validarCreacion(dto) {
        if (!dto.nombre || !dto.correo || !dto.password || !dto.rol) {
            throw new common_1.BadRequestException('nombre, correo, password y rol son obligatorios');
        }
        if (!estados_1.ROL_USUARIO.includes(dto.rol)) {
            throw new common_1.BadRequestException('Rol inválido');
        }
        if (dto.rol === 'ENCARGADO' && !dto.centro_id) {
            throw new common_1.BadRequestException('El encargado requiere un centro_id');
        }
    }
    async obtenerCentro(centro_id) {
        if (!centro_id || !mongoose_2.Types.ObjectId.isValid(centro_id)) {
            throw new common_1.BadRequestException('Centro inválido');
        }
        const centro = await this.centro_model.findById(centro_id);
        if (!centro) {
            throw new common_1.NotFoundException('Centro no encontrado');
        }
        return centro;
    }
    async validarCentros(centro_ids) {
        if (!centro_ids || centro_ids.length === 0) {
            return [];
        }
        const ids = [...new Set(centro_ids)];
        const invalidos = ids.filter((id) => !mongoose_2.Types.ObjectId.isValid(id));
        if (invalidos.length > 0) {
            throw new common_1.BadRequestException('Uno o más centros son inválidos');
        }
        const existentes = await this.centro_model.countDocuments({
            _id: { $in: ids },
        });
        if (existentes !== ids.length) {
            throw new common_1.NotFoundException('Uno o más centros no existen');
        }
        return ids.map((id) => new mongoose_2.Types.ObjectId(id));
    }
    validarId(id, entidad) {
        if (!id || !mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException(`${entidad} inválido`);
        }
    }
    sanitizar(usuario) {
        const datos = usuario.toObject();
        delete datos.password_hash;
        return datos;
    }
};
exports.UsuariosService = UsuariosService;
exports.UsuariosService = UsuariosService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(usuario_schema_1.Usuario.name)),
    __param(1, (0, mongoose_1.InjectModel)(centro_schema_1.Centro.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], UsuariosService);
//# sourceMappingURL=usuarios.service.js.map