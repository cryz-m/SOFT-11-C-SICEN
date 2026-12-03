import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { Roles } from '../../common/decorators/roles.decorator';
import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { AsignacionDto, EstadoUsuarioDto } from './dto/asignacion.dto';

@Roles('ADMINISTRADOR_GENERAL')
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuarios_service: UsuariosService) {}

  @Get()
  findAll(
    @Query('rol') rol?: string,
    @Query('estado') estado?: string,
  ) {
    return this.usuarios_service.findAll({ rol, estado });
  }

  @Post()
  create(@Body() dto: CreateUsuarioDto) {
    return this.usuarios_service.create(dto);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usuarios_service.findOne(id);
  }

  @Patch(':id/estado')
  cambiarEstado(
    @Param('id') id: string,
    @Body() dto: EstadoUsuarioDto,
  ) {
    return this.usuarios_service.cambiarEstado(id, dto.estado);
  }

  @Patch(':id/asignacion')
  asignar(@Param('id') id: string, @Body() dto: AsignacionDto) {
    return this.usuarios_service.asignar(id, dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateUsuarioDto) {
    return this.usuarios_service.update(id, dto);
  }
}
