import { Controller, Get, Query } from '@nestjs/common';
import { ReportesService } from './reportes.service';

@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Get()
  obtenerReportes(
    @Query('censo') censo?: string,
    @Query('oferta') oferta?: string,
  ) {
    return this.reportesService.obtenerReportes(censo, oferta);
  }

  @Get('resumen')
  obtenerResumen() {
    return this.reportesService.obtenerResumen();
  }

  @Get('seguimiento')
  obtenerSeguimiento(
    @Query('censo') censo?: string,
    @Query('centro') centro?: string,
  ) {
    return this.reportesService.obtenerSeguimiento(censo, centro);
  }

  @Get('cortes')
  obtenerCortes(
    @Query('fecha') fecha?: string,
    @Query('centro') centro?: string,
  ) {
    return this.reportesService.obtenerCortes(fecha, centro);
  }

  @Get('consolidado/ultimo-corte')
  obtenerUltimoCorte() {
    return this.reportesService.obtenerUltimoCorte();
  }

  @Get('consolidado/filtros')
  obtenerFiltrosConsolidado() {
    return this.reportesService.obtenerFiltrosConsolidado();
  }

  @Get('consolidado')
  obtenerConsolidado(@Query('region') region?: string) {
    return this.reportesService.obtenerConsolidado(region);
  }
}
