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

    const circuito_ids =
      dto.rol === 'COLABORADOR_SEGUIMIENTO'
        ? this.normalizarCircuitos(dto.circuito_ids)
        : [];
    const password_hash = await bcrypt.hash(dto.password, 10);

    const usuario = await this.usuario_model.create({
      nombre: dto.nombre.trim(),
      correo,
      password_hash,
      rol: dto.rol,
      estado: 'ACTIVO',
      centro_id: dto.centro_id ? new Types.ObjectId(dto.centro_id) : undefined,
      circuito_ids,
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

    const rolAnterior = usuario.rol;
    const centroAnterior = usuario.centro_id?.toString();
    const nuevoRol = dto.rol ?? usuario.rol;

    if (!ROL_USUARIO.includes(nuevoRol)) {
      throw new BadRequestException('Rol inválido');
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

    if (dto.estado !== undefined) {
      if (!ESTADO_USUARIO.includes(dto.estado)) {
        throw new BadRequestException('Estado inválido');
      }
      usuario.estado = dto.estado;
    }

    if (
      nuevoRol === 'ADMINISTRADOR_GENERAL' &&
      !usuario.correo.endsWith('@mep.go.cr')
    ) {
      throw new BadRequestException(
        'El Administrador General requiere correo @mep.go.cr',
      );
    }

    if (
      nuevoRol === 'ADMINISTRADOR_GENERAL' &&
      (dto.centro_id || (dto.circuito_ids && dto.circuito_ids.length > 0))
    ) {
      throw new BadRequestException(
        'El Administrador General no tiene centro ni circuitos asignados',
      );
    }

    let centroNuevo = centroAnterior;

    if (nuevoRol === 'ENCARGADO') {
      centroNuevo = dto.centro_id ?? centroAnterior;

      if (!centroNuevo) {
        throw new BadRequestException('El encargado requiere un centro');
      }

      const centro = await this.obtenerCentro(centroNuevo);
      if (
        centro.encargado_id &&
        centro.encargado_id.toString() !== usuario._id.toString()
      ) {
        throw new ConflictException('El centro ya tiene un encargado');
      }

      usuario.centro_id = new Types.ObjectId(centroNuevo);
      usuario.circuito_ids = [];
    } else {
      let circuitoIds: string[] = [];

      if (nuevoRol === 'COLABORADOR_SEGUIMIENTO') {
        if (dto.circuito_ids !== undefined) {
          circuitoIds = this.normalizarCircuitos(dto.circuito_ids);
        } else if (rolAnterior === 'COLABORADOR_SEGUIMIENTO') {
          circuitoIds = this.normalizarCircuitos(usuario.circuito_ids);
        }
      }

      usuario.circuito_ids = circuitoIds;
      usuario.centro_id = undefined;
      centroNuevo = undefined;
    }

    usuario.rol = nuevoRol;
    await usuario.save();

    if (centroAnterior && centroAnterior !== centroNuevo) {
      await this.centro_model.findByIdAndUpdate(centroAnterior, {
        $unset: { encargado_id: 1 },
      });
    }

    if (nuevoRol === 'ENCARGADO' && centroNuevo) {
      if (usuario.estado === 'ACTIVO') {
        await this.centro_model.findByIdAndUpdate(centroNuevo, {
          encargado_id: usuario._id,
        });
      } else {
        await this.centro_model.findByIdAndUpdate(centroNuevo, {
          $unset: { encargado_id: 1 },
        });
      }
    }

    return this.sanitizar(usuario);
  }

  async cambiarEstado(id: string, estado: string) {
    if (!ESTADO_USUARIO.includes(estado)) {
      throw new BadRequestException('Estado inválido');
    }

    this.validarId(id, 'usuario');

    const usuario = await this.usuario_model.findById(id);
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (
      estado === 'ACTIVO' &&
      usuario.rol === 'ENCARGADO' &&
      usuario.centro_id
    ) {
      const centro = await this.obtenerCentro(usuario.centro_id.toString());

      if (
        centro.encargado_id &&
        centro.encargado_id.toString() !== usuario._id.toString()
      ) {
        throw new ConflictException('El centro ya tiene un encargado');
      }
    }

    usuario.estado = estado;
    await usuario.save();

    if (usuario.rol === 'ENCARGADO' && usuario.centro_id) {
      if (estado === 'INACTIVO') {
        await this.centro_model.findByIdAndUpdate(usuario.centro_id, {
          $unset: { encargado_id: 1 },
        });
      } else {
        await this.centro_model.findByIdAndUpdate(usuario.centro_id, {
          encargado_id: usuario._id,
        });
      }
    }

    return this.sanitizar(usuario);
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
      usuario.circuito_ids = [];

      if (usuario.estado === 'ACTIVO') {
        await this.centro_model.findByIdAndUpdate(dto.centro_id, {
          encargado_id: usuario._id,
        });
      } else {
        await this.centro_model.findByIdAndUpdate(dto.centro_id, {
          $unset: { encargado_id: 1 },
        });
      }
    }

    if (usuario.rol === 'COLABORADOR_SEGUIMIENTO') {
      const centroAnterior = usuario.centro_id?.toString();

      if (centroAnterior) {
        await this.centro_model.findByIdAndUpdate(centroAnterior, {
          $unset: { encargado_id: 1 },
        });
      }

      usuario.circuito_ids = this.normalizarCircuitos(dto.circuito_ids);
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

    if (!usuario.circuito_ids || usuario.circuito_ids.length === 0) {
      return [];
    }

    const centros = await this.centro_model
      .find({ circuito: { $in: usuario.circuito_ids } })
      .select('_id')
      .lean();

    return centros.map((centro) => centro._id);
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

    if (dto.rol !== 'ENCARGADO' && dto.centro_id) {
      throw new BadRequestException(
        'Solo el Encargado puede tener un centro_id',
      );
    }

    if (
      dto.rol === 'ADMINISTRADOR_GENERAL' &&
      (dto.circuito_ids?.length ?? 0) > 0
    ) {
      throw new BadRequestException(
        'El Administrador General no tiene circuitos asignados',
      );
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

  private normalizarCircuitos(circuito_ids?: string[]) {
    if (!circuito_ids || circuito_ids.length === 0) {
      return [];
    }

    const circuitos = circuito_ids.map((circuito) => circuito.trim());
    const limpios = circuitos.filter(Boolean);

    if (new Set(limpios).size !== limpios.length) {
      throw new BadRequestException(
        'Los circuitos asignados no pueden repetirse',
      );
    }

    return limpios;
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
