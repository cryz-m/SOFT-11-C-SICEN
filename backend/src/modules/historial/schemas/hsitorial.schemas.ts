
import {
  IsString,
  IsMongoId,
  IsEnum,
  IsOptional,
  IsObject,
  Length,
} from 'class-validator';

export enum TipoEntidad {
  USUARIO = 'USUARIO',
  CENTRO = 'CENTRO',
  CENSO = 'CENSO',
  FORMULARIO = 'FORMULARIO',
  RESPUESTA = 'RESPUESTA',
  SESION = 'SESION',
}

export class CrearEventoDto {

  @IsMongoId()
  actor_id: string;

  @IsString()
  @Length(2, 100)
  actor_nombre: string;

  @IsString()
  @Length(2, 100)
  accion: string;

  @IsEnum(TipoEntidad)
  entidad: TipoEntidad;

  @IsMongoId()
  entidad_id: string;

  @IsOptional()
  @IsMongoId()
  centro_id?: string;

  @IsOptional()
  @IsMongoId()
  censo_id?: string;

  @IsOptional()
  @IsObject()
  detalle?: Record<string, unknown>;
}
