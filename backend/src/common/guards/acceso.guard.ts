import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { AuthService } from '../../modules/auth/auth.service';
import { ES_PUBLICO } from '../decorators/publico.decorator';
import { ROLES } from '../decorators/roles.decorator';

@Injectable()
export class AccesoGuard implements CanActivate {
  constructor(
    private readonly auth_service: AuthService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(contexto: ExecutionContext) {
    const publico = this.reflector.getAllAndOverride<boolean>(ES_PUBLICO, [
      contexto.getHandler(),
      contexto.getClass(),
    ]);

    if (publico) {
      return true;
    }

    const request = contexto.switchToHttp().getRequest();
    const encabezado = String(request.headers.authorization ?? '');
    const token = encabezado.startsWith('Bearer ')
      ? encabezado.slice(7).trim()
      : '';

    if (!token) {
      throw new UnauthorizedException('Sesión requerida');
    }

    const usuario = await this.auth_service.usuarioPorToken(token);

    if (!usuario) {
      throw new UnauthorizedException('Sesión inválida o vencida');
    }

    request.usuario = usuario;
    request.token = token;

    const roles = this.reflector.getAllAndOverride<string[]>(ROLES, [
      contexto.getHandler(),
      contexto.getClass(),
    ]);

    if (roles?.length && !roles.includes(usuario.rol)) {
      throw new ForbiddenException('No tiene permiso para esta operación');
    }

    return true;
  }
}
