import { Controller, Get, Query } from '@nestjs/common';

import { Roles } from '../../common/decorators/roles.decorator';
import { UsuarioActual } from '../../common/decorators/usuario-actual.decorator';
import { CentrosService } from '../centros/centros.service';
import { UsuariosService } from '../usuarios/usuarios.service';
import { HistorialService } from './historial.service';

@Controller('historial')
export class HistorialController {
  constructor(
    private readonly historialService: HistorialService,
    private readonly usuariosService: UsuariosService,
    private readonly centrosService: CentrosService,
  ) {}

  @Roles('COLABORADOR_SEGUIMIENTO', 'ADMINISTRADOR_GENERAL')
  @Get('gestiones')
  async obtenerGestiones(
    @UsuarioActual() usuario: { rol: string; _id: { toString(): string } },
    @Query('centro') centro?: string,
    @Query('censo') censo?: string,
  ) {
    const registros = await this.historialService.obtenerGestiones({
      centro,
      censo,
    });
    const permitidos = await this.obtenerPermitidos(usuario);

    if (!permitidos) {
      return registros;
    }

    return registros.filter(
      (registro) =>
        typeof registro.centro === 'string' &&
        permitidos.includes(registro.centro),
    );
  }

  @Get('propio')
  obtenerPropio(@UsuarioActual() usuario: { _id: { toString(): string } }) {
    return this.historialService.obtenerPropio(usuario._id.toString());
  }

  private async obtenerPermitidos(usuario: {
    rol: string;
    _id: { toString(): string };
  }) {
    if (usuario.rol === 'ADMINISTRADOR_GENERAL') {
      return undefined;
    }

    const permitidos = await this.usuariosService.getCentrosPermitidos(
      usuario._id.toString(),
    );

    if (permitidos === null) {
      return undefined;
    }

    const centros = await this.centrosService.findAll({});
    const ids = new Set(permitidos.map(String));

    return centros
      .filter((centro) => ids.has(String(centro._id)))
      .flatMap((centro) => [centro.codigo, centro.nombre]);
  }
}
