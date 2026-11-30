import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { RespuestasService } from './respuestas.service';

@Controller('colaborador/formularios-remitidos')
export class ColaboradorFormulariosController {
  constructor(private readonly respuestasService: RespuestasService) {}

  @Get()
  obtenerTodas(@Query('estado') estado?: string) {
    return this.respuestasService.obtenerTodas(estado);
  }

  @Get(':id/estado')
  estado(@Param('id') id: string) {
    const respuesta = this.respuestasService.obtenerUna(id);
    return { id: respuesta.id, estado: respuesta.estado };
  }

  @Get(':id')
  obtenerUna(@Param('id') id: string) {
    return this.respuestasService.obtenerUna(id);
  }

  @Post(':id/aceptar')
  aceptar(@Param('id') id: string) {
    return this.respuestasService.revisar(id, 'ACEPTADO');
  }

  @Post(':id/devolver')
  devolver(
    @Param('id') id: string,
    @Body('observacion') observacion?: string,
  ) {
    return this.respuestasService.revisar(id, 'SUBSANAR', observacion);
  }
}

@Controller('encargado/respuestas')
export class EncargadoRespuestasController {
  constructor(private readonly respuestasService: RespuestasService) {}

  @Get(':id/completitud')
  completitud(@Param('id') id: string) {
    return this.respuestasService.completitud(id);
  }

  @Get(':id/estado')
  estado(@Param('id') id: string) {
    const respuesta = this.respuestasService.obtenerUna(id);
    return { id: respuesta.id, estado: respuesta.estado };
  }

  @Get(':id/observaciones')
  observaciones(@Param('id') id: string) {
    return this.respuestasService.obtenerObservaciones(id);
  }

  @Get(':id/versiones/:numero')
  version(@Param('id') id: string, @Param('numero') numero: string) {
    return this.respuestasService.obtenerVersion(id, Number(numero));
  }

  @Get(':id/versiones')
  versiones(@Param('id') id: string) {
    return this.respuestasService.obtenerVersiones(id);
  }

  @Get(':id')
  obtenerUna(@Param('id') id: string) {
    return this.respuestasService.obtenerUna(id);
  }

  @Patch(':id')
  actualizar(
    @Param('id') id: string,
    @Body() cuerpo: Record<string, any>,
  ) {
    return this.respuestasService.actualizar(id, cuerpo);
  }

  @Post(':id/enviar')
  enviar(@Param('id') id: string) {
    return this.respuestasService.enviar(id);
  }

  @Post(':id/reenviar')
  reenviar(@Param('id') id: string) {
    return this.respuestasService.reenviar(id);
  }
}
