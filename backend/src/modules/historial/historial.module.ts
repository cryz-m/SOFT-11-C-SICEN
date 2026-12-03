import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Censos, CensoSchema } from '../censos/schemas/censos.schemas';
import { Centro, CentroSchema } from '../centros/schemas/centro.schema';
import { CentrosModule } from '../centros/centros.module';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { HistorialController } from './historial.controller';
import { HistorialService } from './historial.service';
import { Evento, EventoSchema } from './schemas/evento.schema';

@Module({
  imports: [
    CentrosModule,
    UsuariosModule,
    MongooseModule.forFeature([
      { name: Evento.name, schema: EventoSchema },
      { name: Centro.name, schema: CentroSchema },
      { name: Censos.name, schema: CensoSchema },
    ]),
  ],
  controllers: [HistorialController],
  providers: [HistorialService],
  exports: [HistorialService],
})
export class HistorialModule {}
