import { Controller, Get } from '@nestjs/common';

import { CatalogosService } from './catalogos.service';

@Controller('catalogos')
export class CatalogosController {
  constructor(private readonly catalogos_service: CatalogosService) {}

  @Get('tipos-pregunta')
  tiposPregunta() {
    return this.catalogos_service.tiposPregunta();
  }
}

@Controller('ofertas-educativas')
export class OfertasController {
  constructor(private readonly catalogos_service: CatalogosService) {}

  @Get()
  ofertasEducativas() {
    return this.catalogos_service.ofertasEducativas();
  }
}
