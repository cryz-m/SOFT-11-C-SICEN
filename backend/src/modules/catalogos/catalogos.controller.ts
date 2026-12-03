import { Controller, Get } from '@nestjs/common';

import { Roles } from '../../common/decorators/roles.decorator';
import { CatalogosService } from './catalogos.service';

@Roles('ADMINISTRADOR_GENERAL')
@Controller('catalogos')
export class CatalogosController {
  constructor(private readonly catalogos_service: CatalogosService) {}

  @Get('tipos-pregunta')
  tiposPregunta() {
    return this.catalogos_service.tiposPregunta();
  }
}

@Roles('ADMINISTRADOR_GENERAL')
@Controller('ofertas-educativas')
export class OfertasController {
  constructor(private readonly catalogos_service: CatalogosService) {}

  @Get()
  ofertasEducativas() {
    return this.catalogos_service.ofertasEducativas();
  }
}
