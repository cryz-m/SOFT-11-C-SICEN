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
exports.FormulariosService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const estados_1 = require("../../common/estados");
const formularios_schema_1 = require("./schemas/formularios.schema");
let FormulariosService = class FormulariosService {
    formulario_model;
    constructor(formulario_model) {
        this.formulario_model = formulario_model;
    }
    async findAll(filtros = {}) {
        const query = {};
        if (filtros.estado) {
            query.estado = filtros.estado;
        }
        if (filtros.es_plantilla !== undefined) {
            query.es_plantilla = filtros.es_plantilla === 'true';
        }
        if (filtros.activo !== undefined) {
            query.activo = filtros.activo === 'true';
        }
        return this.formulario_model.find(query).sort({ creado_en: -1 }).lean();
    }
    async plantillas() {
        return this.formulario_model
            .find({ es_plantilla: true, activo: true })
            .sort({ nombre: 1 })
            .lean();
    }
    async findOne(id) {
        this.validarId(id);
        const formulario = await this.formulario_model.findById(id).lean();
        if (!formulario) {
            throw new common_1.NotFoundException('Formulario no encontrado');
        }
        return formulario;
    }
    async create(dto) {
        if (!dto.codigo || !dto.nombre || !dto.creado_por) {
            throw new common_1.BadRequestException('codigo, nombre y creado_por son obligatorios');
        }
        this.validarCreador(dto.creado_por);
        this.validarPreguntas(dto.preguntas);
        const codigo = dto.codigo.toUpperCase().trim();
        const existe = await this.formulario_model.exists({ codigo });
        if (existe) {
            throw new common_1.ConflictException('El código del formulario ya existe');
        }
        return this.formulario_model.create({
            codigo,
            nombre: dto.nombre.trim(),
            version: dto.version ?? 1,
            estado: dto.estado ?? 'BORRADOR',
            preguntas: this.normalizarPreguntas(dto.preguntas),
            es_plantilla: dto.es_plantilla ?? false,
            creado_por: new mongoose_2.Types.ObjectId(dto.creado_por),
            activo: true,
        });
    }
    async update(id, dto) {
        this.validarId(id);
        const formulario = await this.formulario_model.findById(id);
        if (!formulario) {
            throw new common_1.NotFoundException('Formulario no encontrado');
        }
        if (dto.codigo !== undefined) {
            const codigo = dto.codigo.toUpperCase().trim();
            const existe = await this.formulario_model.exists({
                codigo,
                _id: { $ne: formulario._id },
            });
            if (existe) {
                throw new common_1.ConflictException('El código del formulario ya existe');
            }
            formulario.codigo = codigo;
        }
        if (dto.nombre !== undefined) {
            formulario.nombre = dto.nombre.trim();
        }
        if (dto.version !== undefined) {
            formulario.version = dto.version;
        }
        if (dto.estado !== undefined) {
            if (!estados_1.ESTADO_FORMULARIO.includes(dto.estado)) {
                throw new common_1.BadRequestException('Estado de formulario inválido');
            }
            formulario.estado = dto.estado;
        }
        if (dto.preguntas !== undefined) {
            this.validarPreguntas(dto.preguntas);
            formulario.preguntas = this.normalizarPreguntas(dto.preguntas);
        }
        if (dto.es_plantilla !== undefined) {
            formulario.es_plantilla = dto.es_plantilla;
        }
        await formulario.save();
        return formulario;
    }
    async remove(id) {
        this.validarId(id);
        const formulario = await this.formulario_model.findByIdAndUpdate(id, { activo: false }, { new: true });
        if (!formulario) {
            throw new common_1.NotFoundException('Formulario no encontrado');
        }
        return { mensaje: 'Formulario archivado', formulario };
    }
    async duplicar(id, dto) {
        this.validarId(id);
        if (!dto.codigo || !dto.nombre || !dto.creado_por) {
            throw new common_1.BadRequestException('codigo, nombre y creado_por son obligatorios');
        }
        this.validarCreador(dto.creado_por);
        const original = await this.formulario_model.findById(id).lean();
        if (!original) {
            throw new common_1.NotFoundException('Formulario no encontrado');
        }
        const codigo = dto.codigo.toUpperCase().trim();
        const existe = await this.formulario_model.exists({ codigo });
        if (existe) {
            throw new common_1.ConflictException('El código del formulario ya existe');
        }
        return this.formulario_model.create({
            codigo,
            nombre: dto.nombre.trim(),
            version: 1,
            estado: 'BORRADOR',
            preguntas: original.preguntas.map((pregunta) => ({ ...pregunta })),
            es_plantilla: dto.es_plantilla ?? false,
            plantilla_origen_id: original._id,
            creado_por: new mongoose_2.Types.ObjectId(dto.creado_por),
            activo: true,
        });
    }
    validarPreguntas(preguntas) {
        if (!preguntas || preguntas.length === 0) {
            throw new common_1.BadRequestException('El formulario requiere al menos una pregunta');
        }
        const ids = new Set();
        const ordenes = new Set();
        for (const pregunta of preguntas) {
            if (!pregunta.id || !pregunta.enunciado) {
                throw new common_1.BadRequestException('Cada pregunta requiere id y enunciado');
            }
            if (ids.has(pregunta.id)) {
                throw new common_1.BadRequestException('Los id de pregunta deben ser únicos');
            }
            ids.add(pregunta.id);
            if (!estados_1.TIPO_PREGUNTA.includes(pregunta.tipo)) {
                throw new common_1.BadRequestException('Tipo de pregunta inválido');
            }
            if (!Number.isInteger(pregunta.orden) || pregunta.orden < 1) {
                throw new common_1.BadRequestException('El orden de la pregunta es inválido');
            }
            if (ordenes.has(pregunta.orden)) {
                throw new common_1.BadRequestException('El orden de las preguntas debe ser único');
            }
            ordenes.add(pregunta.orden);
            if ((pregunta.tipo === 'UNICA' || pregunta.tipo === 'MULTIPLE') &&
                (!pregunta.opciones || pregunta.opciones.length < 2)) {
                throw new common_1.BadRequestException('Las preguntas UNICA y MULTIPLE requieren al menos dos opciones');
            }
            if (pregunta.validaciones?.tipo_dato &&
                !estados_1.TIPO_DATO.includes(pregunta.validaciones.tipo_dato)) {
                throw new common_1.BadRequestException('Tipo de dato inválido');
            }
        }
    }
    normalizarPreguntas(preguntas) {
        return preguntas
            .map((pregunta) => ({
            id: pregunta.id,
            codigo: pregunta.codigo,
            tipo: pregunta.tipo,
            enunciado: pregunta.enunciado.trim(),
            opciones: pregunta.tipo === 'DESCRIPCION'
                ? []
                : [...new Set((pregunta.opciones ?? []).map((o) => o.trim()))],
            obligatoria: pregunta.obligatoria ?? true,
            orden: pregunta.orden,
            validaciones: pregunta.validaciones,
        }))
            .sort((a, b) => a.orden - b.orden);
    }
    validarCreador(creado_por) {
        if (!mongoose_2.Types.ObjectId.isValid(creado_por)) {
            throw new common_1.BadRequestException('creado_por inválido');
        }
    }
    validarId(id) {
        if (!id || !mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Formulario inválido');
        }
    }
};
exports.FormulariosService = FormulariosService;
exports.FormulariosService = FormulariosService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(formularios_schema_1.Formulario.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], FormulariosService);
//# sourceMappingURL=formularios.service.js.map