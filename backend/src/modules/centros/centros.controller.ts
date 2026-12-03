import {
  Controller,
  ForbiddenException,
  Get,
  Param,
  Query,
} from '@nestjs/common';

import { Roles } from '../../common/decorators/roles.decorator';
import { UsuarioActual } from '../../common/decorators/usuario-actual.decorator';
import { CentrosService } from './centros.service';

@Controller('centros')
export class CentrosController {
  constructor(private readonly centros_service: CentrosService) {}

  @Roles('ADMINISTRADOR_GENERAL')
  @Get()
  findAll(
    @Query('region') region?: string,
    @Query('oferta') oferta?: string,
    @Query('estado') estado?: string,
  ) {
    return this.centros_service.findAll({ region, oferta, estado });
  }

  @Roles('ADMINISTRADOR_GENERAL')
  @Get(':id/colaboradores')
  colaboradores(@Param('id') id: string) {
    return this.centros_service.colaboradores(id);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @UsuarioActual()
    usuario: {
      rol: string;
      centro_id?: { toString(): string };
      circuito_ids?: string[];
    },
  ) {
    const centro = await this.centros_service.findOne(id);

    if (
      usuario.rol === 'ENCARGADO' &&
      String(usuario.centro_id ?? '') !== id
    ) {
      throw new ForbiddenException('Centro no asignado');
    }

    if (
      usuario.rol === 'COLABORADOR_SEGUIMIENTO' &&
      !(usuario.circuito_ids ?? []).includes(centro.circuito)
    ) {
      throw new ForbiddenException('Centro fuera de sus circuitos');
    }

    return centro;
  }
}
