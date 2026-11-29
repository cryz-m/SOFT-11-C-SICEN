import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { FormulariosService } from './formularios.service';
import {
  CreateFormularioDto,
  DuplicarFormularioDto,
  UpdateFormularioDto,
} from './dto/formulario.dto';

@Controller('formularios')
export class FormulariosController {
  constructor(private readonly formularios_service: FormulariosService) {}

  @Get()
  findAll(
    @Query('estado') estado?: string,
    @Query('es_plantilla') es_plantilla?: string,
    @Query('activo') activo?: string,
  ) {
    return this.formularios_service.findAll({
      estado,
      es_plantilla,
      activo,
    });
  }

  @Post()
  create(@Body() dto: CreateFormularioDto) {
    return this.formularios_service.create(dto);
  }

  @Get('plantillas')
  plantillas() {
    return this.formularios_service.plantillas();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.formularios_service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateFormularioDto) {
    return this.formularios_service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.formularios_service.remove(id);
  }

  @Post(':id/duplicar')
  duplicar(
    @Param('id') id: string,
    @Body() dto: DuplicarFormularioDto,
  ) {
    return this.formularios_service.duplicar(id, dto);
  }
}
