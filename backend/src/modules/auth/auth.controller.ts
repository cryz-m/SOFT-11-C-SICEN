import { Body, Controller, Get, Headers, Post } from '@nestjs/common';

import { Publico } from '../../common/decorators/publico.decorator';
import { UsuarioActual } from '../../common/decorators/usuario-actual.decorator';

import { HistorialService } from '../historial/historial.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth_service: AuthService,
    private readonly historial_service: HistorialService,
  ) {}

  @Publico()
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth_service.login(dto);
  }

  @Post('logout')
  async logout(
    @UsuarioActual() usuario: {
      _id: { toString(): string };
      nombre: string;
      correo: string;
    },
    @Headers('authorization') encabezado?: string,
  ) {
    const token = encabezado?.startsWith('Bearer ')
      ? encabezado.slice(7).trim()
      : undefined;

    await this.historial_service.registrar({
      actor_id: usuario._id.toString(),
      actor_nombre: usuario.nombre,
      accion: 'CERRAR_SESION',
      entidad: 'SESION',
      entidad_id: usuario._id.toString(),
      detalle: { correo: usuario.correo },
    });

    return this.auth_service.logout(token);
  }

  @Get('me')
  me(@UsuarioActual() usuario: { _id: { toString(): string } }) {
    return this.auth_service.me(usuario._id.toString());
  }
}
