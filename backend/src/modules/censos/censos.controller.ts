import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CensosService } from './censos.service';

@Controller('censos')
export class CensosController {
  constructor(private readonly censosService: CensosService) {}

  @Get()
  obtenerTodos() {
    return this.censosService.obtenerTodos();
  }

  @Post()
  crear(@Body() cuerpo: any) {
    return this.censosService.crear(cuerpo);
  }

  @Get(':id')
  obtenerUno(@Param('id') id: string) {
    return this.censosService.obtenerUno(id);
  }

  @Patch(':id')
  actualizar(@Param('id') id: string, @Body() cuerpo: any) {
    return this.censosService.actualizar(id, cuerpo);
  }

  @Post(':id/abrir')
  abrir(@Param('id') id: string) {
    return this.censosService.cambiarEstado(id, 'ABIERTO');
  }

  @Post(':id/pausar')
  pausar(@Param('id') id: string) {
    return this.censosService.cambiarEstado(id, 'PAUSADO');
  }

  @Post(':id/cerrar')
  cerrar(@Param('id') id: string) {
    return this.censosService.cambiarEstado(id, 'CERRADO');
  }
}
