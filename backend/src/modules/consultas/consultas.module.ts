import {
  Controller,
  ForbiddenException,
  Get,
  Module,
  Param,
  Query,
} from '@nestjs/common';

import { CensosModule } from '../censos/censos.module';
import { CensosService } from '../censos/censos.service';
import { CentrosModule } from '../centros/centros.module';
import { CentrosService } from '../centros/centros.service';
import { FormulariosModule } from '../formularios/formularios.module';
import { FormulariosService } from '../formularios/formularios.service';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { UsuariosService } from '../usuarios/usuarios.service';

@Controller('colaborador/centros')
export class ColaboradorCentrosController {
  constructor(
    private readonly centrosService: CentrosService,
    private readonly usuariosService: UsuariosService,
    private readonly formulariosService: FormulariosService,
  ) {}

  @Get()
  async obtenerCentros(@Query('usuario_id') usuarioId?: string) {
    const centros = await this.centrosService.findAll({});

    if (!usuarioId) {
      return centros;
    }

    const permitidos =
      await this.usuariosService.getCentrosPermitidos(usuarioId);

    if (permitidos === null) {
      return centros;
    }

    const ids = new Set(permitidos.map(String));
    return centros.filter((centro) => ids.has(String(centro._id)));
  }

  @Get(':id/formularios')
  async obtenerFormularios(
    @Param('id') id: string,
    @Query('usuario_id') usuarioId?: string,
  ) {
    await this.obtenerCentroPermitido(id, usuarioId);
    return this.formulariosService.findAll({ activo: 'true' });
  }

  @Get(':id')
  async obtenerCentro(
    @Param('id') id: string,
    @Query('usuario_id') usuarioId?: string,
  ) {
    return this.obtenerCentroPermitido(id, usuarioId);
  }

  private async obtenerCentroPermitido(id: string, usuarioId?: string) {
    const centro = await this.centrosService.findOne(id);

    if (!usuarioId) {
      return centro;
    }

    const permitidos =
      await this.usuariosService.getCentrosPermitidos(usuarioId);

    if (permitidos === null) {
      return centro;
    }

    const ids = new Set(permitidos.map(String));

    if (!ids.has(id)) {
      throw new ForbiddenException('Centro no asignado');
    }

    return centro;
  }
}

@Controller('encargado/censos')
export class EncargadoCensosController {
  constructor(private readonly censosService: CensosService) {}

  @Get()
  obtenerCensos(@Query('oferta') oferta?: string) {
    const censos = this.censosService.obtenerTodos();

    return oferta
      ? censos.filter((censo) => censo.oferta === oferta)
      : censos;
  }

  @Get(':id')
  obtenerCenso(@Param('id') id: string) {
    return this.censosService.obtenerUno(id);
  }
}

@Module({
  imports: [CentrosModule, UsuariosModule, FormulariosModule, CensosModule],
  controllers: [ColaboradorCentrosController, EncargadoCensosController],
})
export class ConsultasModule {}
