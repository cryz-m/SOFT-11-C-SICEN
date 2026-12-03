import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';

import { Roles } from '../../common/decorators/roles.decorator';
import { UsuarioActual } from '../../common/decorators/usuario-actual.decorator';
import { HistorialService } from '../historial/historial.service';
import { CensosService } from './censos.service';
import {
  ActualizarCensoDto,
  CrearCensoDto,
} from './dto/crear-censos.dto';

@Roles('ADMINISTRADOR_GENERAL')
@Controller('censos')
export class CensosController {
  constructor(
    private readonly censosService: CensosService,
    private readonly historialService: HistorialService,
  ) {}

  @Get()
  obtenerTodos() {
    return this.censosService.obtenerTodos();
  }

  @Post()
  async crear(
    @Body() dto: CrearCensoDto,
    @UsuarioActual() usuario: {
      _id: { toString(): string };
      nombre: string;
    },
  ) {
    const censo = await this.censosService.crear(
      dto,
      usuario._id.toString(),
    );
    await this.registrar('CREAR', censo, usuario);
    return censo;
  }

  @Get(':id')
  obtenerUno(@Param('id') id: string) {
    return this.censosService.obtenerUno(id);
  }

  @Patch(':id')
  async actualizar(
    @Param('id') id: string,
    @Body() dto: ActualizarCensoDto,
    @UsuarioActual() usuario: {
      _id: { toString(): string };
      nombre: string;
    },
  ) {
    const censo = await this.censosService.actualizar(id, dto);
    await this.registrar('ACTUALIZAR', censo, usuario);
    return censo;
  }

  @Post(':id/abrir')
  async abrir(
    @Param('id') id: string,
    @UsuarioActual() usuario: {
      _id: { toString(): string };
      nombre: string;
    },
  ) {
    const censo = await this.censosService.cambiarEstado(id, 'ABIERTO');
    await this.registrar('ABRIR', censo, usuario);
    return censo;
  }

  @Post(':id/pausar')
  async pausar(
    @Param('id') id: string,
    @UsuarioActual() usuario: {
      _id: { toString(): string };
      nombre: string;
    },
  ) {
    const censo = await this.censosService.cambiarEstado(id, 'PAUSADO');
    await this.registrar('PAUSAR', censo, usuario);
    return censo;
  }

  @Post(':id/cerrar')
  async cerrar(
    @Param('id') id: string,
    @UsuarioActual() usuario: {
      _id: { toString(): string };
      nombre: string;
    },
  ) {
    const censo = await this.censosService.cambiarEstado(id, 'CERRADO');
    await this.registrar('CERRAR', censo, usuario);
    return censo;
  }

  private async registrar(
    accion: string,
    censo: {
      _id: { toString(): string };
      codigo: string;
      nombre: string;
      estado: string;
    } | null,
    usuario: { _id: { toString(): string }; nombre: string },
  ) {
    if (!censo) {
      return;
    }

    await this.historialService.registrar({
      actor_id: usuario._id.toString(),
      actor_nombre: usuario.nombre,
      accion,
      entidad: 'CENSO',
      entidad_id: censo._id.toString(),
      censo_id: censo._id.toString(),
      detalle: {
        codigo: censo.codigo,
        nombre: censo.nombre,
        estado: censo.estado,
      },
    });
  }
}
