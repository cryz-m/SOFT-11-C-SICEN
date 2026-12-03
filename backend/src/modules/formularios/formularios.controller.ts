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

import { Roles } from '../../common/decorators/roles.decorator';
import { UsuarioActual } from '../../common/decorators/usuario-actual.decorator';
import { HistorialService } from '../historial/historial.service';
import { FormulariosService } from './formularios.service';
import {
  CreateFormularioDto,
  DuplicarFormularioDto,
  UpdateFormularioDto,
} from './dto/formulario.dto';

@Roles('ADMINISTRADOR_GENERAL')
@Controller('formularios')
export class FormulariosController {
  constructor(
    private readonly formularios_service: FormulariosService,
    private readonly historial_service: HistorialService,
  ) {}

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
  async create(
    @Body() dto: CreateFormularioDto,
    @UsuarioActual() usuario: {
      _id: { toString(): string };
      nombre: string;
    },
  ) {
    const formulario = await this.formularios_service.create(
      dto,
      usuario._id.toString(),
    );
    await this.historial_service.registrar({
      actor_id: usuario._id.toString(),
      actor_nombre: usuario.nombre,
      accion: 'CREAR',
      entidad: 'FORMULARIO',
      entidad_id: formulario._id.toString(),
      detalle: {
        codigo: formulario.codigo,
        nombre: formulario.nombre,
      },
    });
    return formulario;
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
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateFormularioDto,
    @UsuarioActual() usuario: {
      _id: { toString(): string };
      nombre: string;
    },
  ) {
    const formulario = await this.formularios_service.update(id, dto);
    await this.historial_service.registrar({
      actor_id: usuario._id.toString(),
      actor_nombre: usuario.nombre,
      accion: 'ACTUALIZAR',
      entidad: 'FORMULARIO',
      entidad_id: formulario._id.toString(),
      detalle: {
        codigo: formulario.codigo,
        nombre: formulario.nombre,
        estado: formulario.estado,
      },
    });
    return formulario;
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @UsuarioActual() usuario: {
      _id: { toString(): string };
      nombre: string;
    },
  ) {
    const resultado = await this.formularios_service.remove(id);
    await this.historial_service.registrar({
      actor_id: usuario._id.toString(),
      actor_nombre: usuario.nombre,
      accion: 'ARCHIVAR',
      entidad: 'FORMULARIO',
      entidad_id: resultado.formulario._id.toString(),
      detalle: {
        codigo: resultado.formulario.codigo,
        nombre: resultado.formulario.nombre,
      },
    });
    return resultado;
  }

  @Post(':id/duplicar')
  async duplicar(
    @Param('id') id: string,
    @Body() dto: DuplicarFormularioDto,
    @UsuarioActual() usuario: {
      _id: { toString(): string };
      nombre: string;
    },
  ) {
    const formulario = await this.formularios_service.duplicar(
      id,
      dto,
      usuario._id.toString(),
    );
    await this.historial_service.registrar({
      actor_id: usuario._id.toString(),
      actor_nombre: usuario.nombre,
      accion: 'DUPLICAR',
      entidad: 'FORMULARIO',
      entidad_id: formulario._id.toString(),
      detalle: {
        codigo: formulario.codigo,
        nombre: formulario.nombre,
      },
    });
    return formulario;
  }
}
