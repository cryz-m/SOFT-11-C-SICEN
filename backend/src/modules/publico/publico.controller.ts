import { Controller, Get } from '@nestjs/common';

import { Publico } from '../../common/decorators/publico.decorator';

@Publico()
@Controller('publico')
export class PublicoController {
  @Get('informacion')
  informacion() {
    return {
      sistema: 'SICEN',
      nombre: 'Sistema de Gestión de Censos Escolares',
      descripcion:
        'Plataforma para el levantamiento, registro, seguimiento y validación de información estadística de los centros educativos.',
      perfiles: [
        {
          rol: 'ADMINISTRADOR_GENERAL',
          nombre: 'Administrador General',
          responsabilidad: 'Configura el sistema y gestiona usuarios y censos.',
        },
        {
          rol: 'COLABORADOR_SEGUIMIENTO',
          nombre: 'Colaborador de Seguimiento',
          responsabilidad: 'Revisa, valida y analiza los formularios remitidos.',
        },
        {
          rol: 'ENCARGADO',
          nombre: 'Encargado',
          responsabilidad: 'Completa y envía los formularios de su centro.',
        },
      ],
    };
  }
}
