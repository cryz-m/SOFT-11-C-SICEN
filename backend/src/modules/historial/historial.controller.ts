import { Controller, Get, Query } from '@nestjs/common';
import { HistorialService } from './historial.service';

@Controller('historial')
export class HistorialController {
  constructor(private readonly historialService: HistorialService) {}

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
}