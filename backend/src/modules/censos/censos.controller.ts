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

  @Patch(':id/estado')
  cambiarEstado(@Param('id') id: string, @Body('estado') estado: 'Abierto' | 'Pausado' | 'Cerrado') {
    return this.censosService.cambiarEstado(id, estado);
  }
}