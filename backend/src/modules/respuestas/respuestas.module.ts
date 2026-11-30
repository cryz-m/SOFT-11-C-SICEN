import { Module } from '@nestjs/common';
import { RespuestasService } from './respuestas.service';
import {
  ColaboradorFormulariosController,
  EncargadoRespuestasController,
} from './respuestas.controller';

@Module({
  controllers: [
    ColaboradorFormulariosController,
    EncargadoRespuestasController,
  ],
  providers: [RespuestasService],
})
export class RespuestasModule {}
