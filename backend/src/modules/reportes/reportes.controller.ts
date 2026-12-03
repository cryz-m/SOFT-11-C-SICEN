import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { UsuarioActual } from '../../common/decorators/usuario-actual.decorator';
import { CentrosService } from '../centros/centros.service';
import { UsuariosService } from '../usuarios/usuarios.service';
import { ReportesService } from './reportes.service';

@Controller('reportes')
export class ReportesController {
  constructor(
    private readonly reportesService: ReportesService,
    private readonly usuariosService: UsuariosService,
    private readonly centrosService: CentrosService,
  ) {}

  @Roles('COLABORADOR_SEGUIMIENTO', 'ADMINISTRADOR_GENERAL')
  @Get('seguimiento')
  async obtenerSeguimiento(
    @UsuarioActual() usuario: { rol: string; _id: { toString(): string } },
    @Query('censo') censo?: string,
    @Query('centro') centro?: string,
  ) {
    const permitidos = await this.obtenerPermitidos(usuario);
    return this.reportesService.obtenerSeguimiento(censo, centro, permitidos);
  }

  @Roles('COLABORADOR_SEGUIMIENTO', 'ADMINISTRADOR_GENERAL')
  @Get('cortes')
  async obtenerCortes(
    @UsuarioActual() usuario: { rol: string; _id: { toString(): string } },
    @Query('fecha') fecha?: string,
    @Query('centro') centro?: string,
  ) {
    const permitidos = await this.obtenerPermitidos(usuario);
    return this.reportesService.obtenerCortes(fecha, centro, permitidos);
  }

  @Roles('ADMINISTRADOR_GENERAL')
  @Get('consolidado/ultimo-corte')
  obtenerUltimoCorte() {
    return this.reportesService.obtenerUltimoCorte();
  }

  @Roles('ADMINISTRADOR_GENERAL')
  @Get('consolidado/filtros')
  obtenerFiltrosConsolidado() {
    return this.reportesService.obtenerFiltrosConsolidado();
  }

  @Roles('ADMINISTRADOR_GENERAL')
  @Get('consolidado')
  obtenerConsolidado(@Query('region') region?: string) {
    return this.reportesService.obtenerConsolidado(region);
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
