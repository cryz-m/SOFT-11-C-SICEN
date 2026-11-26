import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { CentrosService } from './centros.service';
import { CreateCentroDto, UpdateCentroDto } from './dto/centro.dto';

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

  @Post()
  create(@Body() dto: CreateCentroDto) {
    return this.centros_service.create(dto);
  }

  @Get(':id/colaboradores')
  colaboradores(@Param('id') id: string) {
    return this.centros_service.colaboradores(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.centros_service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCentroDto) {
    return this.centros_service.update(id, dto);
  }
}
