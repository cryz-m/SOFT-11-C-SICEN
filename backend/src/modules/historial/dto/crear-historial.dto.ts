
import {
  IsMongoId,
  IsEnum,
  IsOptional,
  IsDateString,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TipoEntidad } from '../schemas/hsitorial.schemas';

export class ConsultarHistorialDto {

  @IsOptional()
  @IsMongoId()
  actor_id?: string;

  @IsOptional()
  @IsMongoId()
  centro_id?: string;

  @IsOptional()
  @IsMongoId()
  censo_id?: string;

  @IsOptional()
  @IsEnum(TipoEntidad)
  entidad?: TipoEntidad;

  @IsOptional()
  @IsMongoId()
  entidad_id?: string;

  @IsOptional()
  @IsDateString()
  desde?: string;

  @IsOptional()
  @IsDateString()
  hasta?: string;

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
