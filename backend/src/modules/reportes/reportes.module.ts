import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Censos, CensoSchema } from '../censos/schemas/censos.schemas';
import { Centro, CentroSchema } from '../centros/schemas/centro.schema';
import { CentrosModule } from '../centros/centros.module';
import { Respuesta, RespuestaSchema } from '../respuestas/schemas/respuestas.schemas';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { ReportesController } from './reportes.controller';
import { ReportesService } from './reportes.service';

@Module({
  imports: [
    CentrosModule,
    UsuariosModule,
    MongooseModule.forFeature([
      { name: Censos.name, schema: CensoSchema },
      { name: Centro.name, schema: CentroSchema },
      { name: Respuesta.name, schema: RespuestaSchema },
    ]),
  ],
  controllers: [ReportesController],
  providers: [ReportesService],
})
export class ReportesModule {}
