import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Min,
  ValidateNested,
} from 'class-validator';

import {
  ESTADO_FORMULARIO,
  TIPO_DATO,
  TIPO_PREGUNTA,
} from '../../../common/estados';

export class ValidacionesDto {
  @IsOptional()
  @IsNumber()
  min?: number;

  @IsOptional()
  @IsNumber()
  max?: number;

  @IsOptional()
  @IsNumber()
  minSeleccion?: number;

  @IsOptional()
  @IsNumber()
  maxSeleccion?: number;

  @IsOptional()
  @IsString()
  patron?: string;

  @IsOptional()
  @IsIn(TIPO_DATO)
  tipo_dato?: string;
}

export class PreguntaDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsOptional()
  @IsString()
  codigo?: string;

  @IsIn(TIPO_PREGUNTA)
  tipo: string;

  @IsString()
  @Length(3, 500)
  enunciado: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  opciones?: string[];

  @IsOptional()
  @IsBoolean()
  obligatoria?: boolean;

  @IsInt()
  @Min(1)
  orden: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => ValidacionesDto)
  validaciones?: ValidacionesDto;
}

export class CreateFormularioDto {
  @IsString()
  @Length(1, 50)
  codigo: string;

  @IsString()
  @Length(3, 150)
  nombre: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  version?: number;

  @IsOptional()
  @IsIn(ESTADO_FORMULARIO)
  estado?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PreguntaDto)
  preguntas: PreguntaDto[];

  @IsOptional()
  @IsBoolean()
  es_plantilla?: boolean;

  @IsMongoId()
  creado_por: string;
}

export class UpdateFormularioDto {
  @IsOptional()
  @IsString()
  @Length(1, 50)
  codigo?: string;

  @IsOptional()
  @IsString()
  @Length(3, 150)
  nombre?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  version?: number;

  @IsOptional()
  @IsIn(ESTADO_FORMULARIO)
  estado?: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PreguntaDto)
  preguntas?: PreguntaDto[];

  @IsOptional()
  @IsBoolean()
  es_plantilla?: boolean;
}

export class DuplicarFormularioDto {
  @IsString()
  @Length(1, 50)
  codigo: string;

  @IsString()
  @Length(3, 150)
  nombre: string;

  @IsMongoId()
  creado_por: string;

  @IsOptional()
  @IsBoolean()
  es_plantilla?: boolean;
}
