
import {
  IsArray,
  IsString,
  IsIn,
  IsOptional,
  IsDateString,
  IsNumber,
  Min,
  ValidateNested,
  IsNotEmpty,
  Allow,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RespuestaEmbebidaDto {

  @IsString()
  @IsNotEmpty()
  pregunta_id: string;

  @IsIn(['UNICA', 'MULTIPLE', 'DESCRIPCION'])
  tipo: string;

  @Allow()
  valor: unknown;

  @IsOptional()
  @IsDateString()
  actualizado_en?: string;
}

export class GuardarRespuestaDto {

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RespuestaEmbebidaDto)
  respuestas: RespuestaEmbebidaDto[];

  @IsIn(['AUTO', 'MANUAL'])
  origen: string;
}


export class EnviarRespuestaDto {}


export class AceptarRespuestaDto {}



