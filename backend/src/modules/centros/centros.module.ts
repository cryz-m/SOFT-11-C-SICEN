import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Usuario, UsuarioSchema } from '../usuarios/schemas/usuario.schema';
import { Centro, CentroSchema } from './schemas/centro.schema';
import { CentrosController } from './centros.controller';
import { CentrosService } from './centros.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Centro.name, schema: CentroSchema },
      { name: Usuario.name, schema: UsuarioSchema },
    ]),
  ],
  controllers: [CentrosController],
  providers: [CentrosService],
  exports: [CentrosService],
})
export class CentrosModule {}
