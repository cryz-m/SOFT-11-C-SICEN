import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { Usuario, UsuarioDocument } from '../usuarios/schemas/usuario.schema';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Usuario.name)
    private readonly usuario_model: Model<UsuarioDocument>,
  ) {}

  async login(dto: LoginDto) {
    if (!dto.correo || !dto.password) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const correo = dto.correo.toLowerCase().trim();
    const usuario = await this.usuario_model
      .findOne({ correo })
      .select('+password_hash');

    if (!usuario || usuario.estado !== 'ACTIVO') {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (
      usuario.rol === 'ADMINISTRADOR_GENERAL' &&
      !correo.endsWith('@mep.go.cr')
    ) {
      throw new UnauthorizedException(
        'El Administrador General requiere correo @mep.go.cr',
      );
    }

    const valido = await bcrypt.compare(dto.password, usuario.password_hash);
    if (!valido) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    usuario.ultimo_acceso_en = new Date();
    await usuario.save();

    return this.sanitizar(usuario);
  }

  async logout(usuario_id?: string) {
    if (usuario_id) {
      await this.usuario_model.findByIdAndUpdate(usuario_id, {
        ultimo_acceso_en: new Date(),
      });
    }

    return { mensaje: 'Sesión cerrada' };
  }

  async me(usuario_id: string) {
    if (!usuario_id) {
      throw new UnauthorizedException('Usuario no indicado');
    }

    const usuario = await this.usuario_model
      .findById(usuario_id)
      .select('-password_hash');

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return usuario;
  }

  private sanitizar(usuario: UsuarioDocument) {
    const datos = usuario.toObject();
    delete (datos as { password_hash?: string }).password_hash;
    return datos;
  }
}
