import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Censos, CensoSchema } from '../censos/schemas/censos.schemas';
import { CentrosModule } from '../centros/centros.module';
import { HistorialModule } from '../historial/historial.module';
import { UsuariosModule } from '../usuarios/usuarios.module';
import {
  ColaboradorFormulariosController,
  EncargadoRespuestasController,
} from './respuestas.controller';
import { RespuestasService } from './respuestas.service';
import { Respuesta, RespuestaSchema } from './schemas/respuestas.schemas';

@Module({
  imports: [
    CentrosModule,
    UsuariosModule,
    HistorialModule,
    MongooseModule.forFeature([
      { name: Respuesta.name, schema: RespuestaSchema },
      { name: Censos.name, schema: CensoSchema },
    ]),
  ],
  controllers: [
    ColaboradorFormulariosController,
    EncargadoRespuestasController,
  ],
  providers: [RespuestasService],
})
export class RespuestasModule {}
