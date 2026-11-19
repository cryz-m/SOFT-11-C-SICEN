
import {
  IsMongoId,
  IsOptional,
  IsEnum,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum EstadoReporte {
  BORRADOR = 'BORRADOR',
  EN_REVISION = 'EN_REVISION',
  SUBSANAR = 'SUBSANAR',
  ACEPTADO = 'ACEPTADO',
  FINALIZADO = 'FINALIZADO',
}

export class ConsultarSeguimientoDto {

  @IsOptional()
  @IsMongoId()
  censo_id?: string;

  @IsOptional()
  @IsMongoId()
  centro_id?: string;

  @IsOptional()
  @IsEnum(EstadoReporte)
  estado?: EstadoReporte;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pagina?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limite?: number = 10;
}
