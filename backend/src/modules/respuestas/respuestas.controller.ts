import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { RespuestasService } from './respuestas.service';

@Controller('respuestas')
export class RespuestasController {
  constructor(private readonly respuestasService: RespuestasService) {}

  @Get()
  obtenerTodas(@Query('estado') estado?: string) {
    return this.respuestasService.obtenerTodas(estado);
  }

  @Post()
  crear(@Body() cuerpo: any) {
    return this.respuestasService.crear(cuerpo);
  }

  @Patch(':id/revision')
  revisar(
    @Param('id') id: string,
    @Body('estado') estado: 'Aceptado' | 'Subsanar' | 'Finalizado',
    @Body('observacion') observacion?: string,
  ) {
    return this.respuestasService.revisar(id, estado, observacion);
  }
}