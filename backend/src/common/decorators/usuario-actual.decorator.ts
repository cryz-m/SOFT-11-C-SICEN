import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const UsuarioActual = createParamDecorator(
  (_data: unknown, contexto: ExecutionContext) =>
    contexto.switchToHttp().getRequest().usuario,
);
