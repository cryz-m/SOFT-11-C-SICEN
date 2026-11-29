import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { ESTADO_USUARIO, ROL_USUARIO } from '../../common/estados';
import { Centro, CentroDocument } from '../centros/schemas/centro.schema';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { AsignacionDto } from './dto/asignacion.dto';
import { Usuario, UsuarioDocument } from './schemas/usuario.schema';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuario.name)
    private readonly usuario_model: Model<UsuarioDocument>,
    @InjectModel(Centro.name)
    private readonly centro_model: Model<CentroDocument>,
  ) {}

  async findAll(filtros: { rol?: string; estado?: string } = {}) {
    const query: Record<string, unknown> = {};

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

  async findOne(id: string) {
    this.validarId(id, 'usuario');

    const usuario = await this.usuario_model
      .findById(id)
      .select('-password_hash')
      .lean();

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return usuario;
  }

  async create(dto: CreateUsuarioDto) {
    this.validarCreacion(dto);

    const correo = dto.correo.toLowerCase().trim();
    const existe = await this.usuario_model.exists({ correo });
    if (existe) {
      throw new ConflictException('El correo ya está registrado');
    }

    if (
      dto.rol === 'ADMINISTRADOR_GENERAL' &&
      !correo.endsWith('@mep.go.cr')
    ) {
      throw new BadRequestException(
        'El Administrador General requiere correo @mep.go.cr',
      );
    }

    if (dto.rol === 'ENCARGADO') {
      const centro = await this.obtenerCentro(dto.centro_id);
      if (centro.encargado_id) {
        throw new ConflictException('El centro ya tiene un encargado');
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
      centro_id: dto.centro_id ? new Types.ObjectId(dto.centro_id) : undefined,
      centro_ids,
    });

    if (dto.rol === 'ENCARGADO' && dto.centro_id) {
      await this.centro_model.findByIdAndUpdate(dto.centro_id, {
        encargado_id: usuario._id,
      });
    }

    return this.sanitizar(usuario);
  }

  async update(id: string, dto: UpdateUsuarioDto) {
    this.validarId(id, 'usuario');

    const usuario = await this.usuario_model.findById(id);
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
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
        throw new ConflictException('El correo ya está registrado');
      }
      usuario.correo = correo;
    }

    if (dto.password) {
      usuario.password_hash = await bcrypt.hash(dto.password, 10);
    }

    if (dto.rol !== undefined) {
      if (!ROL_USUARIO.includes(dto.rol)) {
        throw new BadRequestException('Rol inválido');
      }
      usuario.rol = dto.rol;
    }

    if (dto.estado !== undefined) {
      if (!ESTADO_USUARIO.includes(dto.estado)) {
        throw new BadRequestException('Estado inválido');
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
      throw new BadRequestException('El encargado requiere un centro');
    }

    return this.sanitizar(usuario);
  }

  async cambiarEstado(id: string, estado: string) {
    if (!ESTADO_USUARIO.includes(estado)) {
      throw new BadRequestException('Estado inválido');
    }

    this.validarId(id, 'usuario');

    const usuario = await this.usuario_model
      .findByIdAndUpdate(id, { estado }, { new: true })
      .select('-password_hash')
      .lean();

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return usuario;
  }

  async asignar(id: string, dto: AsignacionDto) {
    this.validarId(id, 'usuario');

    const usuario = await this.usuario_model.findById(id);
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (usuario.rol === 'ADMINISTRADOR_GENERAL') {
      throw new BadRequestException(
        'El Administrador General no tiene centro asignado',
      );
    }

    if (usuario.rol === 'ENCARGADO') {
      if (!dto.centro_id) {
        throw new BadRequestException('El encargado requiere un centro_id');
      }

      const centro = await this.obtenerCentro(dto.centro_id);
      if (
        centro.encargado_id &&
        centro.encargado_id.toString() !== usuario._id.toString()
      ) {
        throw new ConflictException('El centro ya tiene un encargado');
      }

      if (
        usuario.centro_id &&
        usuario.centro_id.toString() !== dto.centro_id
      ) {
        await this.centro_model.findByIdAndUpdate(usuario.centro_id, {
          $unset: { encargado_id: 1 },
        });
      }

      usuario.centro_id = new Types.ObjectId(dto.centro_id);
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

  async getUsuario(id: string) {
    this.validarId(id, 'usuario');

    const usuario = await this.usuario_model.findById(id);
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return usuario;
  }

  async getCentrosPermitidos(usuario_id: string) {
    this.validarId(usuario_id, 'usuario');

    const usuario = await this.usuario_model.findById(usuario_id).lean();
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (usuario.rol === 'ADMINISTRADOR_GENERAL') {
      return null;
    }

    if (usuario.rol === 'ENCARGADO') {
      return usuario.centro_id ? [usuario.centro_id] : [];
    }

    return usuario.centro_ids ?? [];
  }

  private validarCreacion(dto: CreateUsuarioDto) {
    if (!dto.nombre || !dto.correo || !dto.password || !dto.rol) {
      throw new BadRequestException(
        'nombre, correo, password y rol son obligatorios',
      );
    }

    if (!ROL_USUARIO.includes(dto.rol)) {
      throw new BadRequestException('Rol inválido');
    }

    if (dto.rol === 'ENCARGADO' && !dto.centro_id) {
      throw new BadRequestException('El encargado requiere un centro_id');
    }
  }

  private async obtenerCentro(centro_id?: string) {
    if (!centro_id || !Types.ObjectId.isValid(centro_id)) {
      throw new BadRequestException('Centro inválido');
    }

    const centro = await this.centro_model.findById(centro_id);
    if (!centro) {
      throw new NotFoundException('Centro no encontrado');
    }

    return centro;
  }

  private async validarCentros(centro_ids?: string[]) {
    if (!centro_ids || centro_ids.length === 0) {
      return [];
    }

    const ids = [...new Set(centro_ids)];
    const invalidos = ids.filter((id) => !Types.ObjectId.isValid(id));
    if (invalidos.length > 0) {
      throw new BadRequestException('Uno o más centros son inválidos');
    }

    const existentes = await this.centro_model.countDocuments({
      _id: { $in: ids },
    });

    if (existentes !== ids.length) {
      throw new NotFoundException('Uno o más centros no existen');
    }

    return ids.map((id) => new Types.ObjectId(id));
  }

  private validarId(id: string, entidad: string) {
    if (!id || !Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`${entidad} inválido`);
    }
  }

  private sanitizar(usuario: UsuarioDocument) {
    const datos = usuario.toObject();
    delete (datos as { password_hash?: string }).password_hash;
    return datos;
  }
}
