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

  @Get('gestiones')
  obtenerGestiones(
    @Query('centro') centro?: string,
    @Query('censo') censo?: string,
    @Query('usuario') usuario?: string,
  ) {
    return this.historialService.obtenerGestiones({
      centro,
      censo,
      usuario,
    });
  }

  @Get('propio')
  obtenerPropio(@Query('usuario') usuario?: string) {
    return this.historialService.obtenerPropio(usuario);
  }

  @Post()
  crearRegistro(@Body() cuerpo: any) {
    return this.historialService.registrar(cuerpo);
  }
}