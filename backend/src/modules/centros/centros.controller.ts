import { Controller, Get, Param, Query } from '@nestjs/common';

import { CentrosService } from './centros.service';

@Controller('centros')
export class CentrosController {
  constructor(private readonly centros_service: CentrosService) {}

  @Get()
  findAll(
    @Query('region') region?: string,
    @Query('oferta') oferta?: string,
    @Query('estado') estado?: string,
  ) {
    return this.centros_service.findAll({ region, oferta, estado });
  }

  @Get(':id/colaboradores')
  colaboradores(@Param('id') id: string) {
    return this.centros_service.colaboradores(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.centros_service.findOne(id);
  }
}
