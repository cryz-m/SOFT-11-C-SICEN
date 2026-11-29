import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Centro, CentroSchema } from '../centros/schemas/centro.schema';
import {
  CatalogosController,
  OfertasController,
} from './catalogos.controller';
import { CatalogosService } from './catalogos.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Centro.name, schema: CentroSchema },
    ]),
  ],
  controllers: [CatalogosController, OfertasController],
  providers: [CatalogosService],
})
export class CatalogosModule {}
