import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { HistorialService } from './historial.service';

@Controller('historial')
export class HistorialController {
  constructor(private readonly historialService: HistorialService) {}

  @Get()
  obtenerHistorial(@Query('usuario') usuario?: string) {
    if (usuario) {
      return this.historialService.obtenerPorUsuario(usuario);
    }
    return this.historialService.obtenerTodos();
  }

  @Post()
  crearRegistro(@Body() cuerpo: any) {
    return this.historialService.registrar(cuerpo);
  }
}