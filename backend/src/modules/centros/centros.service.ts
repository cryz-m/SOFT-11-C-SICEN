import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { ESTADO_USUARIO } from '../../common/estados';
import { Usuario, UsuarioDocument } from '../usuarios/schemas/usuario.schema';
import { Centro, CentroDocument } from './schemas/centro.schema';
import { CreateCentroDto, UpdateCentroDto } from './dto/centro.dto';

@Injectable()
export class CentrosService {
  constructor(
    @InjectModel(Centro.name)
    private readonly centro_model: Model<CentroDocument>,
    @InjectModel(Usuario.name)
    private readonly usuario_model: Model<UsuarioDocument>,
  ) {}

  async findAll(filtros: { region?: string; oferta?: string; estado?: string }) {
    const query: Record<string, unknown> = {};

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

  async findOne(id: string) {
    this.validarId(id);

    const centro = await this.centro_model.findById(id).lean();
    if (!centro) {
      throw new NotFoundException('Centro no encontrado');
    }

    return centro;
  }

  async create(dto: CreateCentroDto) {
    if (!dto.codigo || !dto.nombre || !dto.region || !dto.circuito) {
      throw new BadRequestException(
        'codigo, nombre, region y circuito son obligatorios',
      );
    }

    const codigo = dto.codigo.toUpperCase().trim();
    const existe = await this.centro_model.exists({ codigo });
    if (existe) {
      throw new ConflictException('El código del centro ya existe');
    }

    if (dto.estado && !ESTADO_USUARIO.includes(dto.estado)) {
      throw new BadRequestException('Estado inválido');
    }

    const ofertas = this.normalizarOfertas(dto.ofertas);

    if (ofertas.length === 0) {
      throw new BadRequestException(
        'El centro requiere al menos una oferta educativa',
      );
    }

    return this.centro_model.create({
      codigo,
      nombre: dto.nombre.trim(),
      region: dto.region.trim(),
      circuito: dto.circuito.trim(),
      ofertas,
      estado: dto.estado ?? 'ACTIVO',
    });
  }

  async update(id: string, dto: UpdateCentroDto) {
    this.validarId(id);

    const centro = await this.centro_model.findById(id);
    if (!centro) {
      throw new NotFoundException('Centro no encontrado');
    }

    if (dto.codigo !== undefined) {
      const codigo = dto.codigo.toUpperCase().trim();
      const existe = await this.centro_model.exists({
        codigo,
        _id: { $ne: centro._id },
      });
      if (existe) {
        throw new ConflictException('El código del centro ya existe');
      }
      centro.codigo = codigo;
    }

    if (dto.nombre !== undefined) {
      centro.nombre = dto.nombre.trim();
    }

    if (dto.region !== undefined) {
      centro.region = dto.region.trim();
    }

    if (dto.circuito !== undefined) {
      centro.circuito = dto.circuito.trim();
    }

    if (dto.ofertas !== undefined) {
      const ofertas = this.normalizarOfertas(dto.ofertas);

      if (ofertas.length === 0) {
        throw new BadRequestException(
          'El centro requiere al menos una oferta educativa',
        );
      }

      centro.ofertas = ofertas;
    }

    if (dto.estado !== undefined) {
      if (!ESTADO_USUARIO.includes(dto.estado)) {
        throw new BadRequestException('Estado inválido');
      }
      centro.estado = dto.estado;
    }

    await centro.save();
    return centro;
  }

  async colaboradores(id: string) {
    const centro = await this.findOne(id);

    return this.usuario_model
      .find({
        rol: 'COLABORADOR_SEGUIMIENTO',
        circuito_ids: centro.circuito,
      })
      .select('-password_hash')
      .sort({ nombre: 1 })
      .lean();
  }

  async getCentro(id: string) {
    return this.findOne(id);
  }

  private normalizarOfertas(ofertas?: string[]) {
    if (!ofertas) {
      return [];
    }
    return [...new Set(ofertas.map((oferta) => oferta.trim()).filter(Boolean))];
  }

  private validarId(id: string) {
    if (!id || !Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Centro inválido');
    }
  }
}
