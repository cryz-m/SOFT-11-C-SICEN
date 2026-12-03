import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Centro, CentroSchema } from '../centros/schemas/centro.schema';
import {
  Formulario,
  FormularioSchema,
} from '../formularios/schemas/formularios.schema';
import { HistorialModule } from '../historial/historial.module';
import {
  Respuesta,
  RespuestaSchema,
} from '../respuestas/schemas/respuestas.schemas';
import { CensosController } from './censos.controller';
import { CensosService } from './censos.service';
import { Censos, CensoSchema } from './schemas/censos.schemas';

@Module({
  imports: [
    HistorialModule,
    MongooseModule.forFeature([
      { name: Censos.name, schema: CensoSchema },
      { name: Formulario.name, schema: FormularioSchema },
      { name: Respuesta.name, schema: RespuestaSchema },
      { name: Centro.name, schema: CentroSchema },
    ]),
  ],
  controllers: [CensosController],
  providers: [CensosService],
  exports: [CensosService],
})
export class CensosModule {}
