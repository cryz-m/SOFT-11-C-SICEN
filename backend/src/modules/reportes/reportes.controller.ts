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
}
