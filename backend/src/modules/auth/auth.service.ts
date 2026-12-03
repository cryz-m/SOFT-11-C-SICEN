import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomUUID } from 'node:crypto';
import * as bcrypt from 'bcrypt';

import { HistorialService } from '../historial/historial.service';
import { Usuario, UsuarioDocument } from '../usuarios/schemas/usuario.schema';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private readonly sesiones = new Map<
    string,
    { usuario_id: string; expira_en: number }
  >();

  private readonly duracion_sesion_ms = 8 * 60 * 60 * 1000;

  constructor(
    @InjectModel(Usuario.name)
    private readonly usuario_model: Model<UsuarioDocument>,
    private readonly historial_service: HistorialService,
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

    const token = randomUUID();
    this.sesiones.set(token, {
      usuario_id: usuario._id.toString(),
      expira_en: Date.now() + this.duracion_sesion_ms,
    });

    await this.historial_service.registrar({
      actor_id: usuario._id.toString(),
      actor_nombre: usuario.nombre,
      accion: 'INICIAR_SESION',
      entidad: 'SESION',
      entidad_id: usuario._id.toString(),
      detalle: { correo: usuario.correo },
    });

    return { token, usuario: this.sanitizar(usuario) };
  }

  logout(token?: string) {
    if (token) {
      this.sesiones.delete(token);
    }

    return { mensaje: 'Sesión cerrada' };
  }

  async usuarioPorToken(token: string) {
    const sesion = this.sesiones.get(token);

    if (!sesion) {
      return null;
    }

    if (Date.now() > sesion.expira_en) {
      this.sesiones.delete(token);
      return null;
    }

    const usuario = await this.usuario_model.findById(sesion.usuario_id);

    if (!usuario || usuario.estado !== 'ACTIVO') {
      this.sesiones.delete(token);
      return null;
    }

    return usuario;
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
